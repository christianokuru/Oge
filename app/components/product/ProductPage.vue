<script setup lang="ts">
const route = useRoute()
// Held here because the route loses its slug while this page is still leaving.
const slug = ref(String(route.params.slug))
watch(() => route.params.slug, (next) => {
  if (next) slug.value = String(next)
})

const { product, error, prefetch } = await useProduct(() => slug.value)
if (!product.value) {
  throw createError({
    statusCode: error.value?.statusCode ?? 500,
    statusMessage: error.value?.statusCode === 404 ? 'We do not have that one' : 'That page did not load',
    fatal: true
  })
}
const item = computed(() => product.value!)
if (route.path !== productPath(item.value)) {
  await navigateTo(productPath(item.value), { redirectCode: 301, replace: true })
}

useProductSeo(item)

const caseSize = computed(() => item.value.specs.find(spec => spec.label === 'Case')?.value)
const engraving = ref('')
const added = ref(false)
const addButton = useTemplateRef<{ button: HTMLElement | null }>('buy')
const total = computed(() => formatMoney(item.value.price + (engraving.value ? STORE.engravingPrice : 0), item.value.currency))
const { add } = useBag()

function addToBag() {
  add({ slug: item.value.slug, quantity: 1, engraving: engraving.value || undefined })
  added.value = true
}
</script>

<template>
  <article class="[--panel:25rem] xl:[--panel:28rem]">
    <ProductHero
      :product="item"
      :engraving="engraving"
    />
    <div class="lg:grid lg:grid-cols-[1fr_var(--panel)] lg:gap-x-16 lg:pr-gutter">
      <ProductBuy
        ref="buy"
        v-model:engraving="engraving"
        :product="item"
        :total="total"
        class="lg:sticky lg:top-20 lg:max-h-[calc(100dvh-5rem)] lg:overflow-y-auto lg:col-start-2 lg:row-start-1 lg:-mt-[min(38rem,calc(100svh-10rem))] lg:self-start"
        @prefetch="prefetch"
        @submit="addToBag"
      />
      <div class="lg:col-start-1 lg:row-start-1">
        <ProductStory :product="item" />
        <ProductSpecs :specs="item.specs" />
        <ProductSize
          v-if="caseSize"
          :case-size="caseSize"
          :field="item.field"
        />
      </div>
    </div>
    <ProductStraps
      v-if="item.straps.length"
      :straps="item.straps"
    />
    <ProductOthers
      v-if="item.siblings.length"
      :product="item"
    />
    <ProductBuyBar
      v-if="item.inStock"
      :title="productTitle(item)"
      :total="total"
      :after="addButton?.button"
    />
    <BagAdded
      v-model:open="added"
      :product="item"
      :engraving="engraving"
      :total="total"
    />
  </article>
</template>
