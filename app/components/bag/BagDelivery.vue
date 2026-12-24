<script setup lang="ts">
const { zone } = useBag()
const chosen = computed(() => zone.value && DELIVERY_ZONES[zone.value])
const cheapest = formatMoney(Math.min(...ZONE_KEYS.map(key => DELIVERY_ZONES[key].price)), STORE.currency)
const id = useId()
</script>

<template>
  <div>
    <div class="flex items-center gap-3">
      <label :for="id">Deliver to</label>
      <select
        :id="id"
        v-model="zone"
        class="min-h-11 min-w-0 flex-1 border-b border-ink bg-transparent text-base font-medium"
      >
        <option
          :value="null"
          disabled
        >
          Choose a place
        </option>
        <option
          v-for="key in ZONE_KEYS"
          :key="key"
          :value="key"
        >
          {{ DELIVERY_ZONES[key].label }}
        </option>
      </select>
    </div>
    <p
      class="mt-2"
      aria-live="polite"
    >
      <template v-if="chosen">
        {{ formatMoney(chosen.price, STORE.currency) }}, {{ chosen.estimate }}.
      </template>
      <template v-else>
        From {{ cheapest }}, depending on where.
      </template>
    </p>
  </div>
</template>
