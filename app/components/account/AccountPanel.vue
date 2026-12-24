<script setup lang="ts">
/** A page headline on a watch's colour, with the form beside it. */
defineProps<{ title: string, watch: string, field: string }>()
</script>

<template>
  <div class="grid lg:min-h-[80vh] lg:grid-cols-2">
    <div
      class="relative flex min-h-56 items-end overflow-hidden px-gutter pb-5 lg:min-h-0 lg:pb-10"
      :style="{ backgroundColor: field }"
    >
      <h1 class="display max-w-[6ch] text-title">
        {{ title }}
      </h1>
      <ProductImage
        :image="{ base: `/images/products/${watch}/front`, alt: '' }"
        sizes="(min-width: 1024px) 50vw, 80vw"
        priority
        class="absolute top-1/2 -right-[14%] w-4/5 max-w-88 -translate-y-1/2 rotate-12 lg:-right-[8%] lg:w-[85%] lg:max-w-none"
      />
    </div>
    <div class="px-gutter py-10 lg:self-center lg:py-section">
      <div class="max-w-md">
        <slot />
      </div>
    </div>
  </div>
</template>
