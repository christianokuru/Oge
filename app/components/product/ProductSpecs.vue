<script setup lang="ts">
import type { ProductSpec } from '#shared/types/product'

defineProps<{ specs: ProductSpec[] }>()
</script>

<template>
  <section
    class="mt-section px-gutter"
    data-aos="fade-up"
  >
    <h2 class="display text-heading">
      The facts
    </h2>
    <table class="mt-6 w-full text-left">
      <tbody>
        <tr
          v-for="spec in specs"
          :key="spec.label"
          class="border-t border-line last:border-b"
        >
          <th
            scope="row"
            class="w-2/5 py-3 pr-4 align-top font-normal text-mute"
          >
            {{ spec.label }}
          </th>
          <td class="py-3">
            {{ spec.value }}
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
