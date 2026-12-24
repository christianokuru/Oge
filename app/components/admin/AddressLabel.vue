<script setup lang="ts">
import type { AdminOrder } from '#shared/types/admin'
import { DELIVERY_ZONES, type DeliveryZone } from '#shared/utils/store'

const { order } = defineProps<{ order: AdminOrder }>()

const toast = useToast()
const label = computed(() => [
  order.recipient,
  order.line1,
  order.line2,
  [order.city, order.region, order.postcode].filter(Boolean).join(', '),
  countryName(order.country)
].filter(Boolean).join('\n'))

const zone = computed(() => DELIVERY_ZONES[order.zone as DeliveryZone])

async function copy() {
  try {
    await navigator.clipboard.writeText(`${label.value}\n${order.phone}`)
    toast.add({ title: 'Address and phone copied' })
  } catch {
    toast.add({ title: 'Your browser blocked copying. Press and hold the address instead.', color: 'error' })
  }
}
</script>

<template>
  <section>
    <h2 class="display text-subhead">
      Send to
    </h2>
    <address class="mt-4 border-t border-ink pt-4 text-lg not-italic whitespace-pre-line wrap-anywhere">
      {{ label }}
    </address>
    <p class="mt-2 text-mute">
      {{ zone.label }}, promised in {{ zone.estimate }}
    </p>
    <UButton
      class="mt-4 w-full"
      variant="outline"
      @click="copy"
    >
      Copy address and phone
    </UButton>
    <ul class="mt-2">
      <li>
        <a
          :href="`tel:${order.phone.replace(/[^+\d]/g, '')}`"
          class="flex min-h-11 items-center underline underline-offset-4"
        >Call {{ order.phone }}</a>
      </li>
      <li>
        <a
          :href="whatsappUrl(order.phone, order.country)"
          target="_blank"
          rel="noopener"
          class="flex min-h-11 items-center underline underline-offset-4"
        >Message on WhatsApp</a>
      </li>
      <li>
        <a
          :href="`mailto:${order.email}?subject=${encodeURIComponent(`Your Ogè order ${orderNumber(order.number)}`)}`"
          class="flex min-h-11 items-center underline underline-offset-4 wrap-anywhere"
        >{{ order.email }}</a>
      </li>
    </ul>
  </section>
</template>
