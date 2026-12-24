<script setup lang="ts">
const { slug, text } = defineProps<{ slug: string, text: string, sizes?: string }>()

const image = computed(() => ({
  base: `/images/products/${slug}/back-blank`,
  alt: text ? `Caseback engraved with ${text}` : 'Caseback, not engraved'
}))

/** Long words are cut smaller so 24 characters still fit inside the polished centre. */
const LARGEST = 6.5
const WIDEST_LINE = 105
const size = computed(() => Math.min(LARGEST, WIDEST_LINE / Math.max(text.length, 1)))
</script>

<template>
  <div class="@container relative">
    <ProductImage
      :image="image"
      :sizes="sizes"
      class="w-full"
    />
    <p
      aria-hidden="true"
      class="absolute inset-0 flex items-center justify-center font-display font-medium whitespace-pre text-ink/85"
      :style="{ fontSize: `${size}cqw` }"
    >
      {{ text }}
    </p>
  </div>
</template>
