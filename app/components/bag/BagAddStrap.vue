<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { strap } = defineProps<{ strap: ProductSummary }>()
const { lines, add } = useBag()
const inBag = computed(() => lines.value.some(line => line.slug === strap.slug))
</script>

<template>
  <UButton
    variant="outline"
    class="relative"
    :disabled="inBag || !strap.inStock"
    @click="add({ slug: strap.slug, quantity: 1 })"
  >
    <span aria-live="polite">{{ !strap.inStock ? 'Sold out' : inBag ? 'In your bag' : 'Add strap' }}</span>
    <span class="sr-only">, {{ strap.name }}</span>
  </UButton>
</template>
