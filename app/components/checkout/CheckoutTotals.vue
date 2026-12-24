<script setup lang="ts">
import type { Totals } from '#shared/types/order'

defineProps<{ totals: Totals, zone: DeliveryZone | null }>()
</script>

<template>
  <dl class="grid grid-cols-[1fr_auto] gap-y-1.5 *:even:text-right">
    <dt>Items</dt>
    <dd>
      {{ formatMoney(totals.subtotal, totals.currency) }}
    </dd>
    <template v-if="totals.giftBox">
      <dt>Gift box</dt>
      <dd>
        {{ formatMoney(totals.giftBox, totals.currency) }}
      </dd>
    </template>
    <dt>{{ zone ? `Delivery, ${DELIVERY_ZONES[zone].label}` : 'Delivery' }}</dt>
    <dd>
      {{ zone ? formatMoney(totals.delivery, totals.currency) : 'Choose where first' }}
    </dd>
    <dt class="mt-2 flex items-end border-t pb-1 border-ink pt-3">
      {{ zone ? 'Total' : 'Total before delivery' }}
    </dt>
    <dd class="display mt-2 border-t border-ink pt-3 text-heading">
      {{ formatMoney(totals.total, totals.currency) }}
    </dd>
    <p
      v-if="zone && !shipsWithinNigeria(zone)"
      class="col-span-2 mt-1 text-mute"
    >
      Import duty is not included. Your customs office may ask for it on arrival.
    </p>
  </dl>
</template>
