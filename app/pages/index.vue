<script setup lang="ts">
const { data: products, error } = await useFetch('/api/products')
if (error.value || !products.value) throw createError({ statusCode: 503, statusMessage: 'The watches did not load', fatal: true })

const all = products.value
const family = (name: string) => all.filter(product => product.family === name)
const bySlug = (slug: string) => all.find(product => product.slug === slug)

const giftWatch = bySlug('broad-street-oxblood')
const engravedWatch = bySlug('marina-salt')

useSeoMeta({
  title: 'Watches from Lagos',
  description: 'Four watches named after parts of Lagos, from $160. Engraved on request and delivered in Nigeria, the UK, Europe and North America.'
})
</script>

<template>
  <div>
    <HomeCover :watches="family('marina')" />
    <HomeOpening />
    <HomeThirdMainland :watches="family('third-mainland')" />
    <HomeBalogun :watches="family('balogun')" />
    <HomeGift
      v-if="giftWatch"
      :watch="giftWatch"
    />
    <HomeBroadStreet :watches="family('broad-street')" />
    <HomeEngraving
      v-if="engravedWatch"
      :watch="engravedWatch"
    />
    <HomeStraps :straps="family('straps')" />
    <HomeFacts />
  </div>
</template>
