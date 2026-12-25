<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watch } = defineProps<{ watch: ProductSummary }>()

const { lagos, nigeria } = DELIVERY_ZONES
const costs = [
  { label: `${watch.name} in ${watch.colour}`, price: watch.price },
  { label: `Engraving, up to ${STORE.engravingMaxLength} characters`, price: STORE.engravingPrice },
  { label: 'Gift box, with your note inside', price: STORE.giftBoxPrice },
  { label: `Delivery in Lagos, ${lagos.estimate}`, price: lagos.price }
]
const total = costs.reduce((sum, cost) => sum + cost.price, 0)
</script>

<template>
  <section
    class="mt-section"
    :style="fieldStyle(watch)"
  >
    <ScenePhoto
      base="/images/editorial/still-gift"
      :widths="[640, 1280, 1920]"
      :alt="`${watch.name} in ${watch.colour}, ready to give`"
      class="aspect-4/5 w-full object-cover sm:aspect-3/2 lg:aspect-21/9"
      data-aos="fade-up"
    />
    <div class="px-gutter pb-14 md:pb-20">
      <h2
        class="display pt-10 text-hero"
        data-aos="fade-up"
      >
        Send one home
      </h2>
      <div
        class="mt-10 grid gap-10 md:grid-cols-2"
        data-aos="fade-up"
      >
        <div class="max-w-md text-lg">
          <p>
            You are in Houston, or Leeds, or Dublin. They are in Surulere.
            Pay by card from where you are. We engrave the back, write out your note by hand and take it to their door.
          </p>
          <p class="mt-4">
            Outside Lagos, delivery in Nigeria is {{ formatMoney(nigeria.price, STORE.currency) }} and takes {{ nigeria.estimate }}.
          </p>
        </div>
        <div>
          <dl class="border-t border-current">
            <div
              v-for="cost in costs"
              :key="cost.label"
              class="flex justify-between gap-6 border-b border-current/25 py-3"
            >
              <dt>{{ cost.label }}</dt>
              <dd class="tabular-nums">
                {{ formatMoney(cost.price, STORE.currency) }}
              </dd>
            </div>
            <div class="flex items-end justify-between gap-6 pt-4">
              <dt>At their door</dt>
              <dd class="display text-heading">
                {{ formatMoney(total, STORE.currency) }}
              </dd>
            </div>
          </dl>
          <NuxtLink
            to="/gifts"
            class="mt-6 flex min-h-13 items-center justify-center bg-ink px-6 font-medium text-paper"
          >
            Plan a gift
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>
