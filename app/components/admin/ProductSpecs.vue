<script setup lang="ts">
import type { ProductSpec } from '#shared/types/product'

const specs = defineModel<ProductSpec[]>({ required: true })
</script>

<template>
  <fieldset>
    <legend class="display text-subhead">
      Specs
    </legend>
    <ul class="mt-4 border-t border-ink">
      <li
        v-for="(spec, index) in specs"
        :key="index"
        class="grid gap-3 border-b border-line py-4 sm:grid-cols-[1fr_1.6fr_auto] sm:items-end"
      >
        <UFormField
          label="Label"
          :name="`specs.${index}.label`"
        >
          <UInput v-model="spec.label" />
        </UFormField>
        <UFormField
          label="Value"
          :name="`specs.${index}.value`"
        >
          <UInput v-model="spec.value" />
        </UFormField>
        <button
          type="button"
          class="min-h-12 cursor-pointer justify-self-start underline underline-offset-4"
          :aria-label="`Remove ${spec.label || 'this row'}`"
          @click="specs.splice(index, 1)"
        >
          Remove
        </button>
      </li>
    </ul>
    <UButton
      class="mt-4"
      variant="outline"
      :disabled="specs.length >= 20"
      @click="specs.push({ label: '', value: '' })"
    >
      Add a row
    </UButton>
  </fieldset>
</template>
