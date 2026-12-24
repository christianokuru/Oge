<script setup lang="ts">
import type { ProductImage } from '#shared/types/product'

defineProps<{ front: ProductImage, field: string }>()
const engraving = defineModel<string>({ required: true })

const wanted = ref(false)
const draft = ref('')
const words = computed(() => engravingProblem(draft.value) ? '' : draft.value.trim())

watch([wanted, words], () => {
  engraving.value = wanted.value ? words.value : ''
})

// Hydration would untick a box that was ticked before the scripts arrived.
const id = 'engrave'
const tickedEarly = import.meta.client && useNuxtApp().isHydrating
  && (document.getElementById(id) as HTMLInputElement | null)?.checked
onMounted(() => {
  if (tickedEarly) wanted.value = true
})
</script>

<template>
  <div class="border-y border-line py-1">
    <label class="flex min-h-12 cursor-pointer items-center gap-3">
      <input
        :id="id"
        v-model="wanted"
        type="checkbox"
        class="size-5 accent-ink"
      >
      <span class="flex-1">Engrave the back</span>
      <span>{{ formatMoney(STORE.engravingPrice, STORE.currency) }}</span>
    </label>
    <div
      v-if="wanted"
      class="pb-4"
    >
      <div
        class="h-44 overflow-hidden"
        :style="{ backgroundColor: field }"
      >
        <ProductEngravingPreview
          :front="front"
          :text="words"
          sizes="28rem"
          class="top-1/2 mx-auto w-90 -translate-y-1/2"
        />
      </div>
      <ProductEngravingField
        v-model="draft"
        when-empty="Type the words you want, or untick engraving."
        class="mt-4"
      />
    </div>
  </div>
</template>
