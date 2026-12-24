<script setup lang="ts">
defineProps<{ error?: string }>()
const { zone } = useBag()
</script>

<template>
  <fieldset
    role="radiogroup"
    :aria-invalid="!!error"
    aria-describedby="zone-error"
  >
    <legend class="display text-heading">
      Where is it going?
    </legend>
    <div class="mt-5 divide-y divide-ink border border-ink">
      <label
        v-for="key in ZONE_KEYS"
        :key="key"
        class="flex min-h-15 cursor-pointer items-center gap-4 px-4 py-2.5 has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
      >
        <input
          v-model="zone"
          type="radio"
          name="zone"
          :value="key"
          class="size-5 shrink-0 appearance-none rounded-full border-2 border-current checked:border-6 focus-visible:outline-none"
        >
        <span class="flex-1">
          <span class="block font-medium">{{ DELIVERY_ZONES[key].label }}</span>
          <span class="block text-sm">{{ DELIVERY_ZONES[key].estimate }}</span>
        </span>
        <span>{{ formatMoney(DELIVERY_ZONES[key].price, STORE.currency) }}</span>
      </label>
    </div>
    <p
      id="zone-error"
      class="mt-2 text-alert empty:hidden"
    >
      {{ error }}
    </p>
  </fieldset>
</template>
