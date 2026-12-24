<script setup lang="ts">
import type { BagLine, PricedLine } from '#shared/types/order'

const { line, priced, missing } = defineProps<{
  line: BagLine
  /** Absent until a quote has answered for this line. */
  priced?: PricedLine
  missing: boolean
  pending: boolean
}>()
const emit = defineEmits<{ quantity: [value: number], remove: [name: string], plain: [] }>()

const title = computed(() => priced ? productTitle(priced) : 'That item')
/** Judged against the bag, not the quote, so the warning goes as soon as the quantity is right. */
const isShort = computed(() => priced && priced.available < line.quantity)
const most = computed(() => priced?.available ?? STORE.maxPerLine)
</script>

<template>
  <li class="-ml-gutter grid grid-cols-[38vw_1fr] sm:grid-cols-[13rem_1fr] lg:ml-0">
    <div
      class="min-h-[47.5vw] bg-wash sm:min-h-65"
      :style="{ backgroundColor: priced?.field }"
    >
      <ProductImage
        v-if="priced"
        :image="{ ...priced.image, alt: '' }"
        sizes="(min-width: 640px) 13rem, 38vw"
        class="aspect-4/5 w-full object-contain"
        :class="{ 'opacity-40': !priced.available }"
      />
    </div>
    <div class="flex min-w-0 flex-col border-b border-line py-4 pl-4 sm:pl-6">
      <p v-if="missing">
        We no longer sell this one.
      </p>
      <template v-else-if="priced">
        <div class="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 class="display text-subhead">
            <NuxtLink :to="productPath(priced)">
              {{ priced.name }} <span
                v-if="priced.kind === 'watch'"
                class="text-mute"
              >{{ priced.colour }}</span>
            </NuxtLink>
          </h2>
          <p
            class="transition-opacity"
            :class="{ 'opacity-40': pending }"
          >
            {{ formatMoney(priced.lineTotal, STORE.currency) }}
          </p>
        </div>
        <p
          v-if="line.engraving && !priced.engravingUnavailable"
          class="mt-1 wrap-break-word text-mute"
        >
          Engraved “{{ line.engraving }}”, {{ formatMoney(priced.engravingPrice, STORE.currency) }}
        </p>
        <div
          v-if="priced.engravingUnavailable"
          role="alert"
          class="mt-2 text-alert"
        >
          We cannot engrave this one with “{{ line.engraving }}”.
          <button
            type="button"
            class="min-h-11 font-medium underline underline-offset-4"
            @click="emit('plain')"
          >
            Take it without engraving
          </button>
        </div>
        <div
          v-if="isShort"
          role="alert"
          class="mt-2 text-alert"
        >
          <template v-if="priced.available">
            Only {{ priced.available }} left.
            <button
              type="button"
              class="min-h-11 font-medium underline underline-offset-4"
              @click="emit('quantity', priced.available)"
            >
              Take {{ priced.available }}
            </button>
          </template>
          <template v-else>
            Sold out since you added it.
          </template>
        </div>
      </template>

      <div class="mt-auto flex flex-wrap items-center justify-between gap-x-2 pt-3">
        <BagQuantity
          v-if="!missing && most"
          :quantity="line.quantity"
          :most="most"
          :name="title"
          @change="emit('quantity', $event)"
        />
        <button
          type="button"
          class="min-h-11 underline underline-offset-4"
          @click="emit('remove', title)"
        >
          Remove<span class="sr-only"> {{ title }}</span>
        </button>
      </div>
    </div>
  </li>
</template>
