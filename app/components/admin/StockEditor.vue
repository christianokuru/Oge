<script setup lang="ts">
const { productId, title, stock, waiting = 0 } = defineProps<{
  productId: string
  title: string
  stock: number
  waiting?: number
}>()
const emit = defineEmits<{ changed: [] }>()

const toast = useToast()
const count = ref<number | undefined>(stock)
const saving = ref(false)
watch(() => stock, (value) => {
  count.value = value
})

const valid = computed(() => Number.isInteger(count.value) && count.value! >= 0 && count.value! <= 9999)
const willNotify = computed(() => stock === 0 && waiting > 0 && valid.value && count.value! > 0)

async function save() {
  saving.value = true
  try {
    await $fetch(`/api/admin/products/${productId}/stock`, { method: 'POST', body: { from: stock, to: count.value } })
    toast.add({ title: `${title}: ${count.value} in stock` })
  } catch (error) {
    toast.add({ title: errorMessage(error, 'Stock was not saved. Check your connection.'), color: 'error' })
  }
  saving.value = false
  emit('changed')
}
</script>

<template>
  <form
    class="flex flex-col items-end gap-1 sm:flex-row-reverse sm:flex-wrap sm:items-center sm:gap-x-2"
    @submit.prevent="save"
  >
    <UInput
      v-model.number="count"
      inputmode="numeric"
      maxlength="4"
      required
      :aria-label="`${title}, number in stock`"
      :ui="{ root: 'w-20', base: 'text-center' }"
    />
    <UButton
      v-if="count !== stock"
      type="submit"
      size="md"
      class="min-h-12 px-4"
      :disabled="!valid"
      :loading="saving"
    >
      Save
    </UButton>
    <p
      v-if="willNotify"
      class="max-w-32 text-right sm:w-full sm:max-w-none"
    >
      Saving emails the {{ waiting }} waiting.
    </p>
  </form>
</template>
