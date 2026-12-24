<script setup lang="ts">
import type { ProductImage } from '#shared/types/product'

const { image, sizes = '100vw', priority = false } = defineProps<{
  image: ProductImage
  sizes?: string
  /** Set for the one image that is visible first. */
  priority?: boolean
}>()

const srcset = computed(() => PHOTO_WIDTHS.map(width => `${photoUrl(image.base, width)} ${width}w`).join(', '))

// Without this, the photo queues behind the scripts and shows seconds later on slow data.
if (priority) {
  useHead({
    link: [{ rel: 'preload', as: 'image', imagesrcset: srcset, imagesizes: sizes, fetchpriority: 'high', tagPriority: 'critical' }]
  })
}
</script>

<template>
  <img
    :src="photoUrl(image.base, 960)"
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
