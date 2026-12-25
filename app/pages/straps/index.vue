<script setup lang="ts">
const { data: straps, error } = await useFetch('/api/products', { query: { kind: 'strap' } })
if (error.value) throw createError({ statusCode: 503, statusMessage: 'The straps did not load', fatal: true })

useSeoMeta({
  title: 'Straps',
  description: 'Leather, canvas and steel straps for every Ogè watch. 18mm with quick-release pins, from $30.'
})
</script>

<template>
  <div class="grid gap-x-10 gap-y-10 px-gutter pt-8 lg:grid-cols-[2fr_3fr]">
    <div class="lg:sticky lg:top-25 lg:self-start">
      <h1 class="display pb-[0.24em] text-hero">
        Straps
      </h1>
      <p class="max-w-sm text-lg">
        All 18mm, with quick-release pins, so any of these fits any Ogè watch. Pull the pin, swap the strap, go out.
      </p>
    </div>
    <ul class="grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6">
      <li
        v-for="(strap, index) in straps"
        :key="strap.id"
        data-aos="fade-up"
      >
        <ProductCard
          :product="strap"
          :priority="index === 0"
          sizes="(min-width: 1024px) 30vw, 50vw"
        />
      </li>
    </ul>
  </div>
</template>
