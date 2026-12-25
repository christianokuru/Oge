<script setup lang="ts">
import type { ProductSummary } from '#shared/types/product'

const { data: watches } = await useFetch('/api/products', {
  query: { kind: 'watch' },
  default: (): ProductSummary[] => []
})

const watchBySlug = (slug: string) => watches.value.find(watch => watch.slug === slug)

useSeoMeta({
  title: 'What Ogè means',
  description: 'Oge is time in Igbo and fashion in Yoruba. Our watches are named after four places in Lagos.'
})
</script>

<template>
  <div>
    <header class="mb-section bg-[#E4523B] px-gutter pb-12 pt-8 md:pb-16 md:pt-12">
      <h1 class="grid gap-y-6 text-lg md:text-2xl">
        <span>In Igbo, <i lang="ig">oge</i> is <span class="display block text-hero">time</span></span>
        <span class="md:text-right">In Yoruba, <i lang="yo">oge</i> is <span class="display block text-hero">fashion</span></span>
      </h1>
      <p class="mt-10 max-w-xl text-lg md:text-xl">
        A watch has to be both. Your phone already tells the time, so whatever goes on your wrist had better look good. There are four watches in the range. Each is named after a place in Lagos with the same temper.
      </p>
    </header>

    <ContentPlaceStory
      id="places"
      class="scroll-mt-15"
      place="Marina"
      photo="marina"
      alt="Ships on the water beside the Marina road, Lagos Island"
      caption="The Marina and the road beside it."
      author="Taiwo Ayanleye"
      source="https://commons.wikimedia.org/wiki/File:Lagos_Island_Marina.jpg"
      :watch="watchBySlug('marina-laterite')"
    >
      <p>The road along the water on Lagos Island, where the offices are and people dress for them. Our thinnest round watch has the name. It goes under a cuff and shows no date, because at dinner nobody should be checking.</p>
    </ContentPlaceStory>

    <ContentPlaceStory
      place="Third Mainland"
      photo="third-mainland"
      alt="Third Mainland Bridge seen from the water underneath, with a fishing boat beyond"
      caption="Under Third Mainland Bridge."
      author="S.aderogba"
      source="https://commons.wikimedia.org/wiki/File:Third-mainland-bridge-lagos.jpg"
      :watch="watchBySlug('third-mainland-night')"
      flip
    >
      <p>The long bridge over the lagoon. Much of Lagos sleeps on one side and works on the other. The watch joins two places too: the main hands for where you are, a fourth hand for home.</p>
    </ContentPlaceStory>

    <ContentPlaceStory
      place="Balogun"
      photo="balogun"
      alt="Yellow danfo buses and market stalls filling a street at Balogun Market"
      caption="Danfo buses at Balogun Market."
      author="Judah Creates"
      source="https://commons.wikimedia.org/wiki/File:BALOGUN_MARKET.jpg"
      :watch="watchBySlug('balogun-danfo')"
    >
      <p>The market on Lagos Island where you buy cloth and learn to argue. Nobody there has time to squint, so this one has the biggest numerals and the toughest strap. The yellow is from the danfo that got you there.</p>
    </ContentPlaceStory>

    <ContentPlaceStory
      place="Broad Street"
      photo="broad-street"
      alt="Office blocks on Lagos Island"
      caption="Lagos Island from City Hall, near Broad Street."
      author="Jamie Tubers"
      source="https://commons.wikimedia.org/wiki/File:Lagos_Island_City_Scape.jpg"
      :watch="watchBySlug('broad-street-ivory')"
      flip
    >
      <p>One road back from the Marina, and more formal about it. So is the watch: a small gold-toned rectangle on leather, for people who dress on purpose.</p>
    </ContentPlaceStory>

    <section class="px-gutter md:grid md:grid-cols-12 md:gap-8">
      <h2
        class="display text-title md:col-span-6"
        data-aos="fade-up"
      >
        We are new
      </h2>
      <div
        class="mt-6 max-w-xl text-lg md:col-span-6 md:mt-0"
        data-aos="fade-up"
      >
        <p>So there is no founding date on the dial and no story about a grandfather’s workshop. What we can offer is a {{ STORE.warrantyYears }}-year warranty and {{ STORE.returnDays }} days to send a watch back if you do not love it.</p>
        <UButton
          to="/watches"
          class="mt-8 w-full md:w-auto"
          label="See the watches"
        />
      </div>
    </section>
  </div>
</template>
