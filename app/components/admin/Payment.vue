<script setup lang="ts">
import type { AdminOrder } from '#shared/types/admin'

const { order } = defineProps<{ order: AdminOrder }>()

const rows = computed(() => [
  { label: 'Watches, straps and engraving', amount: order.subtotal },
  { label: 'Gift box', amount: order.giftBox },
  { label: 'Delivery', amount: order.delivery }
].filter(row => row.amount))
</script>

<template>
  <section>
    <h2 class="display text-subhead">
      Payment
    </h2>
    <dl class="mt-4 border-t border-ink py-3">
      <div
        v-for="row in rows"
        :key="row.label"
        class="flex justify-between gap-4 py-1"
      >
        <dt>{{ row.label }}</dt>
        <dd>
          {{ formatMoney(row.amount, order.currency) }}
        </dd>
      </div>
      <div class="flex justify-between gap-4 py-1 font-medium">
        <dt>Total</dt>
        <dd>
          {{ formatMoney(order.total, order.currency) }}
        </dd>
      </div>
    </dl>
    <template v-if="order.paymentUrl">
      <UButton
        block
        variant="outline"
        :to="order.paymentUrl"
        target="_blank"
        rel="noopener"
      >
        Open this payment in Stripe
      </UButton>
      <p class="mt-3 text-mute">
        Refunds are made in Stripe. After a full refund this order changes to Refunded by itself. Put a returned watch back in stock by hand.
      </p>
    </template>
    <p
      v-else
      class="text-mute"
    >
      {{ order.status === 'cancelled' ? 'Cancelled before it was paid.' : 'Not paid yet.' }}
    </p>
  </section>
</template>
