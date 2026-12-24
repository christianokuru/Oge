<script setup lang="ts">
import type { Takings } from '#shared/types/admin'

defineProps<{ week: Takings, month: Takings, currency: string }>()

const orderCount = (count: number) => count === 1 ? '1 order' : `${count} orders`
</script>

<template>
  <section>
    <h2 class="display text-subhead">
      Takings
    </h2>
    <dl class="mt-4 border-t border-ink">
      <div
        v-for="[label, takings] in [['Last 7 days', week], ['Last 30 days', month]] as const"
        :key="label"
        class="grid grid-cols-[1fr_auto] border-b border-line py-3"
      >
        <dt>
          {{ label }}
          <span class="block text-mute">{{ orderCount(takings.orders) }}</span>
        </dt>
        <dd class="text-xl font-medium">
          {{ formatMoney(takings.total, currency) }}
        </dd>
      </div>
    </dl>
    <p class="mt-3 text-mute">
      Paid orders, without refunds.
    </p>
  </section>
</template>
