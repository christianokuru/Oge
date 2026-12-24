<script setup lang="ts">
import type { OrderView } from '#shared/types/order'

defineProps<{ order: OrderView, gaveUp: boolean, placed: boolean }>()
defineEmits<{ check: [] }>()
</script>

<template>
  <div class="max-w-xl space-y-4 text-lg">
    <template v-if="order.status === 'pending' && placed && !gaveUp">
      <p>Stripe is telling us about your payment. This usually takes a few seconds, and this page will change by itself.</p>
    </template>
    <template v-else-if="order.status === 'pending' && placed">
      <p>Stripe has not confirmed it yet. It can take a few minutes. Please do not pay again: copy the link to this page and come back to it.</p>
      <UButton @click="$emit('check')">
        Check again
      </UButton>
    </template>
    <template v-else-if="order.status === 'pending'">
      <p>This order was started but we have no payment for it. If you have just paid, open this page again in a few minutes.</p>
      <UButton to="/checkout">
        Go back to checkout
      </UButton>
    </template>
    <template v-else-if="order.status === 'paid'">
      <p>Your payment is in. Next we pack it for {{ order.recipient }} and hand it to the courier. Delivery takes {{ order.deliveryEstimate }}.</p>
      <p>We will write to {{ order.email }} when it leaves, with a link to follow it.</p>
    </template>
    <template v-else-if="order.status === 'shipped'">
      <p>The courier has it. Delivery to {{ order.recipient }} takes {{ order.deliveryEstimate }}.</p>
      <UButton
        v-if="order.trackingUrl"
        :to="order.trackingUrl"
        external
        target="_blank"
      >
        Track the parcel
      </UButton>
    </template>
    <template v-else-if="order.status === 'delivered'">
      <p>The courier says {{ order.recipient }} has it. If that is wrong, or anything is not right, tell us within {{ STORE.returnDays }} days.</p>
      <NuxtLink
        to="/help/delivery"
        class="inline-flex min-h-11 items-center underline underline-offset-4"
      >How returns work</NuxtLink>
    </template>
    <template v-else-if="order.status === 'refund_due'">
      <p>We sold the last one a moment before your payment reached us. We should not have taken your money, and we are sending all {{ formatMoney(order.total, order.currency) }} back the way you paid it.</p>
      <p>There is nothing you need to do. Once we send it, your bank decides how many days it takes to show.</p>
      <UButton to="/watches">
        See what is in stock
      </UButton>
    </template>
    <template v-else-if="order.status === 'refunded'">
      <p>We sent {{ formatMoney(order.total, order.currency) }} back the way you paid it. Your bank decides how many days it takes to show.</p>
    </template>
    <template v-else>
      <p>This order was cancelled and will not be sent.</p>
      <UButton to="/watches">
        See the watches
      </UButton>
    </template>
  </div>
</template>
