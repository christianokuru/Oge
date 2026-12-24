<script setup lang="ts">
const regionName = new Intl.DisplayNames('en', { type: 'region' })
const europe = new Intl.ListFormat('en').format(DELIVERY_ZONES.europe.countries.map(code => regionName.of(code)!))

useSeoMeta({
  title: 'Delivery and returns',
  description: `Delivery in Lagos costs ${formatMoney(DELIVERY_ZONES.lagos.price, STORE.currency)} and takes ${DELIVERY_ZONES.lagos.estimate}. Prices and times for everywhere else, and how to send a watch back within ${STORE.returnDays} days.`
})
</script>

<template>
  <ContentArticle
    title="Delivery and returns"
    :lead="`What it costs, when it arrives, and how to send it back within ${STORE.returnDays} days.`"
    field="#F0A58F"
  >
    <ContentSection heading="Prices and times">
      <ContentDeliveryTable />
      <p>One charge covers the whole order, however many watches are in it, to one address.</p>
      <p>Europe here means {{ europe }}.</p>
      <p>These are estimates, not promises. If the watch is for a date, such as a wedding, leave yourself a week to spare.</p>
    </ContentSection>

    <ContentSection heading="After you pay">
      <p>We email you a confirmation with a link to your order. When the watch has been sent, the same page shows the tracking link.</p>
      <p>The courier needs a phone number for whoever is receiving it. If it is a gift, give us their number, not yours.</p>
    </ContentSection>

    <ContentSection heading="Import duty">
      <p>Outside Nigeria, your country may charge import duty or tax when the parcel arrives. That is not in our price, and we cannot tell you the amount in advance. The courier usually collects it before delivery.</p>
    </ContentSection>

    <ContentSection heading="Sending it back">
      <p>You have {{ STORE.returnDays }} days from the day it arrives. The watch must be unworn, with everything that came in the box.</p>
      <p>Reply to your order email with your order number and we will tell you where to send it. We refund the card you paid with once we have the watch. You pay for the return postage, unless we sent the wrong watch or it is faulty.</p>
      <p><strong>Engraved watches can only come back if they are faulty.</strong> We cannot sell someone else’s name.</p>
    </ContentSection>

    <ContentSection heading="If you are in the UK or EU">
      <p>You also have a legal right to cancel within 14 days of the watch arriving, without giving a reason. We then refund the price and our standard delivery charge. It does not cover engraved watches, because they are made for you.</p>
    </ContentSection>

    <ContentSection heading="Late, damaged or wrong">
      <p>Reply to your order email. If something arrived damaged, send a photo of the watch and the parcel.</p>
      <p>
        Your legal rights are not affected by anything on this page. The full wording is in our <NuxtLink
          to="/legal/terms"
          class="underline underline-offset-4"
        >terms</NuxtLink>.
      </p>
    </ContentSection>
  </ContentArticle>
</template>
