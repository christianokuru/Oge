<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

defineProps<{ product: ProductSummary, sizes?: string, priority?: boolean }>()
</script>

<template>
  <NuxtLink
    :to="`/${product.kind === 'watch' ? 'watches' : 'straps'}/${product.slug}`"
    class="group block"
  >
    <div
      class="overflow-hidden"
      :style="{ backgroundColor: product.field }"
    >
      <ProductImage
        :image="product.image"
        :sizes="sizes"
        :priority="priority"
        class="aspect-4/5 w-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
      />
    </div>
    <div class="items-baseline justify-between gap-3 pt-3 md:flex">
      <h3 class="display text-subhead">{{ product.name }} <span
        v-if="product.kind === 'watch'"
        class="text-mute"
      >{{ product.colour }}</span></h3>
      <p class="shrink-0 tabular-nums">{{ product.inStock ? formatMoney(product.price, product.currency) : 'Sold out' }}</p>
    </div>
    <p class="mt-1 text-mute">{{ product.tagline }}</p>
  </NuxtLink>
</template>
