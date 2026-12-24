<script setup lang="ts">
useSeoMeta({
  title: 'Terms',
  description: 'The terms for buying a watch from Ogè: orders, payment, engraving, delivery, returns and warranty.'
})
</script>

<template>
  <ContentArticle
    notice="Draft: to be reviewed before the store opens."
    title="Terms"
    lead="What you can expect from us, and what we expect from you, when you buy a watch or a strap here."
  >
    <ContentSection heading="Your order">
      <p>You place an order by paying for it. We have a contract once we email you to confirm it.</p>
      <p>Now and then two people pay for the last watch at the same moment. If that happens to you, we cancel the order and refund everything you paid.</p>
      <p>You can buy up to {{ STORE.maxPerLine }} of the same item with the same engraving in one order.</p>
    </ContentSection>

    <ContentSection heading="Price and payment">
      <p>Prices are in US dollars. The total at checkout includes delivery. Your bank may charge its own fee to convert the currency.</p>
      <p>It does not include import duty or tax that your country may charge when the parcel arrives. Whoever receives it has to pay that.</p>
      <p>Stripe takes the payment. We never see your card number.</p>
    </ContentSection>

    <ContentSection heading="Engraving">
      <p>We cut exactly what you type, up to {{ STORE.engravingMaxLength }} characters, so check the spelling. We may refuse words that are hateful or that belong to someone else’s brand. If we do, we refund the engraving and ask what you would like to do.</p>
    </ContentSection>

    <ContentSection heading="Delivery">
      <p>Times are estimates and are shown before you pay. If your order is much later than the estimate, tell us. You can cancel for a full refund if it has not arrived within 30 days of paying.</p>
      <p>
        The watch is our responsibility until it reaches the address you gave us. Prices for each place are on the <NuxtLink
          to="/help/delivery"
          class="underline underline-offset-4"
        >delivery page</NuxtLink>.
      </p>
    </ContentSection>

    <ContentSection heading="Changing your mind">
      <p>Send an unworn, unengraved item back within {{ STORE.returnDays }} days of receiving it and we refund what you paid for it. You pay for the return postage.</p>
      <p><strong>In the UK and EU</strong> you can also cancel without a reason within 14 days of receiving your order. Tell us in writing, then send it back within 14 days of telling us. We refund the price and our standard delivery charge within 14 days of getting the item back, or of seeing proof that you sent it. We may take something off if it has been worn more than it takes to try it on.</p>
      <p>Neither of these covers engraved watches, because they are made for you.</p>
    </ContentSection>

    <ContentSection heading="If something is wrong">
      <p>
        Every watch has a {{ STORE.warrantyYears }}-year warranty. The <NuxtLink
          to="/help/warranty"
          class="underline underline-offset-4"
        >warranty page</NuxtLink> says what it covers. Engraved watches are included.
      </p>
      <p>The warranty is on top of your rights in law, not instead of them. If what you bought is faulty or not as described, you may be entitled to a repair, a replacement or a refund, and we pay for the return.</p>
    </ContentSection>

    <ContentSection heading="Our responsibility">
      <p>We are responsible for loss you suffer because we broke these terms, if that loss was a foreseeable result. Nothing here limits our liability where the law does not allow it, such as for death or injury caused by our negligence, or for fraud.</p>
    </ContentSection>

    <ContentSection heading="Which law applies">
      <p>These terms are governed by the law of Nigeria. If you are a consumer living somewhere else, you keep the protection of your own country’s consumer law and can go to court there.</p>
    </ContentSection>
  </ContentArticle>
</template>
