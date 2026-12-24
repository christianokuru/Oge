<template>
  <UApp :toaster="{ position: 'bottom-center' }">
    <NuxtLoadingIndicator
      color="var(--color-ink)"
      :height="2"
    />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
