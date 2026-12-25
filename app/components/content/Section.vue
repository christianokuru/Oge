<script setup lang="ts">
defineProps<{ heading: string }>()
</script>

<template>
  <section
    class="mx-gutter grid gap-5 border-b border-line py-10 last:border-0 md:grid-cols-12 md:gap-8 md:py-16"
    data-aos="fade-up"
  >
    <h2 class="display text-heading md:col-span-5">
      {{ heading }}
    </h2>
    <div class="max-w-2xl space-y-4 text-lg md:col-span-7">
      <slot />
    </div>
  </section>
</template>
