<script setup lang="ts">
import type { AdminOverview } from '#shared/types/admin'

defineProps<{
  title: string
  note: string
  status: 'paid' | 'refund_due'
  queue: AdminOverview['toShip']
}>()
</script>

<template>
  <section>
    <h2
      class="display text-title"
      :class="{ 'text-alert': status === 'refund_due' }"
    >
      {{ title }}
    </h2>
    <template v-if="queue.count">
      <p class="mt-3 mb-5 text-mute">
        {{ note }}
      </p>
      <AdminOrderList
        :orders="queue.orders"
        hide-status
      />
      <NuxtLink
        v-if="queue.count > queue.orders.length"
        :to="{ path: '/admin/orders', query: { status } }"
        class="inline-flex min-h-12 items-center font-medium underline underline-offset-4"
      >See all {{ queue.count }}</NuxtLink>
    </template>
  </section>
</template>
