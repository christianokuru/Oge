<script setup lang="ts">
const route = useRoute()
const token = String(route.params.token)
const contact = useContact()
const bag = useBag()

const { data: order, error, refresh } = await useFetch(`/api/orders/${token}`, { deep: false })
const { gaveUp, check } = usePaymentWatch(order, token)

/** Back from Stripe a moment ago, rather than reading the link in an email later. */
const placed = ref(route.query.placed === '1')

const notFound = computed(() => error.value?.statusCode === 404)
if (notFound.value) setResponseStatus(useRequestEvent()!, 404)

const isGoingOut = computed(() => !!order.value && !['refund_due', 'refunded', 'cancelled'].includes(order.value.status))
/** The watch leads, even when a strap was added first. */
const hero = computed(() => order.value?.items.find(item => item.kind === 'watch') ?? order.value?.items[0])

const title = computed(() => {
  const status = order.value?.status
  if (!status) return ''
  if (status === 'pending' && placed.value) return gaveUp.value ? 'Still confirming' : 'Confirming your payment'
  if (status === 'paid' && placed.value) return 'Thank you'
  return status === 'refund_due' ? 'We are sorry' : ORDER_STATUS[status]
})
useSeoMeta({ title: () => order.value ? `Order ${order.value.number}` : 'Your order', robots: 'noindex, nofollow' })

function finishCheckout() {
  bag.clear()
  forgetCheckoutDetails()
  // Without `placed` in the address, opening it again later cannot empty a new bag.
  navigateTo({ path: route.path }, { replace: true })
}

onMounted(() => {
  if (!placed.value) return
  if (order.value?.status === 'pending') check()
  watch(() => order.value?.status, (status) => {
    if (status && status !== 'pending') finishCheckout()
  }, { immediate: true })
})
</script>

<template>
  <div v-if="order">
    <OrderHero
      v-if="hero"
      :title="title"
      :item="hero"
      :large="title === 'Thank you'"
    />
    <div class="grid gap-16 px-gutter pt-10 lg:grid-cols-[1fr_1fr] lg:gap-x-20 lg:pt-16">
      <div class="grid content-start gap-14">
        <OrderMessage
          :order="order"
          :gave-up="gaveUp"
          :placed="placed"
          @check="check"
        />
        <section
          v-if="isGoingOut"
          aria-labelledby="going-to"
        >
          <h2
            id="going-to"
            class="display text-heading"
          >
            Going to
          </h2>
          <address class="mt-3 not-italic">
            {{ order.recipient }}<br>
            <template
              v-for="line in order.address"
              :key="line"
            >
              {{ line }}<br>
            </template>
          </address>
          <template v-if="order.giftNote">
            <h3 class="mt-5 font-medium">
              Your note
            </h3>
            <p class="whitespace-pre-line">
              {{ order.giftNote }}
            </p>
          </template>
          <p
            v-if="order.status === 'paid' && contact"
            class="mt-5"
          >
            Something wrong here? <a
              :href="contact.href"
              class="underline underline-offset-4"
            >{{ contact.label }}</a> before it ships.
          </p>
        </section>
        <OrderKeep
          v-if="order.status !== 'pending' || placed"
          :token="token"
          :claimed="order.claimed"
        />
      </div>
      <OrderReceipt :order="order" />
    </div>
  </div>

  <div
    v-else
    class="px-gutter pt-section"
  >
    <h1 class="display max-w-[12ch] text-title">
      {{ notFound ? 'We cannot find that order' : 'We could not open your order' }}
    </h1>
    <p class="mt-5 max-w-md text-lg">
      {{ notFound
        ? 'Order links are long, and part of this one may be missing. Open it again from your confirmation email.'
        : 'Your order is safe. This page just did not load. Check your connection and try again.' }}
    </p>
    <UButton
      v-if="notFound"
      to="/account"
      class="mt-7"
    >
      Look in your account
    </UButton>
    <UButton
      v-else
      class="mt-7"
      @click="refresh()"
    >
      Try again
    </UButton>
  </div>
</template>
