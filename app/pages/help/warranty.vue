<script setup lang="ts">
const WATER = [
  { rating: '30 metres', safe: 'Rain and washing your hands. Take it off to swim.' },
  { rating: '50 metres', safe: 'A gentle swim. No diving in.' },
  { rating: '100 metres', safe: 'Swimming and snorkelling.' }
]

useSeoMeta({
  title: 'Warranty and care',
  description: `Every Ogè watch has a ${STORE.warrantyYears}-year warranty. What it covers, what it does not, and how to look after your watch.`
})
</script>

<template>
  <ContentArticle
    title="Warranty and care"
    :lead="`Every Ogè watch is covered for ${STORE.warrantyYears} years from the day it arrives.`"
    field="#C8D06B"
  >
    <ContentSection heading="What we fix">
      <p>Anything that goes wrong because of how the watch was made: the movement, the hands, the dial, the crown, or water getting in when you kept within the watch’s rating.</p>
      <p>We repair it, or replace it if we cannot, at no charge to you.</p>
    </ContentSection>

    <ContentSection heading="What we do not">
      <p>Scratches, a worn strap, a flat battery, a drop on a tiled floor, or a repair done by somebody else.</p>
    </ContentSection>

    <ContentSection heading="How to claim">
      <p>Reply to your order email. Say what is wrong and attach a photo, or a short video if it is about timekeeping. The person you gave the watch to can claim too. They need the order number.</p>
    </ContentSection>

    <ContentSection heading="Water">
      <p>The number is a pressure test, not a depth you can dive to. The rating for each watch is on its own page.</p>
      <dl class="border-t border-ink">
        <div
          v-for="row in WATER"
          :key="row.rating"
          class="gap-6 border-b border-line py-4 sm:flex sm:items-baseline"
        >
          <dt class="display shrink-0 text-subhead sm:w-40">
            {{ row.rating }}
          </dt>
          <dd>{{ row.safe }}</dd>
        </div>
      </dl>
      <p>Push the crown all the way in before it gets near water. Rinse off salt and pool water afterwards. Keep leather dry.</p>
    </ContentSection>

    <ContentSection heading="Keeping time">
      <p><strong>Quartz</strong> runs on a battery. Any watchmaker can change one. Ask them to check the seal while it is open.</p>
      <p><strong>Automatic</strong> winds itself as you move. Leave it in a drawer for a few days and it will stop. That is normal. Set it, put it on and it starts again. A few seconds fast or slow each day is normal too.</p>
    </ContentSection>

    <ContentSection heading="Every day">
      <p>
        Wipe the case with a soft, dry cloth. Put perfume on first and the watch on after. Let a leather strap rest for a day if it gets damp with sweat, or change to <NuxtLink
          to="/straps"
          class="underline underline-offset-4"
        >canvas or steel</NuxtLink> when it is hot.
      </p>
    </ContentSection>
  </ContentArticle>
</template>
