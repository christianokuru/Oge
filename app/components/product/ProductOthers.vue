<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

defineProps<{ product: ProductDetail }>()
</script>

<template>
  <section
    class="mt-section px-gutter"
    :class="{ 'md:grid md:grid-cols-2 md:gap-x-6': product.siblings.length === 1 }"
  >
    <h2
      class="display text-title"
      data-aos="fade-up"
    >
      {{ product.kind === 'watch' ? `${product.name}, another way` : 'Other straps' }}
    </h2>
    <ul
      class="mt-8 grid items-start gap-x-3 gap-y-10 md:gap-x-6"
      :class="product.siblings.length === 1 ? 'md:mt-0' : 'grid-cols-2'"
    >
      <li
        v-for="(sibling, index) in product.siblings"
        :key="sibling.id"
        :class="{ 'md:mt-24': index % 2 }"
        data-aos="fade-up"
      >
        <ProductCard
          :product="sibling"
          sizes="50vw"
        />
      </li>
    </ul>
  </section>
</template>
