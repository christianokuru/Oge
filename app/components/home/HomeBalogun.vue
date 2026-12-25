<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watches } = defineProps<{ watches: ProductSummary[] }>()
const watch = ref(watches[0]!)
</script>

<template>
  <section
    class="mt-section overflow-hidden pt-8 pb-gutter transition-colors duration-300"
    :style="fieldStyle(watch)"
  >
    <h2
      class="display px-gutter text-center text-[37vw] leading-[0.8] tracking-[-0.045em]"
      data-aos="fade-up"
    >
      Balogun
    </h2>
    <div class="grid grid-cols-1 px-gutter lg:grid-cols-[1fr_auto_1fr] lg:items-end lg:gap-10">
      <ProductImage
        :image="watch.image"
        sizes="(min-width: 1024px) 44vw, (min-width: 768px) 70vw, 110vw"
        class="relative -mx-[9vw] -mt-[14vw] w-[110vw] max-w-none md:mx-auto md:-mt-[18vw] md:w-[70vw] lg:order-2 lg:-mt-[20vw] lg:w-[44vw]"
        data-aos="fade-up"
      />
      <div
        class="lg:order-3"
        data-aos="fade-up"
      >
        <HomeColourPicker
          v-model="watch"
          :watches="watches"
        />
        <HomeWatchLink
          :watch="watch"
          class="mt-1"
        />
      </div>
      <div
        class="mt-10 grid grid-cols-[2fr_3fr] items-end gap-5 lg:order-1 lg:mt-0 lg:grid-cols-1"
        data-aos="fade-up"
      >
        <ScenePhoto
          base="/images/lagos/balogun"
          alt="Balogun Market on Lagos Island"
          sizes="(min-width: 1024px) 25vw, 40vw"
          class="aspect-4/5 w-full object-cover md:aspect-3/2"
        />
        <p class="max-w-sm md:text-lg">
          Nobody in Balogun Market has time to squint. Big numerals, a small 36mm case and a strap that can take a day of being pulled at.
        </p>
      </div>
    </div>
  </section>
</template>
