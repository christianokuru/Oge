<script setup lang="ts">
import type { NewProductInput } from '#shared/schemas/admin'
import { STORE } from '#shared/utils/store'

const product = defineModel<NewProductInput>({ required: true })
const { isNew } = defineProps<{ isNew: boolean }>()

const KINDS = [{ label: 'Watch', value: 'watch' }, { label: 'Strap', value: 'strap' }]

/** Typed in whole currency, kept in the smallest unit. */
const price = computed({
  get: () => product.value.price ? product.value.price / 100 : undefined,
  set: value => product.value.price = Math.round((value || 0) * 100)
})

if (isNew) {
  watch(() => [product.value.name, product.value.colour], ([name = '', colour = '']) => {
    product.value.slug = slugify(name, colour)
    product.value.family = slugify(name)
  })
}
</script>

<template>
  <div class="space-y-5">
    <UFormField
      label="Kind"
      name="kind"
    >
      <USelect
        v-model="product.kind"
        :items="KINDS"
      />
    </UFormField>
    <div class="grid gap-5 sm:grid-cols-2">
      <UFormField
        label="Name"
        name="name"
      >
        <UInput v-model="product.name" />
      </UFormField>
      <UFormField
        label="Colour"
        name="colour"
      >
        <UInput v-model="product.colour" />
      </UFormField>
      <UFormField
        :label="`Price in ${STORE.currency.toUpperCase()}`"
        name="price"
      >
        <UInput
          v-model.number="price"
          type="number"
          inputmode="decimal"
          step="0.01"
          min="0"
        />
      </UFormField>
      <UFormField
        v-if="isNew"
        label="How many in stock"
        name="stock"
      >
        <UInput
          v-model.number="product.stock"
          type="number"
          inputmode="numeric"
          min="0"
        />
      </UFormField>
    </div>
    <UFormField
      v-if="isNew"
      label="Link"
      name="slug"
      :help="`Ends the page address, as in /${product.kind === 'watch' ? 'watches' : 'straps'}/${product.slug || 'marina-salt'}. It cannot be changed later.`"
    >
      <UInput v-model="product.slug" />
    </UFormField>
    <UFormField
      label="Family"
      name="family"
      help="The same word on every colour of one watch, so the shop can offer them together."
    >
      <UInput v-model="product.family" />
    </UFormField>
    <UFormField
      label="One line about it"
      name="tagline"
    >
      <UInput v-model="product.tagline" />
    </UFormField>
    <UFormField
      label="Story"
      name="story"
    >
      <UTextarea
        v-model="product.story"
        :rows="6"
        autoresize
      />
    </UFormField>
    <UFormField
      label="Place in the list"
      name="position"
      help="Lower numbers come first."
    >
      <UInput
        v-model.number="product.position"
        type="number"
        inputmode="numeric"
        min="0"
      />
    </UFormField>
    <USwitch
      v-model="product.visible"
      size="xl"
      label="Show in the shop"
      description="Off hides it from customers. Old orders keep it."
    />
    <USwitch
      v-model="product.engravable"
      size="xl"
      label="Can be engraved"
    />
  </div>
</template>
