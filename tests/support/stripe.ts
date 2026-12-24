import Stripe from 'stripe'
import type { orders } from '../../server/database/schema'
import { post } from './app'
import { config } from './nitro'

type OrderRow = typeof orders.$inferSelect

let sequence = 0
const nextId = () => `evt_${++sequence}`

export function sessionEvent(type: string, order: OrderRow, session: Record<string, unknown> = {}) {
  return {
    id: nextId(),
    object: 'event',
    type,
    data: {
      object: {
        id: order.stripeSessionId,
        object: 'checkout.session',
        payment_status: 'paid',
        amount_total: order.total,
        currency: order.currency,
        payment_intent: `pi_${order.id}`,
        client_reference_id: order.id,
        metadata: { orderId: order.id },
        ...session
      }
    }
  }
}

export const paidEvent = (order: OrderRow, session?: Record<string, unknown>) =>
  sessionEvent('checkout.session.completed', order, session)

export const refundEvent = (order: OrderRow, refunded: boolean) => ({
  id: nextId(),
  object: 'event',
  type: 'charge.refunded',
  data: { object: { id: 'ch_1', object: 'charge', refunded, metadata: { orderId: order.id } } }
})

export async function deliver(event: object, secret = config.stripeWebhookSecret) {
  const payload = JSON.stringify(event)
  const signature = await Stripe.webhooks.generateTestHeaderStringAsync({ payload, secret })
  return post('/api/webhooks/stripe', payload, { 'stripe-signature': signature })
}
