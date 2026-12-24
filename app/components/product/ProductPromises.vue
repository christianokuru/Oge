<script setup lang="ts">
defineProps<{ engravable: boolean, engraved: boolean }>()
</script>

<template>
  <div class="space-y-4 text-[0.95rem]">
    <BagDelivery />
    <p>
      <template v-if="!engraved">
        Changed your mind? Send it back within {{ STORE.returnDays }} days.
      </template>
      <template v-if="engravable">
        Engraved watches can only come back if they are faulty.
      </template>
    </p>
    <p>
      {{ STORE.warrantyYears }}-year warranty. You pay by card on Stripe, so your card details never reach us.
      <NuxtLink
        to="/help/delivery"
        class="underline underline-offset-4"
      >Delivery and returns in full</NuxtLink>
    </p>
  </div>
</template>
