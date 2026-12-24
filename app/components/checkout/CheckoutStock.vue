<script setup lang="ts">
import type { Quote } from '#shared/types/order'

const { quote } = defineProps<{ quote: Quote }>()

const problems = computed(() => [
  ...quote.missing.map(() => 'One item in your bag is no longer sold.'),
  ...quote.lines
    .filter(line => line.available < line.quantity)
    .map(line => line.available
      ? `Only ${line.available} left of the ${productTitle(line)}.`
      : `The ${productTitle(line)} has just sold out.`)
])
</script>

<template>
  <div
    role="alert"
    class="border-l-4 border-alert pl-4"
  >
    <p
      v-for="problem in problems"
      :key="problem"
    >
      {{ problem }}
    </p>
    <NuxtLink
      to="/bag"
      class="inline-flex min-h-11 items-center font-medium underline underline-offset-4"
    >
      Change your bag
    </NuxtLink>
  </div>
</template>
