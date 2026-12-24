<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

const { product } = defineProps<{ product: ProductDetail, engraving: string }>()

/** "Third / Mainland", or "Marina / Laterite" when the name is a single word. */
const words = computed(() => [...product.name.split(' '), product.colour].slice(0, 2))
</script>

<template>
  <section
    class="relative isolate h-[clamp(24rem,calc(100svh-17rem),44rem)] overflow-hidden lg:h-[calc(100svh-6rem)] lg:min-h-150 lg:pr-[calc(var(--panel)+var(--spacing-gutter))]"
  >
    <div
      class="absolute inset-x-0 top-0 -z-10 transition-colors duration-300"
      :class="product.images.length > 1 ? 'bottom-11' : 'bottom-0'"
      :style="{ backgroundColor: product.field }"
    />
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
        class="display @container-[size] absolute inset-0 px-gutter pt-4"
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
/* Sized by the field and by the length of the word, to stop where the leaning watch begins. */
.first-word {
  font-size: min(24cqh, 28cqw, 156cqw / var(--letters));
}

.second-word {
  font-size: min(var(--text-title), 15cqh, 118cqw / var(--letters));
}
</style>
