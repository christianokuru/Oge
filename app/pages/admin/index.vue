<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Today' })

const { data: overview, error, refresh } = useFetch('/api/admin/overview')

const headline = computed(() => {
  const count = overview.value?.toShip.count
  if (!count) return 'Nothing to ship'
  return count === 1 ? 'One order to ship' : `${count} orders to ship`
})
</script>

<template>
  <AdminLoadError
    v-if="error"
    :error="error"
    @retry="refresh()"
  />
  <AdminLoadingRows v-else-if="!overview" />
  <div
    v-else
    class="grid gap-12 lg:grid-cols-[1.6fr_1fr] lg:gap-16"
  >
    <div class="space-y-12">
      <AdminQueue
        v-if="overview.refundsDue.count"
        :title="overview.refundsDue.count === 1 ? 'One refund due' : `${overview.refundsDue.count} refunds due`"
        note="Paid, but could not be filled. Open the order to refund it in Stripe."
        status="refund_due"
        :queue="overview.refundsDue"
      />
      <AdminQueue
        :title="headline"
        note="Longest wait first."
        status="paid"
        :queue="overview.toShip"
      />
    </div>
    <div class="space-y-12">
      <AdminTakings
        :week="overview.week"
        :month="overview.month"
        :currency="overview.currency"
      />
      <section>
        <h2 class="display text-subhead">
          Out or running low
        </h2>
        <ul
          v-if="overview.lowStock.length"
          class="mt-4 border-t border-ink"
        >
          <AdminProductRow
            v-for="product in overview.lowStock"
            :key="product.id"
            :product="product"
            @changed="refresh()"
          />
        </ul>
        <p
          v-else
          class="mt-3 text-mute"
        >
          Everything in the shop has more than three left.
        </p>
      </section>
    </div>
  </div>
</template>
