<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

const { product } = defineProps<{ product: ProductDetail, engraving: string }>()

const scroller = useTemplateRef('scroller')
const current = ref(1)

function updatePosition() {
  const { scrollLeft, clientWidth } = scroller.value!
  current.value = Math.round(scrollLeft / clientWidth) + 1
}

function step(by: number) {
  scroller.value!.scrollBy({ left: by * scroller.value!.clientWidth })
}

/** The other photos wait for the first one, or for a sign that someone wants them. */
const loadAll = ref(false)
function loadOthers() {
  loadAll.value = true
}
onMounted(() => {
  if (document.readyState === 'complete') loadOthers()
  else window.addEventListener('load', loadOthers, { once: true })
})
onUnmounted(() => window.removeEventListener('load', loadOthers))

const shot = (base: string) => base.slice(base.lastIndexOf('/') + 1)
</script>

<template>
  <section
    :aria-label="`Photos of ${product.name}`"
    class="flex h-full flex-col"
    @pointerdown="loadOthers"
    @focusin="loadOthers"
  >
    <ul
      ref="scroller"
      tabindex="0"
      aria-label="Photos, scroll sideways"
      class="flex min-h-0 flex-1 snap-x snap-mandatory scroll-smooth overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] focus-visible:-outline-offset-4"
      :style="{ color: `var(--color-${product.fieldText})` }"
      @scroll.passive="updatePosition"
    >
      <li
        v-for="(image, index) in product.images"
        :key="image.base"
        class="relative flex h-full w-full shrink-0 snap-center snap-always items-center justify-center"
      >
        <!-- Words set behind the first photo. -->
        <slot v-if="index === 0" />
        <ProductEngravingPreview
          v-if="engraving && shot(image.base) === 'back'"
          :front="product.image"
          :text="engraving"
          sizes="(min-width: 1024px) 60vw, 100vw"
          class="aspect-4/5 h-full"
        />
        <ProductImage
          v-else-if="index === 0 || loadAll"
          :image="image"
          :priority="index === 0"
          :sizes="`(min-width: 1024px) 60vw, ${index === 0 ? 75 : 130}vw`"
          :class="{
            'watch-front': index === 0 && product.kind === 'watch',
            'left-[14%]': index === 0 && product.kind === 'strap',
            'size-full object-cover': shot(image.base) === 'detail',
            'relative size-full object-contain': index > 0 && shot(image.base) !== 'detail' || product.kind === 'strap'
          }"
        />
      </li>
    </ul>
    <div
      v-if="product.images.length > 1"
      class="flex items-center gap-4 px-gutter"
    >
      <MinuteTrack
        class="flex-1"
        label="Photo"
        :steps="product.images.length"
        :current="current"
      />
      <button
        type="button"
        class="min-h-11 disabled:opacity-40"
        :disabled="current === 1"
        @click="step(-1)"
      >
        Back
      </button>
      <button
        type="button"
        class="min-h-11 disabled:opacity-40"
        :disabled="current === product.images.length"
        @click="step(1)"
      >
        Next
      </button>
    </div>
  </section>
</template>

<style scoped>
/* Leaning, so the case sits between the two words and both ends of the strap run off the field. */
.watch-front {
  position: absolute;
  height: 120%;
  width: auto;
  max-width: none;
  rotate: 28deg;
  translate: 12% -2.5%;
}
</style>
