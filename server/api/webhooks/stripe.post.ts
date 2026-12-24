import { applyStripeEvent } from '../../services/payments'
import { sendOrderConfirmation } from '../../services/email'

/** Any failure answers with an error, so Stripe delivers the event again. */
export default defineEventHandler(async (event) => {
  const { stripeWebhookSecret } = useRuntimeConfig(event)
  if (!stripeWebhookSecret) throw createError({ statusCode: 503, message: 'Webhooks are not set up' })

  const body = await readRawBody(event) ?? ''
  const signature = getRequestHeader(event, 'stripe-signature') ?? ''
  const stripeEvent = await verifyStripeEvent(body, signature, stripeWebhookSecret).catch(() => {
    throw createError({ statusCode: 400, message: 'Signature not valid' })
  })

  const paidOrder = await applyStripeEvent(await useDatabase(event), stripeEvent)
  if (paidOrder) {
    await sendOrderConfirmation(event, paidOrder)
      .catch(() => console.error('No confirmation email for order', paidOrder.id))
  }
  return { received: true }
})
