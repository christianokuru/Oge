<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { watch } = defineProps<{ watch: ProductSummary }>()

const money = (amount: number) => formatMoney(amount, watch.currency)

const steps = computed(() => [
  {
    title: 'Choose',
    text: `This sum uses the ${watch.name} in ${watch.colour}. Any watch works the same way.`,
    price: watch.price
  },
  {
    title: 'Engrave',
    text: `A name, a date, a joke only they get. Up to ${STORE.engravingMaxLength} characters on the back.`,
    price: STORE.engravingPrice
  },
  {
    title: 'Box it',
    text: 'A gift box with your note inside. The note is free, with or without the box, and you write it at checkout.',
    price: STORE.giftBoxPrice
  },
  {
    title: 'We deliver in Lagos',
    text: `In ${DELIVERY_ZONES.lagos.estimate}. Have their phone number ready, because the courier needs it.`,
    price: DELIVERY_ZONES.lagos.price
  }
])

const total = computed(() => steps.value.reduce((sum, step) => sum + step.price, 0))
</script>

<template>
  <section
    class="px-gutter py-14 md:grid md:grid-cols-12 md:gap-8 md:py-24"
    :style="fieldStyle(watch)"
  >
    <h2
      class="display text-title md:col-span-5"
      data-aos="fade-up"
    >
      How it works, and what it costs
    </h2>
    <div class="mt-10 md:col-span-7 md:mt-0">
      <ol
        class="border-t border-current"
        data-aos="fade-up"
      >
        <li
          v-for="step in steps"
          :key="step.title"
          class="flex justify-between gap-6 border-b border-current/30 py-5"
        >
          <div class="max-w-md">
            <h3 class="display text-subhead">
              {{ step.title }}
            </h3>
            <p class="mt-2">
              {{ step.text }}
            </p>
          </div>
          <p class="display shrink-0 text-subhead">
            {{ money(step.price) }}
          </p>
        </li>
      </ol>
      <p
        class="flex items-end justify-between gap-6 pt-6"
        data-aos="fade-up"
      >
        <span class="pb-1 text-lg">In their hands for</span>
        <strong class="display text-title">{{ money(total) }}</strong>
      </p>
      <p class="mt-4">
        You pay by card, in US dollars. The order email comes to you, not to them.
      </p>
    </div>
  </section>
</template>
