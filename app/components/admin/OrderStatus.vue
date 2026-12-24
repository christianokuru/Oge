<script setup lang="ts">
import type { OrderStatus } from '#shared/types/order'

const { status } = defineProps<{ status: OrderStatus }>()

const tone = computed(() => {
  if (status === 'paid') return 'bg-ink px-2 text-paper'
  if (status === 'refund_due') return 'bg-alert px-2 text-paper'
  return 'text-mute'
})
</script>

<template>
  <span
    class="inline-block whitespace-nowrap font-medium"
    :class="tone"
  >{{ ADMIN_STATUS[status] }}</span>
</template>
