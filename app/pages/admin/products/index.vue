<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Products' })

const { data: products, error, refresh } = useFetch('/api/admin/products')

const groups = computed(() => [
  { title: 'Watches', items: products.value?.filter(product => product.kind === 'watch') ?? [] },
  { title: 'Straps', items: products.value?.filter(product => product.kind === 'strap') ?? [] }
])
</script>

<template>
  <div>
    <header class="flex flex-wrap items-end justify-between gap-4">
      <h1 class="display text-title">
        Products
      </h1>
      <UButton to="/admin/products/new">
        Add a product
      </UButton>
    </header>
    <p class="mt-4 text-mute">
      Type a new count to change stock. The shop can take up to five minutes to show a change.
    </p>

    <AdminLoadError
      v-if="error"
      class="mt-8"
      :error="error"
      @retry="refresh()"
    />
    <AdminLoadingRows
      v-else-if="!products"
      class="mt-8"
    />
    <div
      v-else
      class="mt-8 grid items-start gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-16"
    >
      <section
        v-for="group in groups"
        :key="group.title"
      >
        <h2 class="display text-subhead">
          {{ group.title }}
        </h2>
        <ul class="mt-4 border-t border-ink">
          <AdminProductRow
            v-for="product in group.items"
            :key="product.id"
            :product="product"
            @changed="refresh()"
          />
          <li
            v-if="!group.items.length"
            class="py-4 text-mute"
          >
            None yet.
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
