import type { Quote } from '#shared/types/order'

const SETTLE_MS = 200

/** Keeps a server-priced quote in step with the bag. Only the newest request may answer. */
export function useQuote() {
  const { lines, quoteInput, ready } = useBag()
  const quote = shallowRef<Quote | null>(null)
  const pending = ref(true)
  const failure = ref('')
  let request: AbortController | undefined
  let timer: ReturnType<typeof setTimeout> | undefined

  function cancel() {
    clearTimeout(timer)
    request?.abort()
  }

  async function load() {
    cancel()
    const current = request = new AbortController()
    pending.value = true
    failure.value = ''
    try {
      quote.value = await $fetch<Quote>('/api/cart/quote', {
        method: 'POST',
        body: quoteInput.value,
        signal: current.signal
      })
    } catch (error) {
      if (current.signal.aborted) return
      failure.value = errorMessage(error, 'We could not work out your total. Check your connection and try again.')
    }
    pending.value = false
  }

  function schedule() {
    cancel()
    if (!ready.value || !lines.value.length) return
    pending.value = true
    timer = setTimeout(load, quote.value ? SETTLE_MS : 0)
  }

  onMounted(() => watch([quoteInput, ready], schedule, { immediate: true }))
  onUnmounted(cancel)

  return { quote, pending, failure, retry: load }
}
