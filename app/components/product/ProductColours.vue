<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

const { product } = defineProps<{ product: ProductDetail }>()
const emit = defineEmits<{ prefetch: [slug: string] }>()

/** Alphabetical, so the row keeps its order while the current colour changes. */
const options = computed(() => [product, ...product.siblings].sort((a, b) => a.colour.localeCompare(b.colour)))
</script>

<template>
  <nav :aria-label="product.kind === 'watch' ? 'Colour' : 'Strap'">
    <ul class="grid grid-cols-4 gap-3">
      <li
        v-for="option in options"
        :key="option.slug"
      >
        <NuxtLink
          :to="productPath(option)"
          class="block text-sm"
          :aria-current="option.slug === product.slug ? 'page' : undefined"
          @pointerenter="emit('prefetch', option.slug)"
          @focus="emit('prefetch', option.slug)"
        >
          <span
            class="block"
            :class="{ 'outline-2 outline-offset-2 outline-ink': option.slug === product.slug }"
            :style="{ backgroundColor: option.field }"
          >
            <ProductImage
              :image="{ ...option.image, alt: '' }"
              sizes="6rem"
              class="aspect-square w-full object-contain"
              :class="{ 'opacity-50': !option.inStock }"
            />
          </span>
          <span
            class="mt-2 block"
            :class="option.slug === product.slug ? 'font-medium' : 'text-mute'"
          >{{ option.colour }}<span
            v-if="!option.inStock"
            class="block"
          >Sold out</span></span>
        </NuxtLink>
      </li>
    </ul>
  </nav>
</template>
