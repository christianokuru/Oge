<script setup lang="ts">
const { siteUrl, storeOpen } = useRuntimeConfig().public
const route = useRoute()

useHead({
  link: [{ rel: 'canonical', href: () => siteUrl + route.path }]
})

useSeoMeta({
  ogSiteName: 'Ogè',
  ogType: 'website',
  ogUrl: () => siteUrl + route.path,
  ogImage: `${siteUrl}/images/og.jpg`,
  twitterCard: 'summary_large_image',
  robots: storeOpen ? undefined : 'noindex'
})
</script>

<template>
  <UApp :toaster="{ position: 'bottom-center' }">
    <NuxtPwaManifest />
    <NuxtLoadingIndicator
      color="var(--color-ink)"
      :height="2"
    />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
