<script setup lang="ts">
/** The brand's signature: a dial's minute track, used only to show position in a sequence. */
const { steps, current } = defineProps<{ steps: number, current: number, label: string }>()

const TICKS_PER_STEP = 5
const ticks = computed(() => Array.from({ length: steps * TICKS_PER_STEP }, (_, index) => ({
  major: index % TICKS_PER_STEP === 0,
  passed: index < current * TICKS_PER_STEP
})))
</script>

<template>
  <div
    role="img"
    :aria-label="`${label} ${current} of ${steps}`"
    class="flex h-3 items-start justify-between"
  >
    <span
      v-for="(tick, index) in ticks"
      :key="index"
      class="w-px bg-current transition-opacity"
      :class="[tick.major ? 'h-3' : 'h-1.5', tick.passed ? 'opacity-100' : 'opacity-30']"
    />
  </div>
</template>
