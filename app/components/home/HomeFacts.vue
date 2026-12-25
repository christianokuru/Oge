<script setup lang="ts">
const zones = Object.values(DELIVERY_ZONES)
</script>

<template>
  <section class="mt-section grid gap-x-10 gap-y-8 px-gutter md:grid-cols-12">
    <h2
      class="display text-title md:col-span-5"
      data-aos="fade-up"
    >
      Before you buy
    </h2>
    <div class="md:col-span-7">
      <table
        class="w-full border-t border-ink text-left"
        data-aos="fade-up"
      >
        <caption class="sr-only">
          Delivery time and cost
        </caption>
        <thead class="sr-only">
          <tr>
            <th scope="col">
              Where
            </th>
            <th scope="col">
              Time and cost
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="zone in zones"
            :key="zone.label"
            class="border-b border-line align-baseline"
          >
            <th
              scope="row"
              class="py-3 pr-4 font-normal"
            >
              {{ zone.label }}
              <span class="block text-mute">{{ zone.estimate }}</span>
            </th>
            <td class="py-3 text-right tabular-nums">
              {{ formatMoney(zone.price, STORE.currency) }}
            </td>
          </tr>
        </tbody>
      </table>
      <div
        class="mt-10 space-y-6"
        data-aos="fade-up"
      >
        <p class="display text-heading leading-none">
          <NuxtLink
            to="/help/delivery"
            class="underline decoration-1 underline-offset-4 hover:decoration-2"
          >{{ STORE.returnDays }} days</NuxtLink> to change your mind, unless we engraved it.
        </p>
        <p class="display text-heading leading-none">
          <NuxtLink
            to="/help/warranty"
            class="underline decoration-1 underline-offset-4 hover:decoration-2"
          >{{ STORE.warrantyYears }} years</NuxtLink> of warranty.
        </p>
        <p class="display text-heading leading-none">
          Card payments go through Stripe. We never see your number.
        </p>
      </div>
    </div>
  </section>
</template>
