<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { straps } = defineProps<{ straps: ProductSummary[] }>()
</script>

<template>
  <section class="mt-section grid gap-x-10 gap-y-8 px-gutter md:grid-cols-12">
    <div
      class="-mx-gutter flex items-center overflow-hidden bg-wash md:col-span-7 md:mr-0"
      data-aos="fade-up"
    >
      <ProductImage
        v-for="strap in straps"
        :key="strap.id"
        :image="strap.image"
        sizes="(min-width: 768px) 30vw, 50vw"
        class="aspect-2/5 w-1/4 object-cover"
      />
    </div>
    <div
      class="md:col-span-5 md:self-end"
      data-aos="fade-up"
    >
      <h2 class="display text-title">
        Change the strap
      </h2>
      <p class="mt-7 max-w-sm text-lg">
        It takes a minute and no tools, and it is the cheapest way to own a second watch. Every strap fits every Ogè.
      </p>
      <ul class="mt-6 border-t border-ink">
        <li
          v-for="strap in straps"
          :key="strap.id"
          class="border-b border-line"
        >
          <NuxtLink
            :to="`/straps/${strap.slug}`"
            class="flex min-h-12 items-center justify-between gap-6 underline-offset-6 hover:underline"
          >
            {{ strap.name }}
            <span>{{ strap.inStock ? formatMoney(strap.price, strap.currency) : 'Sold out' }}</span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>
