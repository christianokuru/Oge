<script setup lang="ts">
import type { ProductDetail } from '#shared/types/product'

const { product } = defineProps<{ product: ProductDetail }>()
const { email, state, message, subscribe } = useSubscribe(product.slug)
const available = computed(() => product.siblings.filter(item => item.inStock))
</script>

<template>
  <div>
    <p class="font-medium">
      Sold out for now.
    </p>
    <p
      v-if="state === 'done'"
      role="status"
      class="mt-2"
    >
      Done. We will write to {{ email }} once, when it is back.
    </p>
    <form
      v-else
      class="mt-3"
      @submit.prevent="subscribe()"
    >
      <label for="restock-email">Your email</label>
      <input
        id="restock-email"
        v-model="email"
        type="email"
        required
        autocomplete="email"
        class="mt-1 min-h-12 w-full border border-ink bg-paper px-3"
      >
      <p
        v-if="message"
        role="alert"
        class="mt-2 text-alert"
      >
        {{ message }}
      </p>
      <UButton
        type="submit"
        block
        class="mt-3"
        :disabled="state === 'sending'"
      >
        Email me when it's back
      </UButton>
    </form>
    <p
      v-if="available.length"
      class="mt-4"
    >
      Ready to send now:
      <NuxtLink
        v-for="item in available"
        :key="item.slug"
        :to="productPath(item)"
        class="mr-3 inline-flex min-h-11 items-center font-medium underline underline-offset-4"
      >{{ item.kind === 'watch' ? item.colour : item.name }}</NuxtLink>
    </p>
  </div>
</template>
