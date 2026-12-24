<template>
  <table class="w-full border-t border-current text-left tabular-nums">
    <caption class="sr-only">
      Delivery prices and times
    </caption>
    <thead class="sr-only">
      <tr>
        <th scope="col">
          Where
        </th>
        <th scope="col">
          Price
        </th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="zone in DELIVERY_ZONES"
        :key="zone.label"
        class="border-b border-current/25 align-baseline"
      >
        <th
          scope="row"
          class="py-4 pr-4 font-normal"
        >
          <span class="display block text-subhead">{{ zone.label }}</span>
          <span class="mt-1 block text-base">{{ zone.estimate }}</span>
        </th>
        <td class="display py-4 text-right text-subhead">
          {{ formatMoney(zone.price, STORE.currency) }}
        </td>
      </tr>
    </tbody>
  </table>
</template>
