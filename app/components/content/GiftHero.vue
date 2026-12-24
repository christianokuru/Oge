<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

defineProps<{ watch?: ProductSummary }>()

const { label, price, estimate } = DELIVERY_ZONES.lagos
</script>

<template>
  <section
    class="relative overflow-hidden bg-[#E9B7C0] px-gutter pb-10 pt-8 md:pb-14 md:pt-12"
    :style="watch && fieldStyle(watch)"
  >
    <h1 class="display text-hero">
      Send<br>it<br>home
    </h1>
    <ProductImage
      v-if="watch"
      :image="watch.image"
      priority
      sizes="(min-width: 768px) 60vw, 90vw"
      class="absolute -right-[14%] -top-[4vw] w-[90%] max-w-none md:right-[24%] md:w-[52vw] lg:-top-[5vw] lg:right-[13%] lg:w-[60vw]"
    />
    <div class="relative mt-[36vw] max-w-sm md:absolute md:right-gutter md:bottom-14 md:mt-0 md:max-w-56 lg:max-w-60">
      <p class="text-lg">
        You are in London, Houston or Toronto. They are in {{ label }}. We cut their name into the back, put in your note and deliver it in {{ estimate }}, for {{ formatMoney(price, STORE.currency) }}.
      </p>
      <UButton
        to="#watches"
        class="mt-6 w-full"
        label="Choose a watch"
      />
    </div>
  </section>
</template>
