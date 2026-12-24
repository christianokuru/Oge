import type { OrderView } from '#shared/types/order'

/** Stripe tells us about a payment separately from sending the customer back, usually within seconds. */
const WAITS_IN_SECONDS = [1, 2, 3, 4, 5, 6, 8, 10, 10, 10]

/** Checks a pending order less and less often, then stops. */
export function usePaymentWatch(order: Ref<OrderView | undefined>, token: string) {
  const gaveUp = ref(false)
  let left = false

  async function check() {
    gaveUp.value = false
    for (const seconds of WAITS_IN_SECONDS) {
      await new Promise(resolve => setTimeout(resolve, seconds * 1000))
      if (left) return
      // One lost request on a weak signal should not wipe the page.
      order.value = await $fetch<OrderView>(`/api/orders/${token}`).catch(() => order.value)
      if (order.value?.status !== 'pending') return
    }
    gaveUp.value = true
  }

  onUnmounted(() => {
    left = true
  })

  return { gaveUp, check }
}
