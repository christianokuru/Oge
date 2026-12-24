<script setup lang="ts">
/** The phone's own picker, which browser autofill can also fill in. */
defineProps<{ countries: readonly string[] }>()
const country = defineModel<string>({ required: true })
const { id, name, ariaAttrs, emitFormBlur, emitFormChange } = useFormField()
</script>

<template>
  <select
    :id="id"
    v-model="country"
    :name="name"
    autocomplete="shipping country"
    v-bind="ariaAttrs"
    class="min-h-12 w-full border border-ink bg-paper px-3"
    @blur="emitFormBlur"
    @change="emitFormChange"
  >
    <option
      value=""
      disabled
    >
      Choose a country
    </option>
    <option
      v-for="code in countries"
      :key="code"
      :value="code"
    >
      {{ countryName(code) }}
    </option>
  </select>
</template>
