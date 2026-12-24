<script setup lang="ts">
import type { NewProductInput } from '#shared/schemas/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Add a product' })

const draft: NewProductInput = {
  kind: 'watch',
  slug: '',
  family: '',
  name: '',
  colour: '',
  tagline: '',
  story: '',
  price: 0,
  stock: 0,
  field: '#BFD3DC',
  engravable: true,
  visible: false,
  position: 50,
  specs: [{ label: 'Case', value: '' }],
  images: []
}

const { save, saving, failure } = useProductSave(input => $fetch('/api/admin/products', { method: 'POST', body: input }))
</script>

<template>
  <div>
    <h1 class="display text-title">
      Add a product
    </h1>
    <AdminProductForm
      :product="draft"
      is-new
      :saving="saving"
      :failure="failure"
      @save="save"
    />
  </div>
</template>
