<script setup lang="ts">
import type { OrderView } from '#shared/types/order'

const { order } = defineProps<{ order: OrderView }>()
const placedOn = computed(() => formatDate(order.placedAt))
</script>

<template>
  <section aria-labelledby="receipt">
    <h2
      id="receipt"
      class="display text-heading"
    >
      Order {{ order.number }}
    </h2>
    <p class="mt-2 text-mute">
      {{ placedOn }}
    </p>
    <ul class="mt-6 divide-y divide-line border-y border-ink">
      <li
        v-for="(item, index) in order.items"
        :key="index"
        class="flex gap-4 py-4"
      >
        <div
          class="w-20 shrink-0 self-start"
          :style="{ backgroundColor: item.field }"
        >
          <ProductImage
            :image="item.image"
            sizes="80px"
            class="w-full"
          />
        </div>
        <div class="flex-1">
          <h3 class="display text-subhead">
            {{ item.name }} <span
              v-if="item.kind === 'watch'"
              class="text-mute"
            >{{ item.colour }}</span>
          </h3>
          <p
            v-if="item.quantity > 1"
            class="mt-1 text-mute"
          >
            {{ item.quantity }} at {{ formatMoney(item.unitPrice, order.currency) }}
          </p>
          <p
            v-if="item.engraving"
            class="mt-1"
          >
            Engraved “{{ item.engraving }}”, {{ formatMoney(item.engravingPrice, order.currency) }}{{ item.quantity > 1 ? ' each' : '' }}
          </p>
        </div>
        <p>
          {{ formatMoney((item.unitPrice + item.engravingPrice) * item.quantity, order.currency) }}
        </p>
      </li>
    </ul>
    <dl class="mt-4 grid grid-cols-[1fr_auto] gap-y-1.5 *:even:text-right *:even:tabular-nums">
      <template v-if="order.giftBox">
        <dt>Gift box</dt>
        <dd>{{ formatMoney(order.giftBox, order.currency) }}</dd>
      </template>
      <dt>Delivery</dt>
      <dd>{{ formatMoney(order.delivery, order.currency) }}</dd>
      <dt class="self-end">
        Total
      </dt>
      <dd class="display text-heading">
        {{ formatMoney(order.total, order.currency) }}
      </dd>
    </dl>
  </section>
</template>
