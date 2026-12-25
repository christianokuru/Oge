<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

defineProps<{ watch: ProductSummary }>()

const IDEAS = ['Call me. Love, Tobi', 'Dr Okafor, finally', 'Ada & Chidi, 2027', 'For Daddy, at 70']
const chosen = ref(IDEAS[0]!)
</script>

<template>
  <section class="overflow-hidden bg-ink text-paper md:grid md:grid-cols-12 md:items-center">
    <div class="flex h-[72vw] items-center justify-center md:order-last md:col-span-5 md:h-full">
      <ProductEngravingPreview
        :front="watch.image"
        :text="chosen"
        sizes="(min-width: 768px) 58vw, 110vw"
        class="w-[110vw] shrink-0 md:w-[58vw]"
        data-aos="fade-up"
      />
    </div>
    <div class="relative bg-ink px-gutter pb-14 pt-6 md:col-span-7 md:py-24">
      <h2
        class="max-w-sm text-lg"
        data-aos="fade-up"
      >
        {{ STORE.engravingMaxLength }} characters is more than you think. Tap one to see it on the watch.
      </h2>
      <ul
        class="mt-8"
        data-aos="fade-up"
      >
        <li
          v-for="idea in IDEAS"
          :key="idea"
          class="border-t border-paper/30"
        >
          <button
            type="button"
            class="display w-full cursor-pointer py-3 text-left text-heading transition-opacity lg:text-title"
            :class="idea !== chosen && 'opacity-50 hover:opacity-100'"
            :aria-pressed="idea === chosen"
            @click="chosen = idea"
          >
            {{ idea }}
          </button>
        </li>
      </ul>
      <p
        class="max-w-md border-t border-paper/30 pt-6"
        data-aos="fade-up"
      >
        Check the spelling twice. We cut exactly what you type, and an engraved watch can only come back if it is faulty.
      </p>
    </div>
  </section>
</template>
