<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

defineProps<{
  place: string
  photo: string
  alt: string
  caption: string
  author: string
  /** Page on Wikimedia Commons. The licence, CC BY-SA 4.0, requires the credit and both links. */
  source: string
  watch?: ProductSummary
  /** Puts the photo on the right on wide screens. */
  flip?: boolean
}>()
</script>

<template>
  <section class="relative pb-section lg:grid lg:grid-cols-12 lg:items-end">
    <figure
      class="lg:col-span-8 lg:row-start-1"
      :class="flip && 'lg:col-start-5'"
    >
      <ScenePhoto
        :base="`/images/lagos/${photo}`"
        :alt="alt"
        sizes="(min-width: 1024px) 66vw, 100vw"
        class="aspect-4/5 w-full bg-wash object-cover md:aspect-3/2 lg:aspect-5/4"
        data-aos="fade-up"
      />
      <figcaption class="max-w-[54vw] pl-gutter pt-2 text-sm text-mute lg:max-w-none">
        {{ caption }} Photo by
        <a
          :href="source"
          class="underline underline-offset-4"
        >{{ author }}</a>,
        <a
          href="https://creativecommons.org/licenses/by-sa/4.0/"
          rel="license"
          class="underline underline-offset-4"
        >CC BY-SA 4.0</a>.
      </figcaption>
    </figure>
    <div
      class="relative px-gutter lg:col-span-4 lg:row-start-1 lg:pb-8"
      :class="!flip && 'lg:pl-8'"
    >
      <NuxtLink
        v-if="watch"
        :to="productPath(watch)"
        tabindex="-1"
        aria-hidden="true"
        class="absolute -top-[62vw] right-2 block w-[52vw] md:-top-[50vw] md:w-[38vw] lg:static lg:w-[26vw]"
        :class="flip ? 'lg:ml-[14vw]' : 'lg:-ml-[13vw]'"
      >
        <ProductImage
          :image="watch.image"
          sizes="(min-width: 1024px) 26vw, 52vw"
          data-aos="fade-up"
        />
      </NuxtLink>
      <h2
        class="display mt-8 text-title lg:mt-2"
        data-aos="fade-up"
      >
        {{ place }}
      </h2>
      <div
        class="mt-6 max-w-md text-lg"
        data-aos="fade-up"
      >
        <slot />
        <NuxtLink
          v-if="watch"
          :to="productPath(watch)"
          class="mt-2 inline-flex min-h-11 items-center underline underline-offset-4"
        >
          See the {{ watch.name }}
        </NuxtLink>
      </div>
    </div>
  </section>
</template>
