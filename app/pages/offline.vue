<script setup lang="ts">
// The usual header and footer link to things that need a connection.
definePageMeta({ layout: false })

/** The service worker shows this page at the address the visitor asked for, so go back there. */
function retry() {
  const [visit] = performance.getEntriesByType('navigation')
  location.assign(visit?.name ?? '/')
}

useSeoMeta({ title: 'No connection', robots: 'noindex' })
</script>

<template>
  <main class="flex min-h-dvh flex-col bg-[#C9CED1] px-gutter pb-10 pt-3">
    <p class="display text-[2.6rem] leading-none">
      Ogè
    </p>
    <h1 class="display my-auto py-10 text-hero">
      No<br>signal
    </h1>
    <div class="w-full max-w-sm text-lg md:self-end">
      <p>We could not reach the shop. Your bag is still saved on this device.</p>
      <UButton
        class="mt-6 w-full"
        label="Try again"
        @click="retry"
      />
    </div>
  </main>
</template>
