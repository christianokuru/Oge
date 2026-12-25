<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watch } = defineProps<{ watch: ProductSummary }>()

const PARTY = 6
const total = computed(() =>
  PARTY * (watch.price + STORE.engravingPrice) + DELIVERY_ZONES.lagos.price
)
</script>

<template>
  <section class="grid bg-[#C8D06B] lg:grid-cols-2">
    <ScenePhoto
      base="/images/editorial/still-range"
      :widths="[640, 1280, 1920]"
      alt="Three Ogè watches side by side"
      sizes="(min-width: 1024px) 50vw, 100vw"
      class="h-full w-full object-cover"
      data-aos="fade-up"
    />
    <div
      class="px-gutter py-12 lg:py-20"
      data-aos="fade-up"
    >
      <h2 class="display text-title">
        One for each groomsman
      </h2>
      <div class="mt-8 max-w-md space-y-4 text-lg">
        <p>Same watch, different name on every back. Add it to your bag once for each person and type their name.</p>
        <p>Everything goes to one address for one delivery charge, so send it to whoever is keeping the suits.</p>
        <p>
          {{ PARTY }} engraved {{ watch.name }} watches, delivered in Lagos, come to
          <strong>{{ formatMoney(total, watch.currency) }}</strong>.
        </p>
      </div>
    </div>
  </section>
</template>
