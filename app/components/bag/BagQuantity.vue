<script setup lang="ts">
defineProps<{ quantity: number, most: number, name: string }>()
const emit = defineEmits<{ change: [quantity: number] }>()
</script>

<template>
  <div
    role="group"
    :aria-label="`Quantity of ${name}`"
    class="flex items-center border border-ink tabular-nums"
  >
    <button
      type="button"
      class="size-11 disabled:opacity-30"
      aria-label="One fewer"
      :disabled="quantity <= 1"
      @click="emit('change', quantity - 1)"
    >
      −
    </button>
    <span
      class="w-7 text-center"
      aria-live="polite"
    >{{ quantity }}</span>
    <button
      type="button"
      class="size-11 disabled:opacity-30"
      aria-label="One more"
      :disabled="quantity >= most"
      @click="emit('change', quantity + 1)"
    >
      +
    </button>
  </div>
</template>
