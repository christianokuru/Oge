<script setup lang="ts">
import { shipSchema } from '#shared/schemas/admin'
import type { AdminOrder } from '#shared/types/admin'

const { order } = defineProps<{ order: AdminOrder }>()
const emit = defineEmits<{ changed: [] }>()

const toast = useToast()
const state = reactive({ trackingUrl: '' })
const saving = ref(false)

async function run(action: 'ship' | 'deliver', body: object, done: string) {
  saving.value = true
  try {
    await $fetch(`/api/admin/orders/${order.id}/${action}`, { method: 'POST', body })
    toast.add({ title: done })
  } catch (error) {
    toast.add({ title: errorMessage(error, 'That was not saved. Check your connection.'), color: 'error' })
  }
  saving.value = false
  emit('changed')
}
</script>

<template>
  <UForm
    v-if="order.status === 'paid'"
    :schema="shipSchema"
    :state="state"
    class="space-y-4"
    @submit="run('ship', state, `${orderNumber(order.number)} is marked shipped`)"
  >
    <UFormField
      label="Tracking link"
      name="trackingUrl"
      help="Leave empty if the courier gave none. The customer gets an email either way."
    >
      <UInput
        v-model="state.trackingUrl"
        type="url"
        inputmode="url"
        placeholder="https://"
        autocomplete="off"
      />
    </UFormField>
    <UButton
      type="submit"
      block
      :loading="saving"
    >
      Mark as shipped
    </UButton>
  </UForm>
  <div
    v-else-if="order.status === 'shipped'"
    class="space-y-3"
  >
    <AdminTrackingLink :url="order.trackingUrl" />
    <UButton
      block
      :loading="saving"
      @click="run('deliver', {}, `${orderNumber(order.number)} is marked delivered`)"
    >
      Mark as delivered
    </UButton>
  </div>
  <AdminTrackingLink
    v-else-if="order.status === 'delivered'"
    :url="order.trackingUrl"
  />
</template>
