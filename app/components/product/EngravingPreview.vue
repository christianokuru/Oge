<script setup lang="ts">
import type { ProductImage } from '#shared/types/product'

const { front, text } = defineProps<{ front: ProductImage, text: string, sizes?: string }>()

/** Rendered watches have a blank caseback beside the front photo. Uploaded ones borrow this. */
const PLAIN_CASEBACK = '/images/products/marina-salt/back-blank'

const image = computed(() => ({
  base: front.base.startsWith('/images/products/') ? front.base.replace(/front$/, 'back-blank') : PLAIN_CASEBACK,
  alt: text ? `Caseback engraved with ${text}` : 'Caseback, not engraved'
}))

/** Cutting through black steel shows the bright metal underneath. */
const onBlackSteel = computed(() => front.base.includes('balogun-danfo'))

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
      class="absolute inset-0 flex items-center justify-center font-display font-medium whitespace-pre"
      :class="onBlackSteel ? 'text-paper/85' : 'text-ink/85'"
      :style="{ fontSize: `${size}cqw` }"
    >
      {{ text }}
    </p>
  </div>
</template>
