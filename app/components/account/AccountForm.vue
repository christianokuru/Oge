<script setup lang="ts">
import { z } from 'zod'
import type { Form, FormSubmitEvent } from '@nuxt/ui'

const { isNew = false } = defineProps<{ isNew?: boolean }>()

const schema = z.object({
  name: isNew ? z.string().trim().min(1, 'Enter your name') : z.string(),
  email: z.email('Enter a valid email'),
  password: z.string().min(isNew ? 10 : 1, isNew ? 'Use at least 10 characters' : 'Enter your password')
})
type Credentials = z.output<typeof schema>

const credentials = reactive<Credentials>({ name: '', email: '', password: '' })
const form = useTemplateRef<Form<typeof schema>>('form')
const showPassword = ref(false)
const problem = ref('')
const { next } = useRoute().query

/** Only paths on this site, so a crafted link cannot send someone elsewhere after signing in. */
const destination = typeof next === 'string' && /^\/(?![/\\])/.test(next) ? next : '/account'

const MESSAGES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'That email and password do not match.',
  USER_ALREADY_EXISTS: 'There is already an account with this email. Sign in instead.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'There is already an account with this email. Sign in instead.'
}

async function submit({ data }: FormSubmitEvent<Credentials>) {
  problem.value = ''
  const { error } = isNew ? await authClient.signUp.email(data) : await authClient.signIn.email(data)
  if (!error) {
    forgetSession()
    return navigateTo(destination)
  }
  if (error.status === 429) problem.value = 'Too many tries. Wait a minute, then try again.'
  else problem.value = MESSAGES[error.code ?? ''] ?? 'That did not go through. Check your connection and try again.'
}
</script>

<template>
  <UForm
    ref="form"
    v-slot="{ loading }"
    :schema="schema"
    :state="credentials"
    class="grid gap-5"
    @input="clearErrorOnInput(form, $event)"
    @submit="submit"
  >
    <UFormField
      v-if="isNew"
      size="xl"
      name="name"
      label="Your name"
    >
      <UInput
        v-model="credentials.name"
        autocomplete="name"
      />
    </UFormField>
    <UFormField
      size="xl"
      name="email"
      label="Email"
    >
      <UInput
        v-model="credentials.email"
        type="email"
        autocomplete="username"
      />
    </UFormField>
    <UFormField
      size="xl"
      name="password"
      label="Password"
      :help="isNew ? 'At least 10 characters' : undefined"
    >
      <UInput
        v-model="credentials.password"
        :type="showPassword ? 'text' : 'password'"
        :autocomplete="isNew ? 'new-password' : 'current-password'"
        :ui="{ base: 'pe-20' }"
      >
        <button
          type="button"
          class="absolute inset-y-0 right-0 min-w-16 px-3 underline underline-offset-4"
          :aria-label="showPassword ? 'Hide password' : 'Show password'"
          @click="showPassword = !showPassword"
        >
          {{ showPassword ? 'Hide' : 'Show' }}
        </button>
      </UInput>
    </UFormField>
    <p
      v-if="problem"
      role="alert"
      class="border-l-4 border-alert pl-4"
    >
      {{ problem }}
    </p>
    <UButton
      type="submit"
      block
      :disabled="loading"
    >
      {{ loading ? 'One moment' : isNew ? 'Create account' : 'Sign in' }}
    </UButton>
  </UForm>
</template>
