<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

defineProps<{ who: string, why: string, watch: ProductSummary, sizes: string }>()
</script>

<template>
  <article data-aos="fade-up">
    <h3 class="display text-heading">
      {{ who }}
    </h3>
    <p class="mb-5 mt-2 max-w-sm">
      {{ why }}
    </p>
    <ProductCard
      :product="watch"
      :sizes="sizes"
    />
  </article>
</template>
