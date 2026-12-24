<script setup lang="ts">
import type { Quote } from '#shared/types/order'

defineProps<{ quote: Quote | null }>()
const { count, zone } = useBag()
const open = ref(false)
</script>

<template>
  <aside
    aria-label="Order summary"
    class="border-b border-ink lg:sticky lg:top-0 lg:flex lg:h-[calc(100dvh-3.75rem)] lg:flex-col lg:border-b-0 lg:border-l"
  >
    <button
      type="button"
      class="flex min-h-16 w-full items-center gap-4 pr-gutter text-left lg:hidden"
      :aria-expanded="open"
      aria-controls="summary"
      @click="open = !open"
    >
      <span
        class="h-16 w-13 shrink-0 bg-wash"
        :style="{ backgroundColor: quote?.lines[0]?.field }"
      >
        <ProductImage
          v-if="quote?.lines[0]"
          :image="{ ...quote.lines[0].image, alt: '' }"
          sizes="52px"
          class="size-full object-contain"
        />
      </span>
      <span class="flex-1">{{ count === 1 ? '1 item' : `${count} items` }}<span class="ml-3 underline underline-offset-4">{{ open ? 'Hide' : 'Show' }}</span></span>
      <span
        v-if="quote"
        class="font-medium tabular-nums"
      >{{ formatMoney(quote.total, quote.currency) }}</span>
    </button>

    <div class="hidden min-h-48 flex-1 overflow-hidden bg-wash lg:flex">
      <div
        v-for="line in quote?.lines"
        :key="line.slug + line.engraving"
        class="relative min-w-0 flex-1"
        :style="{ backgroundColor: line.field }"
      >
        <ProductImage
          :image="line.image"
          sizes="(min-width: 1024px) 40vw, 1px"
          class="absolute inset-0 size-full scale-110 object-cover"
        />
      </div>
    </div>

    <div
      v-if="quote"
      id="summary"
      class="px-gutter py-6 lg:block lg:overflow-y-auto lg:px-10 lg:py-8"
      :class="{ hidden: !open }"
    >
      <ul class="mb-5 grid gap-4">
        <li
          v-for="line in quote.lines"
          :key="line.slug + line.engraving"
          class="flex gap-4"
        >
          <div
            class="w-16 shrink-0 self-start lg:hidden"
            :style="{ backgroundColor: line.field }"
          >
            <ProductImage
              :image="line.image"
              sizes="64px"
              class="w-full"
            />
          </div>
          <div class="flex-1">
            <p class="display text-subhead">
              {{ line.name }} <span
                v-if="line.kind === 'watch'"
                class="text-mute"
              >{{ line.colour }}</span>
            </p>
            <p
              v-if="line.quantity > 1"
              class="mt-1 text-mute"
            >
              {{ line.quantity }} at {{ formatMoney(line.unitPrice, quote.currency) }}
            </p>
            <p
              v-if="line.engraving && !line.engravingUnavailable"
              class="mt-1 text-mute"
            >
              Engraved “{{ line.engraving }}”, {{ formatMoney(line.engravingPrice, quote.currency) }}{{ line.quantity > 1 ? ' each' : '' }}
            </p>
            <p
              v-if="line.available < line.quantity"
              class="mt-1 text-alert"
            >
              {{ line.available ? `Only ${line.available} left` : 'Sold out' }}
            </p>
          </div>
          <p class="tabular-nums">
            {{ formatMoney(line.lineTotal, quote.currency) }}
          </p>
        </li>
      </ul>
      <CheckoutTotals
        :totals="quote"
        :zone="zone"
      />
    </div>
  </aside>
</template>
