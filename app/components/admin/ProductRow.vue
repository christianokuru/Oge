<script setup lang="ts">
import type { AdminProductRow } from '#shared/types/admin'

const { product } = defineProps<{ product: AdminProductRow }>()
defineEmits<{ changed: [] }>()

const title = computed(() => productTitle(product))
</script>

<template>
  <li class="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 border-b border-line py-3">
    <NuxtLink
      :to="`/admin/products/${product.id}`"
      class="contents"
    >
      <span :style="{ backgroundColor: product.field }">
        <ProductImage
          :image="{ ...product.image, alt: '' }"
          sizes="56px"
          class="aspect-4/5 w-full object-contain"
        />
      </span>
      <span class="self-stretch content-center underline-offset-4 hover:underline">
        <span class="block font-medium">{{ title }}</span>
        <span class="block text-mute">{{ formatMoney(product.price, product.currency) }}</span>
        <span
          v-if="!product.visible"
          class="block"
        >Hidden from the shop</span>
        <span
          v-if="product.stock === 0"
          class="block text-alert"
        >Sold out<template v-if="product.waiting">, {{ product.waiting }} waiting</template></span>
      </span>
    </NuxtLink>
    <AdminStockEditor
      :product-id="product.id"
      :title="title"
      :stock="product.stock"
      :waiting="product.visible ? product.waiting : 0"
      @changed="$emit('changed')"
    />
  </li>
</template>
