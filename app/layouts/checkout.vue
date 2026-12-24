<template>
  <div class="flex min-h-dvh flex-col">
    <ShellPreviewNotice />
    <header class="grid h-15 grid-cols-[1fr_auto_1fr] items-center border-b border-ink px-gutter">
      <NuxtLink
        to="/bag"
        class="-ml-2 flex min-h-11 items-center justify-self-start px-2 font-medium underline-offset-6 hover:underline"
      >Back to bag</NuxtLink>
      <NuxtLink
        to="/"
        class="display px-3 text-[2.6rem] leading-none"
        aria-label="Ogè, home"
      >Ogè</NuxtLink>
    </header>
    <main class="flex flex-1 flex-col">
      <slot />
    </main>
  </div>
</template>
