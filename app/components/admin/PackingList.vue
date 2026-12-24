<script setup lang="ts">
import type { AdminOrder } from '#shared/types/admin'

defineProps<{ order: AdminOrder }>()
</script>

<template>
  <section>
    <h2 class="display text-subhead">
      Pack
    </h2>
    <ul class="mt-4 border-t border-ink">
      <li
        v-for="(item, index) in order.items"
        :key="index"
        class="border-b border-line py-4"
      >
        <div class="grid grid-cols-[4.5rem_1fr] items-center gap-4">
          <div :style="{ backgroundColor: item.field }">
            <ProductImage
              :image="{ ...item.image, alt: '' }"
              sizes="72px"
              class="aspect-4/5 w-full object-contain"
            />
          </div>
          <p class="text-lg font-medium">
            <template v-if="item.quantity > 1">
              {{ item.quantity }} ×
            </template>{{ productTitle(item) }}
          </p>
        </div>
        <div
          v-if="item.engraving"
          class="mt-4 bg-ink p-4 text-paper"
        >
          <p>Engrave {{ item.quantity > 1 ? `all ${item.quantity} casebacks` : 'the caseback' }} with</p>
          <p class="mt-1 text-2xl font-medium wrap-anywhere whitespace-pre-wrap">
            {{ item.engraving }}
          </p>
        </div>
      </li>
    </ul>

    <p
      v-if="order.giftBox"
      class="border-b border-line py-4 text-lg font-medium"
    >
      Use the gift box
    </p>
    <div
      v-if="order.giftNote"
      class="mt-4 bg-ink p-4 text-paper"
    >
      <p>Write this on the card</p>
      <p class="mt-1 text-xl font-medium wrap-anywhere whitespace-pre-wrap">
        {{ order.giftNote }}
      </p>
    </div>
  </section>
</template>
