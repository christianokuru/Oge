<script setup lang="ts">
const { data: watches } = useFetch('/api/products', { query: { kind: 'watch' }, lazy: true })
const SUGGESTED = 4

/** One watch from each family, so the choice is between watches and not colours. */
const suggestions = computed(() => {
  const inStock = watches.value?.filter(item => item.inStock) ?? []
  return inStock.filter((item, index) => inStock.findIndex(other => other.family === item.family) === index).slice(0, SUGGESTED)
})
</script>

<template>
  <div>
    <p class="mt-4 text-xl">
      Nothing in it yet. Start with one of these.
    </p>
    <ul class="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 md:grid-cols-4">
      <li
        v-for="item in suggestions"
        :key="item.id"
      >
        <ProductCard
          :product="item"
          sizes="(min-width: 768px) 25vw, 50vw"
        />
      </li>
      <template v-if="!suggestions.length">
        <li
          v-for="index in SUGGESTED"
          :key="index"
          class="aspect-4/5 bg-wash"
        />
      </template>
    </ul>
  </div>
</template>
