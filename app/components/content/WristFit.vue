<script setup lang="ts">
import type { SizedWatch } from './WatchOnWrist.vue'

const WATCHES: SizedWatch[] = [
  { name: 'Broad Street', width: 28, height: 36, wrist: [13, 17], field: '#E9B7C0', dial: '#5A1620', hands: '#D9B26A', metal: '#C9A25C', strap: '#3B0F16' },
  { name: 'Balogun', width: 36, height: 36, wrist: [14, 17], field: '#F5BD1F', dial: '#23306B', hands: '#FFFFFF', metal: '#C9CBCC', strap: '#1A2450' },
  { name: 'Marina', width: 38, height: 38, wrist: [15, 18.5], field: '#BFD3DC', dial: '#A63D22', hands: '#FFFFFF', metal: '#D5D7D8', strap: '#B07A48' },
  { name: 'Third Mainland', width: 40, height: 40, wrist: [16.5, 21], field: '#C8D06B', dial: '#1F4A33', hands: '#FFFFFF', metal: '#C9CBCC', strap: '#9DA1A3' }
]

const wrist = ref(16.5)

/** Millimetres across. A wrist is roughly an ellipse 1.4 times as wide as it is deep. */
const wristWidth = computed(() => wrist.value * 10 / 2.73)

function fit({ wrist: [smallest, largest] }: SizedWatch) {
  if (wrist.value < smallest) return 'Wears large on you'
  if (wrist.value > largest) return 'Wears small on you'
  return 'Fits you well'
}
</script>

<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-x-10 gap-y-4 px-gutter py-8 md:py-12">
      <label
        for="wrist"
        class="display text-heading"
      >My wrist is</label>
      <output
        for="wrist"
        class="display text-heading tabular-nums"
      >
        {{ wrist }}cm <span class="text-mute">{{ (wrist / 2.54).toFixed(1) }}in</span>
      </output>
      <input
        id="wrist"
        v-model.number="wrist"
        type="range"
        min="13"
        max="21"
        step="0.5"
        :aria-valuetext="`${wrist} centimetres`"
        class="h-11 w-full cursor-pointer accent-ink"
      >
    </div>
    <ul class="grid grid-cols-2 lg:grid-cols-4">
      <li
        v-for="watch in WATCHES"
        :key="watch.name"
        :style="{ backgroundColor: watch.field }"
        data-aos="fade-up"
      >
        <ContentWatchOnWrist
          :watch="watch"
          :wrist-width="wristWidth"
        />
        <div class="px-4 pb-6 md:px-6">
          <h3 class="display text-subhead">
            {{ watch.name }}
          </h3>
          <p>{{ watch.width === watch.height ? `${watch.width}mm` : `${watch.width} by ${watch.height}mm` }}</p>
          <p class="mt-3 font-medium">
            {{ fit(watch) }}
          </p>
          <p>Suits {{ watch.wrist[0] }} to {{ watch.wrist[1] }}cm</p>
        </div>
      </li>
    </ul>
  </div>
</template>
