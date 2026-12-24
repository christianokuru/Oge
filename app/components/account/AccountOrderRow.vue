<script setup lang="ts">
import type { AccountOrder } from '#shared/types/order'

const { order } = defineProps<{ order: AccountOrder }>()

const contents = computed(() => order.items
  .map(item => productTitle(item) + (item.quantity > 1 ? ` × ${item.quantity}` : ''))
  .join(', '))
</script>

<template>
  <li class="border-b border-line">
    <NuxtLink
      :to="`/orders/${order.token}`"
      class="group flex gap-4 py-4 md:items-center md:gap-8"
    >
      <span
        class="w-24 shrink-0 self-start md:w-36"
        :style="{ backgroundColor: order.items[0]?.field }"
      >
        <ProductImage
          v-if="order.items[0]"
          :image="order.items[0].image"
          sizes="(min-width: 768px) 144px, 96px"
          class="w-full"
        />
      </span>
      <span class="grid flex-1 gap-1 md:grid-cols-[1fr_auto] md:items-baseline md:gap-x-10">
        <span class="display text-heading decoration-2 underline-offset-8 group-hover:underline">{{ ORDER_STATUS[order.status] }}</span>
        <span class="md:text-right">{{ formatMoney(order.total, order.currency) }}</span>
        <span>{{ contents }}</span>
        <span class="text-mute">{{ order.number }}, {{ formatDate(order.placedAt) }}</span>
      </span>
    </NuxtLink>
  </li>
</template>
