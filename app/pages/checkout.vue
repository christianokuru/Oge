<script setup lang="ts">
import type { Form, FormSubmitEvent } from '@nuxt/ui'
import { FetchError } from 'ofetch'
import { checkoutSchema, type CheckoutOrder } from '#shared/schemas/checkout'

definePageMeta({ layout: 'checkout' })
useSeoMeta({ title: 'Checkout', robots: 'noindex' })

const { count, zone, ready } = useBag()
const { quote, pending, failure, retry } = useQuote()
const { details, order, validate } = useCheckoutDetails()
const form = useTemplateRef<Form<typeof checkoutSchema>>('form')

const hasEngraving = computed(() => quote.value?.lines.some(line => line.engraving))
const paying = ref(false)
const problem = ref('')

const payLabel = computed(() => {
  if (paying.value) return 'Opening the payment page'
  if (!zone.value) return 'Choose where to deliver'
  if (failure.value) return 'Total not ready yet'
  return quote.value ? `Pay ${formatMoney(quote.value.total, quote.value.currency)}` : 'Working out the total'
})

async function pay({ data }: FormSubmitEvent<CheckoutOrder>) {
  if (paying.value) return
  problem.value = ''
  if (!navigator.onLine) {
    problem.value = 'You are offline. Your details are saved, so try again when you have signal.'
    return
  }
  paying.value = true
  try {
    if (await totalHolds()) {
      const { url } = await $fetch('/api/checkout', { method: 'POST', body: data })
      window.location.assign(url)
      return
    }
  } catch (error) {
    problem.value = errorMessage(error, 'We could not reach the payment page. You have not been charged. Try again.')
    if (error instanceof FetchError) showFieldErrors(error.data?.data?.fields)
    retry()
  }
  paying.value = false
}

/** Prices and stock can move while someone types. Never send them to pay an amount they have not seen. */
async function totalHolds() {
  const shown = quote.value?.total
  await retry()
  if (failure.value || !quote.value?.purchasable) return false
  if (quote.value.total === shown) return true
  problem.value = 'A price changed while you were here. Check the new total, then pay.'
  return false
}

function showFieldErrors(fields: Record<string, string> = {}) {
  form.value?.setErrors(Object.entries(fields).map(([name, message]) => ({ name, message })))
  focusFirstError()
}

async function focusFirstError() {
  await nextTick()
  const field = document.querySelector<HTMLElement>('#checkout [aria-invalid=true]')
  const target = field?.matches('fieldset') ? field.querySelector('input') : field
  target?.focus()
}

watch(() => details.country, () => form.value?.clear(/^(country|region|postcode)$/))

// The browser can bring this page back exactly as it was when it left for Stripe.
const allowPaying = () => paying.value = false
onMounted(() => window.addEventListener('pageshow', allowPaying))
onUnmounted(() => window.removeEventListener('pageshow', allowPaying))
</script>

<template>
  <div
    v-if="ready && !count"
    class="px-gutter py-section"
  >
    <h1 class="display text-title">
      Your bag is empty
    </h1>
    <p class="mt-5 max-w-md">
      There is nothing to pay for yet. If you have just paid, your order link is in your confirmation email.
    </p>
    <UButton
      to="/watches"
      class="mt-7"
    >
      See the watches
    </UButton>
  </div>

  <div
    v-else
    class="grid flex-1 grid-cols-1 content-start lg:grid-cols-[1fr_minmax(24rem,38%)] lg:grid-rows-[auto_1fr]"
  >
    <h1 class="sr-only">
      Checkout
    </h1>
    <CheckoutProgress />
    <CheckoutSummary
      :quote="quote"
      class="mt-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0"
    />

    <UForm
      id="checkout"
      ref="form"
      v-slot="{ errors }"
      :schema="checkoutSchema"
      :state="order"
      :validate="validate"
      :loading-auto="false"
      class="grid w-full max-w-2xl content-start gap-14 px-gutter pt-10 pb-20 lg:gap-20 lg:pt-14"
      @input="clearErrorOnInput(form, $event)"
      @submit="pay"
      @error="focusFirstError"
    >
      <CheckoutStock
        v-if="quote && !quote.purchasable"
        :quote="quote"
      />
      <CheckoutZone :error="zone ? undefined : errors.find(error => error.name === 'zone')?.message" />
      <CheckoutAddress v-model="details" />
      <CheckoutGift v-model="details" />

      <fieldset>
        <legend class="display text-heading">
          Where do we send your receipt?
        </legend>
        <UFormField
          size="xl"
          name="email"
          label="Your email"
          help="Yours, not theirs. The receipt and tracking go to you."
          class="mt-5"
        >
          <UInput
            v-model="details.email"
            type="email"
            autocomplete="email"
          />
        </UFormField>
      </fieldset>

      <div>
        <CheckoutTotals
          v-if="quote"
          :totals="quote"
          :zone="zone"
          class="mb-6 lg:hidden"
        />
        <CheckoutStock
          v-if="quote && !quote.purchasable"
          :quote="quote"
          role="alert"
        />
        <p
          v-else-if="problem || failure"
          role="alert"
          class="mb-5 border-l-4 border-alert pl-4"
        >
          {{ problem || failure }}
          <button
            v-if="failure"
            type="button"
            class="min-h-11 underline underline-offset-4"
            @click="retry"
          >
            Work out the total again
          </button>
        </p>
        <UButton
          v-if="!quote || quote.purchasable"
          type="submit"
          block
          class="min-h-15 text-lg"
          :disabled="paying || (!!zone && (pending || !!failure))"
        >
          {{ payLabel }}
        </UButton>
        <p class="mt-4 text-mute">
          You pay on Stripe's secure page, in US dollars. We never see your card.
          {{ hasEngraving
            ? 'An engraved watch can only come back if it is faulty, so check the spelling in your bag.'
            : `You have ${STORE.returnDays} days to change your mind.` }}
        </p>
      </div>
    </UForm>
  </div>
</template>
