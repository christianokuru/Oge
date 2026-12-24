import type { ProductDetail } from '#shared/types/product'

const productKey = (slug: string) => `product:${slug}`

/**
 * The product for a page that stays mounted while its slug changes. Switching colour shows
 * the sibling's summary at once, then the full record when it arrives.
 */
export async function useProduct(slug: () => string) {
  const nuxtApp = useNuxtApp()
  const { data, error } = await useAsyncData(
    () => productKey(slug()),
    () => $fetch(`/api/products/${slug()}`),
    { getCachedData: key => nuxtApp.payload.data[key] }
  )

  const settled = shallowRef(data.value)
  watch(data, (value) => {
    if (value) settled.value = value
  })

  const product = computed<ProductDetail | undefined>(() => {
    const last = settled.value
    if (!last || last.slug === slug()) return last
    const sibling = last.siblings.find(item => item.slug === slug())
    if (!sibling) return last
    const others = last.siblings.filter(item => item !== sibling)
    return { ...last, ...sibling, images: [sibling.image], stockLeft: null, siblings: [last, ...others] }
  })

  async function prefetch(target: string) {
    const key = productKey(target)
    nuxtApp.payload.data[key] ??= await $fetch(`/api/products/${target}`).catch(() => undefined)
  }

  return { product, error, prefetch }
}
