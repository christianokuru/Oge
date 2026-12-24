<script setup lang="ts">
const open = defineModel<boolean>('open', { required: true })
useBackToClose(open)

/** Other links close the menu by changing the page. */
function closeIfAlreadyHere(event: MouseEvent) {
  if ((event.target as Element).closest('[aria-current]')) open.value = false
}
</script>

<template>
  <USlideover
    v-model:open="open"
    side="left"
    title="Menu"
    description="Site navigation"
    :ui="{ content: 'max-w-full ring-0', header: 'min-h-15 border-b border-ink', description: 'sr-only', title: 'text-base font-medium', close: 'top-1 end-2 size-11' }"
  >
    <template #body>
      <nav
        aria-label="Menu"
        class="flex h-full flex-col justify-between gap-10"
        @click="closeIfAlreadyHere"
      >
        <ul>
          <li
            v-for="link in SHOP_LINKS"
            :key="link.to"
          >
            <NuxtLink
              :to="link.to"
              class="display block py-1 text-title"
            >{{ link.label }}</NuxtLink>
          </li>
        </ul>
        <ul class="border-t border-line pt-4">
          <li
            v-for="link in HELP_LINKS"
            :key="link.to"
          >
            <NuxtLink
              :to="link.to"
              class="flex min-h-11 items-center"
            >{{ link.label }}</NuxtLink>
          </li>
        </ul>
      </nav>
    </template>
  </USlideover>
</template>
