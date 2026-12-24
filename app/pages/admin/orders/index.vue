<script setup lang="ts">
import { orderFilterSchema } from '#shared/schemas/admin'
import { ORDER_STATUSES } from '#shared/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Orders' })

const route = useRoute()
const ALL = 'all'
const statuses = [
  { label: 'All orders', value: ALL },
  ...ORDER_STATUSES.map(value => ({ label: ADMIN_STATUS[value], value }))
]

/** The filter lives in the address, so going back from an order keeps your place. */
const filter = computed(() => orderFilterSchema.safeParse(route.query).data ?? { page: 1 })
const { data, error, status, refresh } = useFetch('/api/admin/orders', { query: filter })

const search = ref(filter.value.search ?? '')
const chosen = computed({
  get: () => filter.value.status ?? ALL,
  set: status => show({ status: status === ALL ? undefined : status })
})

function show(change: { status?: string, search?: string, page?: number }) {
  return navigateTo({ query: { ...route.query, page: undefined, ...change } })
}
</script>

<template>
  <div>
    <h1 class="display text-title">
      Orders
    </h1>
    <form
      role="search"
      class="mt-6 mb-6 grid gap-3 md:grid-cols-[14rem_1fr_auto]"
      @submit.prevent="show({ search: search || undefined })"
    >
      <USelect
        v-model="chosen"
        :items="statuses"
        aria-label="Show"
      />
      <div class="grid grid-cols-[1fr_auto] gap-2 md:contents">
        <UInput
          v-model="search"
          type="search"
          placeholder="Number, email, name"
          aria-label="Search by order number, email or name"
          maxlength="120"
        />
        <UButton
          type="submit"
          variant="outline"
          class="min-h-12"
        >
          Search
        </UButton>
      </div>
    </form>

    <AdminLoadError
      v-if="error"
      :error="error"
      @retry="refresh()"
    />
    <AdminLoadingRows v-else-if="!data" />
    <div
      v-else
      :class="{ 'opacity-50': status === 'pending' }"
    >
      <AdminOrderList
        v-if="data.orders.length"
        :orders="data.orders"
      />
      <p
        v-else
        class="border-t border-ink py-6"
      >
        {{ filter.search || filter.status ? 'No orders match.' : 'No orders yet.' }}
      </p>
      <nav
        v-if="data.hasMore || data.page > 1"
        aria-label="Pages"
        class="mt-6 flex items-center justify-between gap-4"
      >
        <UButton
          variant="outline"
          :disabled="data.page === 1"
          @click="show({ page: data.page - 1 })"
        >
          Previous
        </UButton>
        <span class="tabular-nums">Page {{ data.page }}</span>
        <UButton
          variant="outline"
          :disabled="!data.hasMore"
          @click="show({ page: data.page + 1 })"
        >
          Next
        </UButton>
      </nav>
    </div>
  </div>
</template>
