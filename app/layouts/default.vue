<script setup lang="ts">
useSmoothScroll()
useReveal()
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-ink focus:p-4 focus:text-paper"
    >
      Skip to content
    </a>
    <ShellPreviewNotice />
    <ShellSiteHeader />
    <main
      id="main"
      class="flex-1"
    >
      <slot />
    </main>
    <ShellSiteFooter />
  </div>
</template>
