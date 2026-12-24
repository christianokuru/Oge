<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

defineProps<{ product: ProductSummary, sizes?: string, priority?: boolean }>()
</script>

<template>
  <NuxtLink
    :to="`/${product.kind === 'watch' ? 'watches' : 'straps'}/${product.slug}`"
    class="group @container flex h-full flex-col"
  >
    <div
      class="relative aspect-4/5 grow overflow-hidden"
      :style="{ backgroundColor: product.field }"
    >
      <ProductImage
        :image="product.image"
        :sizes="sizes"
        :priority="priority"
        class="absolute inset-0 size-full object-contain transition-transform duration-500 ease-out group-hover:scale-105"
      />
    </div>
    <div class="justify-between gap-6 pt-3 @xs:flex">
      <div>
        <h3 class="display text-subhead">
          {{ product.name }}
          <span
            v-if="product.kind === 'watch'"
            class="block text-mute @xs:inline"
          >{{ product.colour }}</span>
        </h3>
        <p class="mt-1 hidden text-mute @xs:block">
          {{ product.tagline }}
        </p>
      </div>
      <p class="mt-1 shrink-0 tabular-nums @xs:text-right">
        {{ formatMoney(product.price, product.currency) }}
        <span
          v-if="!product.inStock"
          class="text-mute @xs:block"
        >Sold out</span>
      </p>
    </div>
  </NuxtLink>
</template>
