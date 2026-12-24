<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watches } = defineProps<{ watches: ProductSummary[] }>()
const chosen = defineModel<ProductSummary>({ required: true })
const group = useId()
</script>

<template>
  <fieldset class="flex flex-wrap gap-x-5">
    <legend class="sr-only">
      {{ chosen.name }} colour
    </legend>
    <label
      v-for="watch in watches"
      :key="watch.id"
      class="relative flex min-h-11 cursor-pointer items-center underline-offset-6 hover:underline has-checked:font-medium has-checked:underline has-checked:decoration-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-3"
    >
      <input
        v-model="chosen"
        type="radio"
        :name="group"
        :value="watch"
        class="sr-only"
      >
      {{ watch.colour }}
    </label>
  </fieldset>
</template>
