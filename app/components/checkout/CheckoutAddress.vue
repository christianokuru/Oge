<script setup lang="ts">
const details = defineModel<CheckoutDetails>({ required: true })
const { zone } = useBag()

const countries = computed<readonly string[]>(() => zone.value ? DELIVERY_ZONES[zone.value].countries : [])
const format = computed(() => addressFormat(details.value.country))
</script>

<template>
  <fieldset>
    <legend class="display text-heading">
      Who receives it?
    </legend>
    <p class="mt-3 text-mute">
      The person at the door. That can be you, or the person you are giving it to.
    </p>
    <div class="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 *:col-span-2">
      <UFormField
        size="xl"
        name="recipient"
        label="Full name"
      >
        <UInput
          v-model="details.recipient"
          autocomplete="shipping name"
          autocapitalize="words"
        />
      </UFormField>
      <UFormField
        size="xl"
        name="phone"
        label="Phone number"
        help="The courier calls this number, so give one that rings where the watch is going."
      >
        <UInput
          v-model="details.phone"
          type="tel"
          autocomplete="shipping tel"
        />
      </UFormField>
      <UFormField
        v-if="countries.length > 1"
        size="xl"
        name="country"
        label="Country"
      >
        <CheckoutCountry
          v-model="details.country"
          :countries="countries"
        />
      </UFormField>
      <UFormField
        size="xl"
        name="line1"
        label="Street address"
      >
        <UInput
          v-model="details.line1"
          autocomplete="shipping address-line1"
          autocapitalize="words"
        />
      </UFormField>
      <UFormField
        size="xl"
        name="line2"
        label="Flat, estate or landmark (optional)"
      >
        <UInput
          v-model="details.line2"
          autocomplete="shipping address-line2"
          autocapitalize="words"
        />
      </UFormField>
      <UFormField
        size="xl"
        name="city"
        :label="zone === 'lagos' ? 'Area, such as Lekki or Ikeja' : 'Town or city'"
        :class="{ 'sm:col-span-1': zone !== 'lagos' }"
      >
        <UInput
          v-model="details.city"
          autocomplete="shipping address-level2"
          autocapitalize="words"
        />
      </UFormField>
      <UFormField
        v-if="format.region && zone !== 'lagos'"
        size="xl"
        name="region"
        :label="format.region"
        class="sm:col-span-1"
      >
        <UInput
          v-model="details.region"
          autocomplete="shipping address-level1"
          autocapitalize="words"
        />
      </UFormField>
      <UFormField
        v-if="format.postcode"
        size="xl"
        name="postcode"
        :label="format.postcode"
        class="sm:col-span-1"
      >
        <UInput
          v-model="details.postcode"
          autocomplete="shipping postal-code"
          autocapitalize="characters"
          :inputmode="details.country === 'US' ? 'numeric' : 'text'"
        />
      </UFormField>
    </div>
  </fieldset>
</template>
