<script setup lang="ts">
defineProps<{ url: string | null }>()
</script>

<template>
  <a
    v-if="url"
    :href="url"
    target="_blank"
    rel="noopener noreferrer"
    class="flex min-h-11 items-center underline underline-offset-4"
  >Track the parcel</a>
  <p
    v-else
    class="text-mute"
  >
    Sent without a tracking link.
  </p>
</template>
