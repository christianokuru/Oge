<script setup lang="ts">
import type { Quote } from '#shared/types/order'

const { quote } = defineProps<{ quote: Quote | null, pending: boolean, failure: string }>()
const emit = defineEmits<{ retry: [] }>()
const { zone, giftBox } = useBag()

const blocked = computed(() => quote?.purchasable === false)
</script>

<template>
  <section aria-label="Total">
    <BagDelivery />
    <label class="my-5 flex min-h-12 cursor-pointer items-center gap-3 border-y border-line py-2">
      <input
        v-model="giftBox"
        type="checkbox"
        class="size-5 accent-ink"
      >
      <span class="flex-1">Pack it in a gift box
        <span class="block text-sm text-mute">You can write a note at checkout.</span></span>
      <span class="tabular-nums">{{ formatMoney(STORE.giftBoxPrice, STORE.currency) }}</span>
    </label>

    <div
      v-if="failure"
      role="alert"
      class="border-l-4 border-alert pl-4"
    >
      <p>{{ failure }}</p>
      <button
        type="button"
        class="min-h-11 font-medium underline underline-offset-4"
        @click="emit('retry')"
      >
        Try again
      </button>
    </div>
    <CheckoutTotals
      v-else-if="quote"
      :totals="quote"
      :zone="zone"
      :aria-busy="pending"
      class="transition-opacity"
      :class="{ 'opacity-40': pending }"
    />
    <p
      v-else
      :class="giftBox ? 'h-37' : 'h-30'"
      role="status"
    >
      Working out your total.
    </p>

    <p
      v-if="blocked"
      class="mt-4 text-alert"
    >
      Something above has sold out or run low. Change it and you can check out.
    </p>
    <UButton
      :to="blocked ? undefined : '/checkout'"
      :disabled="blocked"
      block
      class="mt-5"
    >
      Check out
    </UButton>
    <p class="mt-3 text-mute">
      {{ STORE.returnDays }}-day returns, except on engraved watches. You pay on Stripe's secure page.
    </p>
  </section>
</template>
