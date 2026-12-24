<script setup lang="ts">
const { whatsapp } = useRuntimeConfig().public
</script>

<template>
  <footer class="mt-section overflow-hidden bg-ink text-paper">
    <div class="grid grid-cols-2 gap-x-6 gap-y-12 px-gutter pt-14 md:grid-cols-[1.4fr_1fr_1fr]">
      <ShellNewsForm class="col-span-2 md:col-span-1" />
      <nav aria-label="Shop">
        <ul>
          <li
            v-for="link in SHOP_LINKS"
            :key="link.to"
          >
            <NuxtLink
              :to="link.to"
              class="flex min-h-11 items-center underline-offset-4 hover:underline"
            >{{ link.label }}</NuxtLink>
          </li>
        </ul>
      </nav>
      <nav aria-label="Help">
        <ul>
          <li
            v-for="link in [...HELP_LINKS, ...LEGAL_LINKS]"
            :key="link.to"
          >
            <NuxtLink
              :to="link.to"
              class="flex min-h-11 items-center underline-offset-4 hover:underline"
            >{{ link.label }}</NuxtLink>
          </li>
          <li v-if="whatsapp">
            <a
              :href="`https://wa.me/${whatsapp}`"
              class="flex min-h-11 items-center underline-offset-4 hover:underline"
            >WhatsApp us</a>
          </li>
        </ul>
      </nav>
    </div>
    <p class="mt-14 px-gutter text-sm">
      Ogè means time in Igbo and fashion in Yoruba. We are from Lagos.
    </p>
    <p
      aria-hidden="true"
      class="display -mb-[0.12em] px-gutter text-[78vw] md:text-[42vw] leading-[0.8]"
    >
      Ogè
    </p>
  </footer>
</template>
