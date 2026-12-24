<script setup lang="ts">
definePageMeta({ middleware: 'signed-in' })
useSeoMeta({ title: 'Your account', robots: 'noindex' })

const { data: session } = await useSession()
const { data: orders, error, refresh } = await useFetch('/api/account/orders')
</script>

<template>
  <div class="px-gutter pt-10 lg:pt-16">
    <h1 class="display text-title">
      Your orders
    </h1>
    <div class="mt-4 flex flex-wrap items-center gap-x-6">
      <p>{{ session?.user.email }}</p>
      <button
        type="button"
        class="min-h-11 underline underline-offset-4"
        @click="signOut"
      >
        Sign out
      </button>
    </div>

    <div
      v-if="error"
      role="alert"
      class="mt-10"
    >
      <p>Your orders did not load. Check your connection and try again.</p>
      <UButton
        class="mt-5"
        @click="refresh()"
      >
        Try again
      </UButton>
    </div>
    <div
      v-else-if="!orders?.length"
      class="mt-10 max-w-md"
    >
      <p class="text-lg">
        Nothing here yet. Orders you place while signed in appear on this page. To add one you placed as a guest, open its order link while you are signed in.
      </p>
      <UButton
        to="/watches"
        class="mt-6"
      >
        See the watches
      </UButton>
    </div>
    <ul
      v-else
      class="mt-10 border-t border-ink"
    >
      <AccountOrderRow
        v-for="order in orders"
        :key="order.token"
        :order="order"
      />
    </ul>
  </div>
</template>
