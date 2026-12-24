<script setup lang="ts">
import type { OrderItemView } from '#shared/types/order'

/** The bought watch on its own colour, lying across the headline. */
const { item } = defineProps<{ title: string, item: OrderItemView, large?: boolean }>()
</script>

<template>
  <div
    class="relative flex min-h-[62svh] flex-col justify-end overflow-hidden px-gutter pt-40 pb-6 lg:min-h-[78vh] lg:pb-10"
    :style="fieldStyle({ field: item.field, fieldText: fieldTextFor(item.field) })"
  >
    <h1
      class="display"
      :class="large ? 'pb-[0.12em] text-hero md:max-w-[5ch]' : 'max-w-[9ch] text-title'"
      role="status"
    >
      {{ title }}
    </h1>
    <ProductImage
      :image="item.image"
      sizes="(min-width: 1024px) 45vw, 75vw"
      priority
      class="absolute top-0 -right-[16%] w-[88%] rotate-12 md:top-1/2 md:right-[8%] md:w-[44%] md:-translate-y-1/2"
    />
  </div>
</template>
