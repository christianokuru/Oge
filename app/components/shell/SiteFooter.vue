<script setup lang="ts">
const contact = useContact()
</script>

<template>
  <footer class="mt-section overflow-hidden bg-ink text-paper">
    <div
      class="grid grid-cols-2 gap-x-6 gap-y-12 px-gutter pt-14 md:grid-cols-[1.4fr_1fr_1fr]"
      data-aos="fade-up"
    >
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
          <li v-if="contact">
            <a
              :href="contact.href"
              class="flex min-h-11 items-center underline-offset-4 hover:underline"
            >{{ contact.label }}</a>
          </li>
        </ul>
      </nav>
    </div>
    <div
      class="mt-14 items-end justify-between px-gutter md:flex md:flex-row-reverse"
      data-aos="fade-up"
    >
      <p class="max-w-3xs md:pb-gutter md:text-right">
        Ogè means time in Igbo and fashion in Yoruba. We are from Lagos.
      </p>
      <p
        aria-hidden="true"
        class="display mt-6 -mb-[0.12em] text-[78vw] leading-[0.8] md:text-[32vw]"
      >
        Ogè
      </p>
    </div>
  </footer>
</template>
