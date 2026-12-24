<script setup lang="ts">
import type { AdminOrderRow } from '#shared/types/admin'

defineProps<{ orders: AdminOrderRow[], hideStatus?: boolean }>()
</script>

<template>
  <ul class="border-t border-ink">
    <li
      v-for="order in orders"
      :key="order.id"
      class="border-b border-line"
    >
      <NuxtLink
        :to="`/admin/orders/${order.id}`"
        class="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-3 hover:bg-wash sm:grid-cols-[7.5rem_1fr_1.2fr_6.5rem]"
      >
        <span>
          <span class="font-medium tabular-nums">{{ orderNumber(order.number) }}</span>
          <time
            :datetime="order.placedAt"
            class="ml-3 text-mute sm:ml-0 sm:block"
          >{{ formatDay(order.placedAt) }}</time>
        </span>
        <span class="text-right sm:order-last">
          <span>{{ formatMoney(order.total, order.currency) }}</span>
          <AdminOrderStatus
            v-if="!hideStatus"
            :status="order.status"
            class="ml-3 sm:ml-auto sm:block sm:w-fit"
          />
        </span>
        <span class="col-span-2 sm:col-span-1">
          {{ order.recipient }}
          <span class="text-mute sm:block">{{ order.city }}, {{ countryName(order.country) }}</span>
        </span>
        <span class="col-span-2 sm:col-span-1">
          {{ order.contents }}
          <strong
            v-if="order.personal"
            class="block font-medium"
          >Engraving or gift</strong>
        </span>
      </NuxtLink>
    </li>
  </ul>
</template>
