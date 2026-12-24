<script setup lang="ts">
const { token, claimed } = defineProps<{ token: string, claimed: boolean }>()

const { data: session } = await useSession()
const path = `/orders/${token}`
const inAccount = ref(claimed)
const copied = ref(false)
const problem = ref('')

async function copyLink() {
  problem.value = ''
  try {
    await navigator.clipboard.writeText(window.location.origin + path)
    copied.value = true
  } catch {
    problem.value = 'Your browser would not copy it. Copy the address from the bar at the top instead.'
  }
}

async function claim() {
  problem.value = ''
  try {
    await $fetch(`/api${path}/claim`, { method: 'POST' })
    inAccount.value = true
  } catch (error) {
    problem.value = errorMessage(error, 'That did not save. Check your connection and try again.')
  }
}
</script>

<template>
  <section aria-labelledby="keep">
    <h2
      id="keep"
      class="display text-heading"
    >
      Keep this page
    </h2>
    <p class="mt-3">
      It always shows where your order is. Anyone with the link can open it, so share it with care.
    </p>
    <UButton
      variant="outline"
      class="mt-4"
      @click="copyLink"
    >
      <span aria-live="polite">{{ copied ? 'Link copied' : 'Copy the link' }}</span>
    </UButton>
    <p
      v-if="inAccount && session"
      class="mt-6"
    >
      It is also in <NuxtLink
        to="/account"
        class="font-medium underline underline-offset-4"
      >your account</NuxtLink>.
    </p>
    <template v-else-if="!inAccount">
      <p class="mt-6">
        {{ session ? 'You can also keep it with your other orders.' : 'With an account you can find it without the link.' }}
      </p>
      <button
        v-if="session"
        type="button"
        class="min-h-11 font-medium underline underline-offset-4"
        @click="claim"
      >
        Add it to your account
      </button>
      <p
        v-else
        class="flex gap-6"
      >
        <NuxtLink
          :to="{ path: '/account/create', query: { next: path } }"
          class="flex min-h-11 items-center font-medium underline underline-offset-4"
        >Create an account</NuxtLink>
        <NuxtLink
          :to="{ path: '/account/sign-in', query: { next: path } }"
          class="flex min-h-11 items-center font-medium underline underline-offset-4"
        >Sign in</NuxtLink>
      </p>
    </template>
    <p
      v-if="problem"
      role="alert"
      class="mt-3 border-l-4 border-alert pl-4"
    >
      {{ problem }}
    </p>
  </section>
</template>
