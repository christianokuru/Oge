<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

defineProps<{ straps: ProductSummary[] }>()
</script>

<template>
  <section class="mt-section">
    <div
      class="px-gutter md:flex md:items-end md:justify-between md:gap-8"
      data-aos="fade-up"
    >
      <h2 class="display text-title">
        Change the strap
      </h2>
      <p class="mt-3 max-w-[36ch]">
        They all fit this watch, and the pins come out by hand. The strap arrives beside the watch.
      </p>
    </div>
    <ul class="mt-8 flex snap-x scroll-px-gutter gap-3 overflow-x-auto px-gutter md:grid md:grid-cols-4">
      <li
        v-for="strap in straps"
        :key="strap.id"
        class="flex w-[62vw] shrink-0 snap-start flex-col md:w-auto"
        data-aos="fade-up"
      >
        <NuxtLink
          :to="productPath(strap)"
          class="mb-3 block"
        >
          <span
            class="block"
            :style="{ backgroundColor: strap.field }"
          >
            <ProductImage
              :image="{ ...strap.image, alt: '' }"
              sizes="(min-width: 768px) 25vw, 62vw"
              class="aspect-square w-full object-contain"
            />
          </span>
          <span class="mt-3 flex justify-between gap-3">
            <span>{{ strap.name }}</span>
            <span>{{ formatMoney(strap.price, strap.currency) }}</span>
          </span>
        </NuxtLink>
        <BagAddStrap
          :strap="strap"
          block
          class="mt-auto"
        />
      </li>
    </ul>
  </section>
</template>
