<script setup lang="ts">
const { field = '#FFFFFF' } = defineProps<{
  title: string
  lead?: string
  field?: string
  /** Shown above everything else until the text has been reviewed. */
  notice?: string
}>()
</script>

<template>
  <article>
    <header
      class="border-b border-ink px-gutter pb-8 md:pb-12"
      :style="{ backgroundColor: field }"
    >
      <p
        v-if="notice"
        class="border-b border-ink py-4 font-medium"
      >
        {{ notice }}
      </p>
      <h1 class="display pt-14 text-title md:pt-24">
        {{ title }}
      </h1>
      <p
        v-if="lead"
        class="mt-6 max-w-xl text-lg md:ml-[41.666%] md:text-xl"
      >
        {{ lead }}
      </p>
    </header>
    <slot />
  </article>
</template>
