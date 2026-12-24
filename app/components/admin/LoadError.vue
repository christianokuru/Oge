<script setup lang="ts">
/** `useFetch` wraps the server's answer, which is where the message is. */
defineProps<{ error: Error }>()
defineEmits<{ retry: [] }>()
</script>

<template>
  <div
    role="alert"
    class="border-l-4 border-alert py-1 pl-4"
  >
    <p>{{ errorMessage(error.cause, 'This did not load. Check your connection.') }}</p>
    <UButton
      class="mt-3"
      variant="outline"
      @click="$emit('retry')"
    >
      Try again
    </UButton>
  </div>
</template>
