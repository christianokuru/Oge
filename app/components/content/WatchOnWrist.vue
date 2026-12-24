<script lang="ts">
export interface SizedWatch {
  name: string
  /** Case, in millimetres. */
  width: number
  height: number
  /** Wrists it suits, in centimetres around. */
  wrist: [number, number]
  field: string
  dial: string
  hands: string
  metal: string
  strap: string
}
</script>

<script setup lang="ts">
/** Every number in this drawing is a millimetre, so the four drawings share one scale. */
const { watch, wristWidth } = defineProps<{ watch: SizedWatch, wristWidth: number }>()

const FRAME = { width: 64, height: 88 }
const STRAP_WIDTH = 18
const BEZEL = 2

const isRound = computed(() => watch.width === watch.height)
const corner = computed(() => isRound.value ? watch.width / 2 : 2.5)
</script>

<template>
  <svg
    :viewBox="`${-FRAME.width / 2} ${-FRAME.height / 2} ${FRAME.width} ${FRAME.height}`"
    class="block w-full"
    aria-hidden="true"
  >
    <rect
      :x="-FRAME.width / 2"
      :y="-wristWidth / 2"
      :width="FRAME.width"
      :height="wristWidth"
      fill="#7A4A2F"
    />
    <rect
      :x="-STRAP_WIDTH / 2"
      :y="-wristWidth / 2 - 1"
      :width="STRAP_WIDTH"
      :height="wristWidth + 2"
      :fill="watch.strap"
    />
    <rect
      :x="watch.width / 2 - 1"
      y="-2"
      width="3"
      height="4"
      :fill="watch.metal"
    />
    <rect
      :x="-watch.width / 2"
      :y="-watch.height / 2"
      :width="watch.width"
      :height="watch.height"
      :rx="corner"
      :fill="watch.metal"
    />
    <rect
      :x="-watch.width / 2 + BEZEL"
      :y="-watch.height / 2 + BEZEL"
      :width="watch.width - BEZEL * 2"
      :height="watch.height - BEZEL * 2"
      :rx="isRound ? corner - BEZEL : 1"
      :fill="watch.dial"
    />
    <path
      d="M-7 -4 L0 0 L10 -6"
      fill="none"
      :stroke="watch.hands"
      stroke-width="1"
    />
  </svg>
</template>
