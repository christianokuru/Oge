<script setup lang="ts">
import type { ProductImage } from '#shared/types/product'
import { fieldTextFor } from '#shared/utils/colour'

const field = defineModel<string>({ required: true })
defineProps<{ title: string, image?: ProductImage }>()

const valid = computed(() => /^#[0-9a-f]{6}$/i.test(field.value))
/** Keeps the last good colour on show while a new one is being typed. */
const shown = ref(field.value)
watch(field, (value) => {
  if (valid.value) shown.value = value
})
const text = computed(() => fieldTextFor(shown.value))
</script>

<template>
  <fieldset>
    <legend class="display text-subhead">
      Field colour
    </legend>
    <p class="mt-2 text-mute">
      The flat colour behind this watch everywhere in the shop. Pick one that sets off the dial.
    </p>
    <div class="mt-5 grid gap-6 sm:grid-cols-2">
      <div
        class="relative overflow-hidden p-4"
        :style="fieldStyle({ field: shown, fieldText: text })"
      >
        <p class="display text-heading">
          {{ title || 'New watch' }}
        </p>
        <ProductImage
          v-if="image"
          :image="{ ...image, alt: '' }"
          sizes="320px"
          class="mx-auto aspect-4/5 w-3/4 object-contain"
        />
        <p class="mt-2">
          {{ text === 'ink' ? 'Black' : 'White' }} text reads best here
        </p>
      </div>
      <div class="space-y-4">
        <UFormField label="Pick a colour">
          <UInput
            :model-value="shown.toLowerCase()"
            type="color"
            :ui="{ base: 'h-20 cursor-pointer p-1' }"
            @update:model-value="field = String($event).toUpperCase()"
          />
        </UFormField>
        <UFormField
          label="Or type its code"
          name="field"
        >
          <UInput
            v-model="field"
            maxlength="7"
            autocapitalize="off"
            spellcheck="false"
          />
        </UFormField>
      </div>
    </div>
  </fieldset>
</template>
