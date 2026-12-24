<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watches } = defineProps<{ watches: ProductSummary[] }>()
const watch = ref(watches[0]!)

/** Phones ask for a little less than their screens could show. It looks the same and halves the wait. */
const sizes = '(min-width: 768px) 50rem, 75vw'
</script>

<template>
  <section
    class="relative isolate flex h-[calc(100svh-6rem)] min-h-125 flex-col overflow-hidden transition-colors duration-300"
    :style="fieldStyle(watch)"
  >
    <div class="relative min-h-0 flex-1">
      <h1 class="display cover-title absolute inset-0 -z-10 flex flex-col justify-between px-gutter landscape:flex-row">
        <span class="cover-left">Lagos</span> <span class="cover-right">time</span>
      </h1>
      <ProductImage
        :image="watch.image"
        :sizes="sizes"
        priority
        class="cover-watch absolute top-1/2 left-[64%] h-[106%] max-h-[140vw] w-auto max-w-none -translate-1/2 landscape:left-[52%] landscape:h-[118%]"
      />
    </div>
    <div class="grid px-gutter pb-gutter md:grid-cols-[1fr_auto] md:items-end">
      <HomeColourPicker
        v-model="watch"
        :watches="watches"
      />
      <HomeWatchLink
        :watch="watch"
        class="mt-1"
      />
    </div>
  </section>
</template>

<style scoped>
.cover-title {
  font-size: min(35vw, 26svh);
  line-height: 1;
  letter-spacing: -0.045em;
}

@media (orientation: landscape) {
  .cover-title { font-size: min(29vw, 72svh); }
}

.cover-watch,
.cover-left,
.cover-right {
  animation: arrive 900ms cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
}

.cover-watch { --from: 0, 5%; }
.cover-left { --from: 9%, 0; }
.cover-right { --from: -9%, 0; }

/* Movement only: fading in would hold back the largest paint. */
@keyframes arrive {
  from { transform: translate(var(--from)); }
}
</style>
