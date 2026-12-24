<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const { data: order, error, refresh } = useFetch(`/api/admin/orders/${useRoute().params.id}`)
useSeoMeta({ title: () => order.value ? orderNumber(order.value.number) : 'Order' })
</script>

<template>
  <AdminLoadError
    v-if="error"
    :error="error"
    @retry="refresh()"
  />
  <AdminLoadingRows v-else-if="!order" />
  <article v-else>
    <header class="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <h1 class="display text-title tabular-nums">
        {{ orderNumber(order.number) }}
      </h1>
      <p>
        <AdminOrderStatus :status="order.status" />
        <span class="ml-3 text-mute">{{ order.paidAt ? `Paid ${formatDateTime(order.paidAt)}` : `Placed ${formatDateTime(order.placedAt)}` }}</span>
      </p>
    </header>

    <p
      v-if="order.status === 'refund_due'"
      class="mt-6 bg-alert p-4 text-paper"
    >
      Do not ship this. The customer paid, but the order could not be filled, usually because the last one had just sold. Refund it in Stripe.
    </p>

    <div class="mt-8 grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-16">
      <AdminPackingList :order="order" />
      <div class="space-y-10">
        <AdminAddressLabel :order="order" />
        <AdminOrderActions
          :order="order"
          @changed="refresh()"
        />
        <AdminPayment :order="order" />
      </div>
    </div>
  </article>
</template>
