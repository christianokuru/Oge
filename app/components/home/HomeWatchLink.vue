<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watch } = defineProps<{ watch: ProductSummary }>()
const price = computed(() => formatMoney(watch.price, watch.currency))
</script>

<template>
  <div class="flex items-center gap-4">
    <p class="shrink-0 text-lg leading-tight tabular-nums">
      {{ price }}<span
        v-if="!watch.inStock"
        class="block text-base"
      >Sold out</span>
    </p>
    <NuxtLink
      :to="`/watches/${watch.slug}`"
      class="flex min-h-13 grow items-center justify-center px-4 font-medium"
      :class="watch.fieldText === 'paper' ? 'bg-paper text-ink' : 'bg-ink text-paper'"
    >
      See the {{ watch.name }}
    </NuxtLink>
  </div>
</template>
