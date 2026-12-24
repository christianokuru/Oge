import type { ProductDetail } from '#shared/types/product'

export function useProductSeo(product: Ref<ProductDetail>) {
  const { siteUrl } = useRuntimeConfig().public
  const title = computed(() => productTitle(product.value))
  const url = computed(() => siteUrl + productPath(product.value))
  const photos = computed(() => product.value.images.map(image => `${siteUrl}${image.base}-960.webp`))

  useSeoMeta({
    title,
    description: () => `${product.value.tagline} ${formatMoney(product.value.price, product.value.currency)}. ${product.value.story}`.slice(0, 200),
    ogTitle: title,
    ogDescription: () => product.value.tagline,
    ogImage: () => photos.value[0],
    ogUrl: url,
    twitterCard: 'summary_large_image'
  })

  const structuredData = computed(() => JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    'name': title.value,
    'description': product.value.story,
    'sku': product.value.slug,
    'image': photos.value,
    'color': product.value.colour,
    'brand': { '@type': 'Brand', 'name': 'Ogè' },
    'offers': {
      '@type': 'Offer',
      'url': url.value,
      'price': (product.value.price / 100).toFixed(2),
      'priceCurrency': product.value.currency.toUpperCase(),
      'availability': `https://schema.org/${product.value.inStock ? 'InStock' : 'OutOfStock'}`
    }
  }).replaceAll('<', '\\u003c'))

  useHead({
    link: [{ rel: 'canonical', href: url }],
    script: [{ type: 'application/ld+json', innerHTML: structuredData }]
  })
}
