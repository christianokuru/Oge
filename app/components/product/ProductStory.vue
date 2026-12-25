<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

const { product } = defineProps<{ product: ProductDetail }>()

/** Families named after a place we have a photo of. Others tell their story in words. */
const PLACES = ['marina', 'third-mainland', 'balogun', 'broad-street']
const hasPlace = PLACES.includes(product.family)
const heading = hasPlace
  ? `Named after ${product.name}, Lagos`
  : product.kind === 'watch' ? `About the ${product.name}` : 'One watch, two moods'
</script>

<template>
  <section class="mt-section">
    <ScenePhoto
      v-if="hasPlace"
      :base="`/images/lagos/${product.family}`"
      :alt="`${product.name}, Lagos`"
      sizes="(min-width: 1024px) 65vw, 100vw"
      class="aspect-4/5 w-full bg-wash object-cover sm:aspect-3/2"
      data-aos="fade-up"
    />
    <div
      class="px-gutter"
      data-aos="fade-up"
    >
      <h2
        class="display text-title"
        :class="{ 'mt-6': hasPlace }"
      >
        {{ heading }}
      </h2>
      <p class="mt-6 max-w-[34ch] text-xl leading-snug md:ml-[20%]">
        {{ product.story }}
      </p>
    </div>
  </section>
</template>
