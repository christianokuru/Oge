<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watches } = defineProps<{ watches: ProductSummary[] }>()
</script>

<template>
  <section class="mt-section grid grid-cols-12 items-start">
    <div
      class="col-span-12 px-gutter md:col-span-6 md:self-end md:pb-10"
      data-aos="fade-up"
    >
      <h2 class="display text-title">
        Broad Street
      </h2>
      <p class="mt-7 max-w-sm text-lg">
        Banks, law firms and people who iron their shirts. A small gold-tone rectangle for dressing with intent.
        Two colours, and they get on well together.
      </p>
    </div>
    <ScenePhoto
      base="/images/lagos/broad-street"
      alt="Broad Street in the business district of Lagos Island"
      sizes="(min-width: 768px) 50vw, 100vw"
      class="col-span-12 mt-8 aspect-3/2 w-full object-cover md:col-span-6 md:mt-0"
      data-aos="fade-up"
    />
    <NuxtLink
      v-for="(watch, index) in watches.toReversed()"
      :key="watch.id"
      :to="`/watches/${watch.slug}`"
      class="group"
      :class="index ? 'col-span-5 mt-[16vw] md:mt-[10vw]' : 'col-span-7'"
      :style="fieldStyle(watch)"
      data-aos="fade-up"
    >
      <ProductImage
        :image="watch.image"
        :sizes="index ? '42vw' : '58vw'"
        class="w-full transition-transform duration-500 group-hover:-translate-y-2"
      />
      <p class="px-gutter pb-5">
        <span class="underline-offset-6 group-hover:underline">{{ watch.colour }}</span>
        <span class="block">{{ watch.inStock ? formatMoney(watch.price, watch.currency) : 'Sold out' }}</span>
      </p>
    </NuxtLink>
  </section>
</template>
