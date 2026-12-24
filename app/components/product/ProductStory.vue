<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

defineProps<{ product: ProductDetail }>()
</script>

<template>
  <section class="mt-section">
    <HomePhoto
      v-if="product.kind === 'watch'"
      :base="`/images/lagos/${product.family}`"
      :alt="`${product.name}, Lagos`"
      sizes="(min-width: 1024px) 65vw, 100vw"
      class="aspect-4/5 w-full bg-wash object-cover sm:aspect-3/2"
    />
    <div class="px-gutter">
      <h2
        class="display text-title"
        :class="{ 'mt-6': product.kind === 'watch' }"
      >
        {{ product.kind === 'watch' ? `Named after ${product.name}, Lagos` : 'One watch, two moods' }}
      </h2>
      <p class="mt-6 max-w-[34ch] text-xl leading-snug md:ml-[20%]">
        {{ product.story }}
      </p>
    </div>
  </section>
</template>
