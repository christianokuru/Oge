<script setup lang="ts">
import type { ProductImage } from '#shared/types/product'

defineProps<{ front: ProductImage, field: string }>()
const engraving = defineModel<string>({ required: true })

const wanted = ref(false)
const draft = ref('')
const input = useTemplateRef('input')

const problem = computed(() => {
  if (!wanted.value) return ''
  if (!ENGRAVING_PATTERN.test(draft.value)) return 'We can cut letters, numbers and . , : \' & · + - / only.'
  return draft.value.trim() ? '' : 'Type the words you want, or untick engraving.'
})
/** An empty box is only a problem once they try to buy; a wrong character is one straight away. */
const visibleProblem = computed(() => draft.value.trim() ? problem.value : '')

watch([wanted, draft], () => {
  engraving.value = wanted.value && !problem.value ? draft.value.trim() : ''
})
watch([problem, input], () => input.value?.setCustomValidity(problem.value))

async function focusWhenOpened() {
  await nextTick()
  input.value?.focus()
}
</script>

<template>
  <div class="border-y border-line py-1">
    <label class="flex min-h-12 cursor-pointer items-center gap-3">
      <input
        v-model="wanted"
        type="checkbox"
        class="size-5 accent-ink"
        @change="focusWhenOpened"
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
          :text="visibleProblem ? '' : draft.trim()"
          sizes="28rem"
          class="top-1/2 mx-auto w-90 -translate-y-1/2"
        />
      </div>
      <label
        for="engraving"
        class="mt-4 block font-medium"
      >Your words</label>
      <input
        id="engraving"
        ref="input"
        v-model="draft"
        type="text"
        autocomplete="off"
        :maxlength="STORE.engravingMaxLength"
        :aria-invalid="Boolean(visibleProblem)"
        aria-describedby="engraving-help"
        class="mt-1 min-h-12 w-full border border-ink bg-paper px-3"
      >
      <p
        id="engraving-help"
        class="mt-2 flex justify-between gap-4 text-sm"
      >
        <span
          v-if="visibleProblem"
          role="alert"
          class="text-alert"
        >{{ visibleProblem }}</span>
        <span
          v-else
          class="text-mute"
        >A name, a date, a place. Check the spelling: we cut what you type.</span>
        <span class="shrink-0 text-mute tabular-nums">{{ draft.length }} of {{ STORE.engravingMaxLength }}</span>
      </p>
    </div>
  </div>
</template>
