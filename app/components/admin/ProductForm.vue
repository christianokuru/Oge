<script setup lang="ts">
import { newProductSchema, productSchema, type NewProductInput, type ProductInput } from '#shared/schemas/admin'
import type { SaveFailure } from '~/composables/useProductSave'

const { product, isNew = false, failure } = defineProps<{
  product: ProductInput | NewProductInput
  isNew?: boolean
  saving: boolean
  failure?: SaveFailure
}>()
const emit = defineEmits<{ save: [input: NewProductInput] }>()

const form = useTemplateRef('form')
const state = reactive(structuredClone(toRaw(product)) as NewProductInput)
const title = computed(() => productTitle(state))
const schema = isNew ? newProductSchema : productSchema

watch(() => failure, (value) => {
  if (value) form.value?.setErrors(Object.entries(value.fields).map(([name, message]) => ({ name, message })))
})

/** Links and photos are filled in for the admin, so their errors must clear without a keystroke. */
watch(state, () => {
  const wrong = form.value?.errors.flatMap(error => error.name ?? []) ?? []
  if (wrong.length) form.value?.validate({ name: wrong as (keyof ProductInput)[], silent: true })
})

function showFirstError() {
  nextTick(() => document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ block: 'center' }))
}
</script>

<template>
  <UForm
    ref="form"
    :schema="schema"
    :state="state"
    class="mt-8 max-w-2xl space-y-12"
    @submit="emit('save', $event.data as NewProductInput)"
    @error="showFirstError"
  >
    <AdminProductBasics
      v-model="state"
      :is-new="isNew"
    />
    <AdminProductField
      v-model="state.field"
      :title="title"
      :image="state.images[0]"
    />
    <AdminProductPhotos
      v-model="state.images"
      :field="state.field"
      :title="title"
    />
    <AdminProductSpecs v-model="state.specs" />

    <div class="sticky bottom-0 -mx-gutter border-t border-ink bg-paper px-gutter py-3 lg:mx-0 lg:px-0">
      <p
        v-if="failure"
        role="alert"
        class="mb-3 text-alert"
      >
        {{ failure.message }}
      </p>
      <UButton
        type="submit"
        block
        :loading="saving"
      >
        {{ isNew ? 'Add product' : 'Save changes' }}
      </UButton>
    </div>
  </UForm>
</template>
