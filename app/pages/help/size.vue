<script setup lang="ts">
useSeoMeta({
  title: 'Size guide',
  description: 'See a 28, 36, 38 and 40mm watch drawn to scale on a wrist your size, and measure your wrist with a strip of paper.'
})
</script>

<template>
  <ContentArticle
    title="Will it fit?"
    lead="Drag the slider until it matches your wrist. All four watches are drawn to the same scale."
  >
    <ContentWristFit />

    <ContentSection heading="Measure with paper">
      <ContentPaperStrip />
      <ol class="list-decimal space-y-3 pl-6">
        <li>Cut a strip of paper about a finger wide and wrap it around your wrist, just above the bone.</li>
        <li>Mark the point where the paper meets itself.</li>
        <li>Lay it flat along a ruler and read the number at the mark.</li>
      </ol>
      <p>No ruler? The long side of a bank card is 8.6cm.</p>
    </ContentSection>

    <ContentSection heading="In between sizes">
      <p>Go smaller if you wear long sleeves or want to forget it is there. Go larger if you want people to notice.</p>
      <p>These ranges are a guide. If you like how a watch looks on you, it fits.</p>
    </ContentSection>

    <ContentSection heading="Buying for someone else">
      <p>Look at a watch they wear already and measure across the glass and case, without the crown. Stay within 2mm of that.</p>
      <p>If you cannot find out, choose the Marina. At 38mm it sits in the middle of the range.</p>
      <p>
        Every watch takes an 18mm strap, so you can change to <NuxtLink
          to="/straps"
          class="underline underline-offset-4"
        >leather, canvas or steel</NuxtLink> later.
      </p>
    </ContentSection>
  </ContentArticle>
</template>
