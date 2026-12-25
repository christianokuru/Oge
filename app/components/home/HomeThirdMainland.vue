<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watches } = defineProps<{ watches: ProductSummary[] }>()
const watch = ref(watches[1] ?? watches[0]!)
</script>

<template>
  <section class="mt-section grid md:grid-cols-12">
    <h2
      class="display px-gutter text-hero md:col-span-12"
      data-aos="fade-up"
    >
      Third <span class="block">Mainland</span>
    </h2>
    <div
      class="relative ml-[14vw] transition-colors duration-300 md:order-1 md:col-span-6 md:-mt-[7vw] md:ml-0"
      :style="fieldStyle(watch)"
    >
      <ProductImage
        :image="watch.image"
        sizes="(min-width: 768px) 50vw, 86vw"
        class="relative -mt-[17vw] w-full md:-mt-[9vw]"
        data-aos="fade-up"
      />
      <div
        class="px-gutter pb-gutter"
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
    </div>
    <div class="flex flex-col justify-end gap-8 pt-10 md:col-span-6 md:pt-gutter">
      <p
        class="max-w-md px-gutter text-lg"
        data-aos="fade-up"
      >
        The bridge is nearly twelve kilometres long and joins the mainland to the island.
        The watch joins two time zones. Set the main hands to where you are and the fourth hand to home,
        and you will never ring your mother at 3am again.
      </p>
      <ScenePhoto
        base="/images/lagos/third-mainland"
        alt="Third Mainland Bridge crossing Lagos Lagoon"
        sizes="(min-width: 768px) 50vw, 100vw"
        class="aspect-3/2 w-[86vw] object-cover md:w-full"
        data-aos="fade-up"
      />
    </div>
  </section>
</template>
