<script setup lang="ts">
const { count } = useBag()
const menuOpen = ref(false)
const route = useRoute()

watch(() => route.fullPath, () => {
  menuOpen.value = false
})
</script>

<template>
  <header class="sticky top-0 z-40 border-b border-ink bg-paper">
    <div class="grid h-15 grid-cols-[1fr_auto_1fr] items-center px-gutter">
      <button
        type="button"
        class="-ml-2 min-h-11 justify-self-start px-2 font-medium lg:hidden"
        aria-haspopup="dialog"
        :aria-expanded="menuOpen"
        @click="menuOpen = true"
      >
        Menu
      </button>
      <nav
        aria-label="Main"
        class="hidden gap-7 lg:flex"
      >
        <NuxtLink
          v-for="link in SHOP_LINKS"
          :key="link.to"
          :to="link.to"
          class="flex min-h-11 items-center font-medium underline-offset-6 hover:underline"
          active-class="underline"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>

      <NuxtLink
        to="/"
        class="display px-3 text-[2.6rem] leading-none"
        aria-label="Ogè, home"
      >Ogè</NuxtLink>

      <NuxtLink
        to="/bag"
        class="-mr-2 flex min-h-11 items-center justify-self-end px-2 font-medium tabular-nums"
      >
        Bag<span v-if="count">&nbsp;({{ count }})</span>
      </NuxtLink>
    </div>
    <ShellSiteMenu v-model:open="menuOpen" />
  </header>
</template>
