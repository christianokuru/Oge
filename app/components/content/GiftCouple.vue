<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

defineProps<{ watch: ProductSummary }>()
</script>

<template>
  <section class="grid bg-[#BBCDCC] text-ink lg:grid-cols-12 lg:items-center">
    <ScenePhoto
      base="/images/editorial/still-pair"
      :widths="[640, 1280, 1920]"
      alt="Two Broad Street watches, one ivory and one oxblood"
      sizes="(min-width: 1024px) 66vw, 100vw"
      class="w-full lg:col-span-8"
      data-aos="fade-up"
    />
    <div
      class="px-gutter pt-4 pb-12 lg:col-span-4 lg:py-16 lg:pl-8"
      data-aos="fade-up"
    >
      <h2 class="display text-title">
        Two people, one date
      </h2>
      <p class="mt-8 max-w-md text-lg">
        Broad Street comes in ivory and oxblood. Cut their names into the backs, or half a sentence into each.
      </p>
      <NuxtLink
        :to="productPath(watch)"
        class="mt-4 inline-flex min-h-11 items-center text-lg underline underline-offset-4"
      >
        See Broad Street, {{ formatMoney(watch.price, watch.currency) }} each
      </NuxtLink>
    </div>
  </section>
</template>
