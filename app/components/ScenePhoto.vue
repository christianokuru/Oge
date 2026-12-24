<script setup lang="ts">
const { base, widths = [640, 1280, 2000], sizes = '100vw' } = defineProps<{
  /** Image path without its width suffix. */
  base: string
  alt: string
  widths?: number[]
  sizes?: string
}>()

const srcset = computed(() => widths.map(width => `${base}-${width}.webp ${width}w`).join(', '))
</script>

<template>
  <img
    :src="`${base}-1280.webp`"
    :srcset="srcset"
    :sizes="sizes"
    :alt="alt"
    width="1200"
    height="800"
    loading="lazy"
    decoding="async"
    class="bg-wash text-ink"
  >
</template>
