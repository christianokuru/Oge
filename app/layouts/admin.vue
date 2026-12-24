<script setup lang="ts">
useSeoMeta({ robots: 'noindex' })

const LINKS = [
  { label: 'Today', to: '/admin', exact: true },
  { label: 'Orders', to: '/admin/orders' },
  { label: 'Products', to: '/admin/products' }
]
const route = useRoute()
const isCurrent = (link: typeof LINKS[number]) => link.exact ? route.path === link.to : route.path.startsWith(link.to)
</script>

<template>
  <div class="min-h-dvh">
    <header class="sticky top-0 z-40 border-b border-ink bg-paper px-gutter md:flex md:items-center md:gap-10">
      <div class="flex items-center justify-between md:order-2 md:ml-auto md:gap-6">
        <NuxtLink
          to="/"
          class="flex min-h-11 items-center underline-offset-4 hover:underline"
        >Open the shop</NuxtLink>
        <button
          type="button"
          class="min-h-11 cursor-pointer underline-offset-4 hover:underline"
          @click="signOut"
        >
          Sign out
        </button>
      </div>
      <nav
        aria-label="Admin"
        class="flex gap-7"
      >
        <NuxtLink
          v-for="link in LINKS"
          :key="link.to"
          :to="link.to"
          :aria-current="isCurrent(link) ? 'page' : undefined"
          class="-mb-px flex min-h-12 items-center border-y-4 border-t-transparent text-lg font-medium"
          :class="isCurrent(link) ? 'border-b-ink' : 'border-b-transparent text-mute hover:text-ink'"
        >{{ link.label }}</NuxtLink>
      </nav>
    </header>
    <main class="mx-auto max-w-6xl px-gutter pt-6 pb-24 md:pt-10">
      <slot />
    </main>
  </div>
</template>
