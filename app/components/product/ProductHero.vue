<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

const { product } = defineProps<{ product: ProductDetail, engraving: string }>()

/** "Third / Mainland", or "Marina / Laterite" when the name is a single word. */
const words = computed(() => [...product.name.split(' '), product.colour].slice(0, 2))
</script>

<template>
  <section
    class="h-[clamp(24rem,calc(100svh-17rem),44rem)] overflow-hidden transition-colors duration-300 lg:h-[calc(100svh-6rem)] lg:min-h-150 lg:pr-[calc(var(--panel)+var(--spacing-gutter))]"
    :style="fieldStyle(product)"
  >
    <h1 class="sr-only">
      {{ productTitle(product) }}
    </h1>
    <ProductGallery
      :key="product.slug"
      :product="product"
      :engraving="engraving"
    >
      <div
        aria-hidden="true"
        class="display @container absolute inset-0 px-gutter pt-4"
      >
        <p
          class="first-word leading-[0.78]"
          :style="{ '--letters': words[0]!.length }"
        >
          {{ words[0] }}
        </p>
        <p
          class="second-word absolute right-gutter bottom-[0.2em] leading-[0.86]"
          :style="{ '--letters': words[1]!.length }"
        >
          {{ words[1] }}
        </p>
      </div>
    </ProductGallery>
  </section>
</template>

<style scoped>
/* Longer names are set smaller, so the watch only ever covers the edge of a word. */
.first-word {
  font-size: min(30cqw, 40svh, 165cqw / var(--letters));
}

.second-word {
  font-size: min(var(--text-title), 125cqw / var(--letters));
}
</style>
