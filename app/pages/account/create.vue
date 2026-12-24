<script setup lang="ts">
definePageMeta({ middleware: 'signed-out' })
useSeoMeta({ title: 'Create an account', robots: 'noindex' })

const route = useRoute()
</script>

<template>
  <AccountPanel
    title="Your account"
    watch="broad-street-oxblood"
    field="#E9B7C0"
  >
    <p class="mb-8">
      Orders you place while signed in are kept here. You never need an account to buy.
    </p>
    <AccountForm is-new />
    <p class="mt-8">
      Already have one? <NuxtLink
        :to="{ path: '/account/sign-in', query: route.query }"
        class="font-medium underline underline-offset-4"
      >Sign in</NuxtLink>
    </p>
  </AccountPanel>
</template>
