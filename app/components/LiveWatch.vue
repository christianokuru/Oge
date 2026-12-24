<script setup lang="ts">
import type { ProductImage } from '#shared/types/product'

const { image } = defineProps<{ image: ProductImage, sizes?: string }>()

/** Seconds each hand takes to go round once. */
const HANDS = { hour: 43_200, minute: 3_600, second: 60 }
/** 10:08:36, the time in our photos. Shown until the visitor's own clock is known. */
const PHOTO_TIME = 36_516
const SETTING_MS = 1_400

const time = ref(PHOTO_TIME)
/** Hands count their laps from here, so passing 12 never spins them backwards. */
const setAt = ref(PHOTO_TIME)
const ticking = ref(false)

const folder = computed(() => image.base.replace(/front$/, ''))
/** Only the Marina has been rendered in layers. Uploaded photos have nothing to turn. */
const hasLayers = computed(() => folder.value.startsWith('/images/products/marina-'))

function angle(lap: number) {
  const start = Math.floor(setAt.value / lap) * lap
  return `${(time.value - start) / lap * 360}deg`
}

/** The visitor's device knows its own time zone. */
function localSeconds(ms: number) {
  return Math.floor(ms / 1000) - new Date(ms).getTimezoneOffset() * 60
}

let timer: ReturnType<typeof setTimeout>
function tick() {
  ticking.value = true
  time.value = localSeconds(Date.now())
  timer = setTimeout(tick, 1000 - Date.now() % 1000)
}

onMounted(() => {
  time.value = setAt.value = localSeconds(Date.now() + SETTING_MS)
  timer = setTimeout(tick, SETTING_MS)
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div
    v-if="hasLayers"
    class="aspect-4/5"
  >
    <ProductImage
      :image="{ base: `${folder}face`, alt: image.alt }"
      :sizes="sizes"
      priority
      class="size-full"
    />
    <div class="hands">
      <img
        v-for="(lap, hand) in HANDS"
        :key="hand"
        :src="`${folder}${hand}-640.webp`"
        alt=""
        width="640"
        height="640"
        class="hand"
        :class="{ ticks: ticking }"
        :style="{ rotate: angle(lap) }"
      >
    </div>
  </div>
  <ProductImage
    v-else
    :image="image"
    :sizes="sizes"
    priority
  />
</template>

<style scoped>
/* The dial fills this much of the photo's width, and its centre is the centre of the photo. */
.hands {
  position: absolute;
  inset: 50% auto auto 50%;
  width: 54.07%;
  aspect-ratio: 1;
  translate: -50% -50%;
  filter: drop-shadow(1px 2px 1.5px rgb(0 0 0 / 0.35));
}

.hand {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transition: rotate 1.4s cubic-bezier(0.4, 0, 0.2, 1);
}

/* A quartz movement steps, and its hands shiver as they land. */
.ticks {
  transition: rotate 160ms cubic-bezier(0.3, 2.2, 0.6, 1);
}

@media (prefers-reduced-motion: reduce) {
  .hand:last-child { display: none; }
}
</style>
