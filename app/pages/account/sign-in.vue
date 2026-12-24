<script setup lang="ts">
definePageMeta({ middleware: 'signed-out' })
useSeoMeta({ title: 'Sign in', robots: 'noindex' })

const contact = useContact()
const route = useRoute()
</script>

<template>
  <AccountPanel
    title="Sign in"
    watch="marina-laterite"
    field="#BFD3DC"
  >
    <AccountForm />
    <p class="mt-8">
      New here? <NuxtLink
        :to="{ path: '/account/create', query: route.query }"
        class="font-medium underline underline-offset-4"
      >Create an account</NuxtLink>
    </p>
    <details class="mt-6 border-t border-line">
      <summary class="flex min-h-12 cursor-pointer items-center underline underline-offset-4">
        Forgotten your password?
      </summary>
      <p class="pb-2 text-mute">
        We cannot reset passwords online yet. You do not need one to follow an order: open the order link you were given when you paid.
        <a
          v-if="contact"
          :href="contact.href"
          class="text-ink underline underline-offset-4"
        >{{ contact.label }}</a>
        <template v-if="contact">
          to get back into your account.
        </template>
      </p>
    </details>
  </AccountPanel>
</template>
