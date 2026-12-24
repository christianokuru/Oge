<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watch } = defineProps<{ watch: ProductSummary }>()

const words = ref('Call your mother')
const canCut = computed(() => ENGRAVING_PATTERN.test(words.value))
</script>

<template>
  <section class="mt-section grid gap-y-8 md:grid-cols-2">
    <div class="px-gutter md:self-end lg:px-20">
      <h2 class="display text-title">
        Say it on the back
      </h2>
      <p class="mt-7 max-w-sm text-lg">
        A name, a date, an instruction. We engrave it for {{ formatMoney(STORE.engravingPrice, STORE.currency) }}, on any watch.
      </p>
    </div>
    <div
      class="flex aspect-5/4 items-center justify-center overflow-hidden md:order-first md:row-span-2 md:aspect-square"
      :style="fieldStyle(watch)"
    >
      <ProductEngravingPreview
        :front="watch.image"
        :text="canCut ? words : ''"
        sizes="(min-width: 768px) 70vw, 140vw"
        class="w-[140%] shrink-0"
      />
    </div>
    <div class="px-gutter md:self-start lg:px-20">
      <label
        for="home-engraving"
        class="block font-medium"
      >Try your words</label>
      <input
        id="home-engraving"
        v-model="words"
        type="text"
        :maxlength="STORE.engravingMaxLength"
        autocomplete="off"
        :aria-invalid="!canCut"
        aria-describedby="home-engraving-help"
        class="display mt-1 h-14 w-full border-b-2 border-ink text-subhead tracking-normal"
      >
      <p
        id="home-engraving-help"
        class="mt-2 tabular-nums"
        :class="canCut ? 'text-mute' : 'text-alert'"
        aria-live="polite"
      >
        {{ canCut ? `${words.length} of ${STORE.engravingMaxLength} characters` : 'We can only cut letters, numbers and simple punctuation.' }}
      </p>
      <NuxtLink
        to="/watches"
        class="mt-4 inline-flex min-h-11 items-center font-medium underline underline-offset-6 hover:decoration-2"
      >
        Choose a watch to engrave
      </NuxtLink>
    </div>
  </section>
</template>
