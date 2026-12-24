<script setup lang="ts">
const { storeOpen } = useRuntimeConfig().public
</script>

<template>
  <p
    v-if="!storeOpen"
    class="bg-ink px-gutter py-2 text-center text-sm text-paper"
  >
    Preview. These are sample watches and orders are not open yet.
  </p>
</template>
