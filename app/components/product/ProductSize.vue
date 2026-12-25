<script setup lang="ts">
const { caseSize } = defineProps<{ caseSize: string, field: string }>()

const STRAP = 18
const VIEW = { width: 120, height: 92 }
const CENTRE = { x: VIEW.width / 2, y: VIEW.height / 2 }

const wristCm = ref(17)

/** A wrist is roughly an ellipse 1.4 times as wide as it is deep, seen here from above. */
const wrist = computed(() => wristCm.value * 10 / 2.73)

/** "38mm steel" is round, "28 by 36mm" is width by height. */
const watchCase = computed(() => {
  const [, first, second] = caseSize.match(/^([\d.]+)(?: by ([\d.]+))?/) ?? []
  const width = Number(first)
  return { width, height: Number(second ?? first), round: !second }
})
const share = computed(() => Math.round(watchCase.value.height / wrist.value * 100))
const top = computed(() => CENTRE.y - wrist.value / 2)
const bottom = computed(() => CENTRE.y + wrist.value / 2)
</script>

<template>
  <section
    class="mt-section px-gutter"
    data-aos="fade-up"
  >
    <h2 class="display text-heading">
      On your wrist
    </h2>
    <svg
      :viewBox="`0 0 ${VIEW.width} ${VIEW.height}`"
      role="img"
      :aria-label="`The watch drawn to scale on a ${wristCm} centimetre wrist`"
      class="mt-6 w-full"
      fill="none"
      stroke="currentColor"
      stroke-width="0.4"
    >
      <path
        class="fill-wash"
        stroke="none"
        :d="`M0 ${top - 7}Q60 ${top + 5} 120 ${top - 5}V${bottom + 5}Q60 ${bottom - 5} 0 ${bottom + 7}Z`"
      />
      <path :d="`M0 ${top - 7}Q60 ${top + 5} 120 ${top - 5}M0 ${bottom + 7}Q60 ${bottom - 5} 120 ${bottom + 5}`" />
      <rect
        class="fill-ink"
        stroke="none"
        :x="CENTRE.x - STRAP / 2"
        :y="top"
        :width="STRAP"
        :height="wrist"
      />
      <rect
        :fill="field"
        :x="CENTRE.x - watchCase.width / 2"
        :y="CENTRE.y - watchCase.height / 2"
        :width="watchCase.width"
        :height="watchCase.height"
        :rx="watchCase.round ? watchCase.width / 2 : 2"
      />
      <path :d="`M${CENTRE.x - 7} ${CENTRE.y - 5}L${CENTRE.x} ${CENTRE.y}L${CENTRE.x + 10} ${CENTRE.y - 7}`" />
      <path :d="`M100 ${CENTRE.y - watchCase.height / 2}h4m-2 0v${watchCase.height}m-2 0h4`" />
      <text
        class="fill-ink text-[4.5px]"
        stroke="none"
        x="104.5"
        :y="CENTRE.y + 1.5"
      >{{ watchCase.height }}mm</text>
    </svg>
    <label class="mt-4 block">
      <span class="flex justify-between">Around your wrist <output class="font-medium tabular-nums">{{ wristCm }}cm</output></span>
      <input
        v-model.number="wristCm"
        type="range"
        min="13"
        max="21"
        step="0.5"
        class="mt-2 h-11 w-full accent-ink"
      >
    </label>
    <p>
      Drawn to scale. The case covers about {{ share }}% of a wrist that size.
      <NuxtLink
        to="/help/size"
        class="underline underline-offset-4"
      >How to measure yours</NuxtLink>
    </p>
  </section>
</template>
