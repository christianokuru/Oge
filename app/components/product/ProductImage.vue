<script setup lang="ts">
import type { ProductImage } from '#shared/types/product'

const { image, sizes = '100vw', priority = false } = defineProps<{
  image: ProductImage
  sizes?: string
  /** Set for the one image that is visible first. */
  priority?: boolean
}>()

const srcset = computed(() => [480, 960, 1600].map(width => `${image.base}-${width}.webp ${width}w`).join(', '))
</script>

<template>
  <img
    :src="`${image.base}-960.webp`"
    :srcset="srcset"
    :sizes="sizes"
    :alt="image.alt"
    width="960"
    height="1200"
    :loading="priority ? 'eager' : 'lazy'"
    :fetchpriority="priority ? 'high' : 'auto'"
    decoding="async"
  >
</template>
