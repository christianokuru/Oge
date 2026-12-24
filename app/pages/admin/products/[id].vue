<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })

const url = `/api/admin/products/${useRoute().params.id}` as const
const { data: product, error, refresh } = useFetch(url)
const title = computed(() => product.value ? productTitle(product.value) : 'Product')
useSeoMeta({ title })

const { save, saving, failure } = useProductSave(input => $fetch(url, { method: 'PUT', body: input }))
</script>

<template>
  <div>
    <AdminLoadError
      v-if="error"
      :error="error"
      @retry="refresh()"
    />
    <AdminLoadingRows v-else-if="!product" />
    <template v-else>
      <h1 class="display text-title">
        {{ title }}
      </h1>
      <section class="mt-6 flex items-center justify-between gap-4 border-y border-line py-3 lg:max-w-2xl">
        <h2 class="font-medium">
          In stock
          <span class="block font-normal text-mute">Saved on its own</span>
        </h2>
        <AdminStockEditor
          :product-id="product.id"
          :title="title"
          :stock="product.stock"
          :waiting="product.visible ? product.waiting : 0"
          @changed="refresh()"
        />
      </section>
      <AdminProductForm
        :product="product"
        :saving="saving"
        :failure="failure"
        @save="save"
      />
    </template>
  </div>
</template>
