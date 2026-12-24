<script setup lang="ts">
const { data: watches } = await useFetch('/api/products', { query: { kind: 'watch' } })
</script>

<template>
  <div class="grid grid-cols-2 gap-6 p-gutter">
    <ProductCard
      v-for="watch in watches"
      :key="watch.id"
      :product="watch"
      sizes="50vw"
    />
  </div>
</template>
