<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

const { product } = defineProps<{ product: ProductDetail, total: string }>()
const engraving = defineModel<string>('engraving', { required: true })
const emit = defineEmits<{ submit: [], prefetch: [slug: string] }>()

const button = useTemplateRef('button')
defineExpose({ button })
</script>

<template>
  <section
    aria-label="Buy"
    class="bg-paper px-gutter pt-5 lg:p-7"
  >
    <div class="flex items-baseline justify-between gap-4">
      <p class="display text-subhead">
        {{ product.tagline }}
      </p>
      <p class="text-xl font-medium tabular-nums">
        {{ formatMoney(product.price, product.currency) }}
      </p>
    </div>

    <ProductColours
      :product="product"
      class="mt-5"
      @prefetch="emit('prefetch', $event)"
    />

    <!-- The sticky bar submits this form by id, so both buttons share the same checks. -->
    <form
      v-if="product.inStock"
      id="buy"
      class="mt-5"
      @submit.prevent="emit('submit')"
    >
      <ProductEngraving
        v-if="product.engravable"
        v-model="engraving"
        :front="product.image"
        :field="product.field"
        class="mb-5"
      />
      <p
        v-if="product.stockLeft"
        class="mb-3"
      >
        {{ product.stockLeft }} left.
      </p>
      <div ref="button">
        <UButton
          type="submit"
          block
          class="justify-between"
        >
          <span>Add to bag</span>
          <span class="tabular-nums">{{ total }}</span>
        </UButton>
      </div>
    </form>
    <ProductRestock
      v-else
      :key="product.slug"
      :product="product"
      class="mt-5"
    />

    <ProductPromises
      :engravable="product.engravable"
      :engraved="Boolean(engraving)"
      class="mt-6"
    />
  </section>
</template>
