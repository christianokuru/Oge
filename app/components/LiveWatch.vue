<script setup lang="ts">
import type { ProductImage } from '#shared/types/product'

const { image } = defineProps<{ image: ProductImage, sizes?: string }>()

/** Seconds each hand takes to go round once. */
const HANDS = { hour: 43_200, minute: 3_600, second: 60 }
/** 10:08:36, the time in our photos. Seen only if scripts are off. */
const PHOTO_TIME = 36_516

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
function localSeconds() {
  const now = new Date()
  return Math.floor(now.getTime() / 1000) - now.getTimezoneOffset() * 60
}

// The app can take many seconds to load on slow data, and a wrong time looks broken. This runs
// with the page itself and keeps time until the app takes over.
if (import.meta.server) {
  useHead({
    script: [{
      tagPosition: 'bodyClose',
      innerHTML: `(()=>{const h=document.querySelectorAll('.hand'),t=()=>{const d=new Date,s=d.getHours()*3600+d.getMinutes()*60+d.getSeconds();[${Object.values(HANDS)}].forEach((l,i)=>{if(h[i])h[i].style.rotate=s%l/l*360+'deg'})};t();window.earlyClock=setInterval(t,1000)})()`
    }]
  })
}

let timer: ReturnType<typeof setTimeout>
function tick() {
  time.value = localSeconds()
  timer = setTimeout(tick, 1000 - Date.now() % 1000)
}

onMounted(() => {
  clearInterval((window as { earlyClock?: number }).earlyClock)
  setAt.value = localSeconds()
  tick()
  // The first position is set at once. Only the steps after it move.
  requestAnimationFrame(() => ticking.value = true)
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
    <!-- The early clock has already moved the hands when Vue arrives, so their angles differ on purpose. -->
    <div class="hands">
      <img
        v-for="(lap, hand) in HANDS"
        :key="hand"
        :src="photoUrl(`${folder}${hand}`, 640)"
        alt=""
        width="640"
        height="640"
        class="hand"
        data-allow-mismatch="style"
        :class="{ ticks: ticking }"
        :style="{ rotate: angle(lap) }"
      >
    </div>
    <!-- The window reflected in the glass stays put while the hands pass beneath it. -->
    <img
      :src="photoUrl(`${folder}glass`, 640)"
      alt=""
      width="640"
      height="800"
      class="pointer-events-none absolute inset-0 size-full"
    >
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
}

/* A quartz movement steps, and its hands shiver as they land. */
.ticks {
  transition: rotate 160ms cubic-bezier(0.3, 2.2, 0.6, 1);
}
</style>
