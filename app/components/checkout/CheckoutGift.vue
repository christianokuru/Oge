<script setup lang="ts">
const details = defineModel<CheckoutDetails>({ required: true })
const { giftBox } = useBag()

const isGift = computed({
  get: () => details.value.isGift,
  set: (value) => {
    details.value.isGift = value
    if (!value) giftBox.value = false
  }
})
</script>

<template>
  <fieldset>
    <legend class="display text-heading">
      Is it a gift?
    </legend>
    <label class="mt-4 flex min-h-12 cursor-pointer items-center gap-4">
      <input
        v-model="isGift"
        type="checkbox"
        class="size-6 shrink-0 accent-ink"
      >
      Yes, I am sending this to someone
    </label>
    <div
      v-if="isGift"
      class="mt-3 grid gap-5 border-l-2 border-ink pl-5"
    >
      <label class="flex min-h-12 cursor-pointer items-center gap-4">
        <input
          v-model="giftBox"
          type="checkbox"
          class="size-6 shrink-0 accent-ink"
        >
        <span class="flex-1">Pack it in a gift box</span>
        <span>{{ formatMoney(STORE.giftBoxPrice, STORE.currency) }}</span>
      </label>
      <UFormField
        size="xl"
        name="giftNote"
        label="A note to go with it (optional)"
      >
        <UTextarea
          v-model="details.giftNote"
          :rows="3"
          :maxlength="STORE.giftNoteMaxLength"
        />
        <template #help>
          <span class="tabular-nums">{{ STORE.giftNoteMaxLength - details.giftNote.length }}</span> characters left. Add your name so they know who it is from.
        </template>
      </UFormField>
    </div>
  </fieldset>
</template>
