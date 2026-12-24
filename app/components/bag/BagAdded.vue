<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

const { product } = defineProps<{ product: ProductDetail, engraving: string, total: string }>()
const open = defineModel<boolean>('open', { required: true })
const { count } = useBag()

/** The first strap in stock that is not the one already on the watch. */
const strap = computed(() => {
  const fitted = product.specs.find(spec => spec.label === 'Strap')?.value
  return product.straps.find(item => item.inStock && !item.name.startsWith(fitted ?? ' '))
})
</script>

<template>
  <USlideover
    v-model:open="open"
    title="In your bag"
    description="What you added, and what to do next"
    :ui="{
      content: 'top-auto max-h-[92dvh] max-w-none divide-y-0 shadow-none ring-0 sm:top-0 sm:max-h-none sm:max-w-md sm:shadow-none sm:ring-0',
      description: 'sr-only',
      title: 'display text-subhead',
      footer: 'flex-col items-stretch gap-2 pb-[max(1rem,env(safe-area-inset-bottom))]'
    }"
  >
    <template #body>
      <div class="flex items-end gap-4">
        <div
          class="w-2/5 shrink-0"
          :style="{ backgroundColor: product.field }"
        >
          <ProductImage
            :image="product.image"
            sizes="12rem"
            class="aspect-4/5 w-full object-contain"
          />
        </div>
        <div class="min-w-0">
          <p class="display text-subhead">
            {{ product.name }}
          </p>
          <p v-if="product.kind === 'watch'">
            {{ product.colour }}
          </p>
          <p
            v-if="engraving"
            class="mt-2 wrap-break-word"
          >
            Engraved “{{ engraving }}”
          </p>
          <p class="mt-2 tabular-nums">
            {{ total }}
          </p>
        </div>
      </div>

      <div
        v-if="strap"
        class="mt-6 flex items-center gap-3 border-t border-line pt-4"
      >
        <ProductImage
          :image="{ ...strap.image, alt: '' }"
          sizes="5rem"
          class="aspect-square w-18 shrink-0 bg-wash object-contain"
        />
        <p class="flex-1 leading-snug">
          {{ strap.name }}
          <span class="block tabular-nums">{{ formatMoney(strap.price, strap.currency) }}</span>
        </p>
        <BagAddStrap :strap="strap" />
      </div>
    </template>
    <template #footer>
      <UButton
        to="/checkout"
        block
      >
        Check out
      </UButton>
      <div class="flex gap-2">
        <UButton
          to="/bag"
          variant="outline"
          class="flex-1"
        >
          See bag ({{ count }})
        </UButton>
        <UButton
          variant="outline"
          class="flex-1"
          @click="open = false"
        >
          Keep looking
        </UButton>
      </div>
    </template>
  </USlideover>
</template>
