/** Joins the news list, or the restock list when a product slug is given. */
export function useSubscribe(productSlug?: string) {
  const email = ref('')
  const state = ref<'idle' | 'sending' | 'done'>('idle')
  const message = ref('')

  async function subscribe() {
    state.value = 'sending'
    message.value = ''
    try {
      await $fetch('/api/subscribe', { method: 'POST', body: { email: email.value, productSlug } })
      state.value = 'done'
    } catch (error) {
      state.value = 'idle'
      message.value = errorMessage(error, 'That did not send. Check your connection and try again.')
    }
  }

  return { email, state, message, subscribe }
}
