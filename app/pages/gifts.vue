<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { data: watches, error, refresh } = await useFetch('/api/products', {
  query: { kind: 'watch' },
  default: (): ProductSummary[] => []
})

const inStock = computed(() => watches.value.filter(watch => watch.inStock))

/** The colour we would choose, or another colour of the same watch if that one has sold out. */
function pick(slug: string, family: string) {
  return inStock.value.find(watch => watch.slug === slug)
    ?? inStock.value.find(watch => watch.family === family)
}

const parent = computed(() => pick('third-mainland-palm', 'third-mainland'))
const graduate = computed(() => pick('balogun-indigo', 'balogun'))
const groom = computed(() => pick('marina-laterite', 'marina'))
const couple = computed(() => pick('broad-street-oxblood', 'broad-street'))
const example = computed(() => graduate.value ?? inStock.value[0])

useSeoMeta({
  title: 'Send a watch home to Lagos',
  description: `Choose a watch from abroad, have a name engraved, write a note, and we deliver it in Lagos in ${DELIVERY_ZONES.lagos.estimate}.`
})
</script>

<template>
  <div>
    <ContentGiftHero :watch="couple" />

    <section
      id="watches"
      class="scroll-mt-15 px-gutter py-section"
    >
      <h2
        class="display text-title"
        data-aos="fade-up"
      >
        Who is it for?
      </h2>
      <div
        v-if="error"
        class="mt-8 max-w-md"
        role="alert"
      >
        <p class="text-lg">
          The watches did not load.
        </p>
        <UButton
          class="mt-4"
          label="Load them again"
          @click="refresh()"
        />
      </div>
      <p
        v-else-if="!inStock.length"
        class="mt-8 max-w-md text-lg"
      >
        Every watch has sold out. Open the one you want and leave your email, and we will write when it is back.
      </p>
      <div
        v-else
        class="mt-10 grid grid-cols-2 items-end gap-x-4 gap-y-14 md:mt-16 md:grid-cols-12 md:gap-x-8"
      >
        <ContentGiftPick
          v-if="parent"
          :watch="parent"
          who="Your mother or father"
          why="It keeps two times. Set the fourth hand to your city and they will know when you are awake."
          sizes="(min-width: 768px) 50vw, 100vw"
          class="col-span-2 md:col-span-6"
        />
        <ContentGiftPick
          v-if="graduate"
          :watch="graduate"
          who="A graduate"
          why="First job, first real watch. It can take the bus."
          sizes="(min-width: 768px) 25vw, 50vw"
          class="md:col-span-3"
        />
        <ContentGiftPick
          v-if="groom"
          :watch="groom"
          who="A groom"
          why="Slim, with no date. It lies flat under a cuff."
          sizes="(min-width: 768px) 25vw, 50vw"
          class="md:col-span-3"
        />
      </div>
    </section>

    <ContentGiftReceipt
      v-if="example"
      :watch="example"
    />
    <ContentGiftEngraving
      v-if="groom"
      :watch="groom"
    />
    <ContentGiftCouple
      v-if="couple"
      :watch="couple"
    />
    <ContentGiftParty
      v-if="example"
      :watch="example"
    />

    <section class="grid gap-10 px-gutter pt-section md:grid-cols-2 md:gap-16">
      <h2
        class="display text-title"
        data-aos="fade-up"
      >
        They are not in Lagos?
      </h2>
      <div data-aos="fade-up">
        <ContentDeliveryTable />
        <UButton
          to="/watches"
          class="mt-10 w-full"
          label="See every watch"
        />
      </div>
    </section>
  </div>
</template>
