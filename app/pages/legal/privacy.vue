<script setup lang="ts">
const COMPANIES = [
  { name: 'Stripe', job: 'Takes your payment. It receives your email, what you ordered and any engraving. It also has your card details, which never reach us.' },
  { name: 'Neon', job: 'Runs the database where orders and accounts are stored.' },
  { name: 'Cloudflare', job: 'Runs this website and protects it from abuse, so it handles your IP address.' },
  { name: 'Resend', job: 'Delivers our emails to you.' },
  { name: 'The courier', job: 'Gets the name, address and phone number on the parcel.' }
]

useSeoMeta({
  title: 'Privacy',
  description: 'What Ogè stores about you, why, who else handles it, and how to have it deleted.'
})
</script>

<template>
  <ContentArticle
    notice="Draft: to be reviewed before the store opens."
    title="Privacy"
    lead="We keep what we need to sell you a watch and get it to the right door. We do not run analytics or adverts on this site, and we do not sell your details."
  >
    <ContentSection heading="What we store">
      <p><strong>If you order:</strong> your email, the name, address and phone number for delivery, what you bought, any engraving and gift note, and whether it was paid for. We save this when you go on to payment, even if you do not finish.</p>
      <p><strong>If you make an account:</strong> your name, your email and a scrambled version of your password. Each time you sign in we also record your IP address and browser, to keep the account safe.</p>
      <p><strong>If you join a list:</strong> your email, and which watch you are waiting for.</p>
    </ContentSection>

    <ContentSection heading="Why we may use it">
      <p>We need order and account details to carry out our contract with you. We keep payment records because the law asks us to. We use IP addresses to stop abuse, which is in our interest and yours. We send news only if you signed up for it, and you can change your mind at any time.</p>
    </ContentSection>

    <ContentSection heading="On your phone or computer">
      <p>Your bag stays in your own browser until you check out. What you type at checkout is kept in that tab until you close it. Shop pages and pictures you have seen are kept too, so they open faster and without signal.</p>
      <p>We set one cookie, and only when you sign in. It keeps you signed in. Stripe sets its own cookies on its payment page.</p>
    </ContentSection>

    <ContentSection heading="Who else handles it">
      <dl class="border-t border-ink">
        <div
          v-for="company in COMPANIES"
          :key="company.name"
          class="border-b border-line py-4"
        >
          <dt class="display text-subhead">
            {{ company.name }}
          </dt>
          <dd class="mt-1">
            {{ company.job }}
          </dd>
        </div>
      </dl>
      <p>Some of these companies store data outside Nigeria, the UK and the EU. Where the law asks for extra protection when data crosses a border, we rely on the contract terms approved for it.</p>
    </ContentSection>

    <ContentSection heading="If it is a gift">
      <p>You give us somebody else’s name, address and phone number. We use them to deliver the watch and to sort out any problem with it. We do not add them to any list.</p>
    </ContentSection>

    <ContentSection heading="How long we keep it">
      <p>Orders are kept for as long as tax and consumer law requires. Accounts are kept until you ask us to close them, and list sign-ups until you ask to leave.</p>
    </ContentSection>

    <ContentSection heading="Your rights">
      <p>You can ask for a copy of what we hold, have it corrected or deleted, object to how we use it, or ask for it in a form you can take elsewhere. These rights come from the Nigeria Data Protection Act 2023, and from the GDPR if you are in the UK or EU. There are orders we must keep by law, and we will tell you if yours is one.</p>
      <p>To ask, reply to any email from us. If you are not happy with the answer, you can complain to the Nigeria Data Protection Commission, the Information Commissioner’s Office in the UK, or the data protection authority in your EU country.</p>
    </ContentSection>
  </ContentArticle>
</template>
