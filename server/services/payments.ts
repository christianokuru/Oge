import { and, asc, eq, gte, sql, sum, TransactionRollbackError } from 'drizzle-orm'
import type Stripe from 'stripe'
import { z } from 'zod'
import { orderItems, orders, products, webhookEvents } from '../database/schema'
import type { Database } from '../utils/db'

type Transaction = Parameters<Parameters<Database['transaction']>[0]>[0]
type OrderRow = typeof orders.$inferSelect

const orderReference = z.object({ orderId: z.uuid() })

/**
 * Applies a verified Stripe event once. Everything commits together, so a failure
 * leaves no trace and Stripe's next delivery starts clean.
 * Returns the order when this event is what paid for it.
 */
export function applyStripeEvent(database: Database, event: Stripe.Event): Promise<OrderRow | undefined> {
  return database.transaction(async (tx) => {
    const recorded = await tx.insert(webhookEvents)
      .values({ id: event.id, type: event.type })
      .onConflictDoNothing()
      .returning({ id: webhookEvents.id })
    if (!recorded.length) return

    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded':
        return recordPayment(tx, event.data.object)
      case 'checkout.session.async_payment_failed':
      case 'checkout.session.expired':
        return cancelPending(tx, event.data.object)
      case 'charge.refunded':
        return recordRefund(tx, event.data.object)
    }
  })
}

/** Locked until the transaction ends, so two events for one order take turns. */
async function lockOrder(tx: Transaction, metadata: Stripe.Metadata | null): Promise<OrderRow | undefined> {
  const reference = orderReference.safeParse(metadata)
  if (!reference.success) return
  const [order] = await tx.select().from(orders).where(eq(orders.id, reference.data.orderId)).for('update')
  return order
}

async function recordPayment(tx: Transaction, session: Stripe.Checkout.Session): Promise<OrderRow | undefined> {
  // Bank transfers and similar complete unpaid; async_payment_succeeded follows.
  if (session.payment_status !== 'paid') return

  const order = await lockOrder(tx, session.metadata)
  if (!order || order.stripeSessionId !== session.id) {
    console.error('Paid Stripe session matches no order', session.id)
    return
  }
  if (order.status !== 'pending' && order.status !== 'cancelled') return

  const amountMatches = session.amount_total === order.total && session.currency === order.currency
  if (!amountMatches) console.error('Paid amount differs from the order', order.id, session.id)

  // Money has arrived. If the order cannot go ahead, staff must give it back.
  const canFulfil = amountMatches && order.status === 'pending' && await takeStock(tx, order.id)
  const [updated] = await tx.update(orders).set({
    status: canFulfil ? 'paid' : 'refund_due',
    paidAt: new Date(),
    stripePaymentIntent: paymentIntentId(session)
  }).where(eq(orders.id, order.id)).returning()
  return canFulfil ? updated : undefined
}

/** Takes every item or none. False when any product has too few left. */
async function takeStock(tx: Transaction, orderId: string): Promise<boolean> {
  const needed = await tx
    .select({ productId: orderItems.productId, quantity: sum(orderItems.quantity).mapWith(Number) })
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .groupBy(orderItems.productId)
    // One order for every transaction, so two checkouts cannot deadlock.
    .orderBy(asc(orderItems.productId))

  try {
    await tx.transaction(async (attempt) => {
      for (const { productId, quantity } of needed) {
        const taken = await attempt.update(products)
          .set({ stock: sql`${products.stock} - ${quantity}` })
          .where(and(eq(products.id, productId), gte(products.stock, quantity)))
          .returning({ id: products.id })
        if (!taken.length) attempt.rollback()
      }
    })
    return true
  } catch (error) {
    if (error instanceof TransactionRollbackError) return false
    throw error
  }
}

async function cancelPending(tx: Transaction, session: Stripe.Checkout.Session): Promise<undefined> {
  await tx.update(orders)
    .set({ status: 'cancelled' })
    .where(and(eq(orders.stripeSessionId, session.id), eq(orders.status, 'pending')))
}

/** Partial refunds leave the order as it is. Returned watches are restocked by hand. */
async function recordRefund(tx: Transaction, charge: Stripe.Charge): Promise<undefined> {
  if (!charge.refunded) return
  const order = await lockOrder(tx, charge.metadata)
  if (!order) {
    console.error('Refunded charge matches no order', charge.id)
    return
  }
  await tx.update(orders).set({ status: 'refunded' }).where(eq(orders.id, order.id))
}

function paymentIntentId({ payment_intent: intent }: Stripe.Checkout.Session) {
  return typeof intent === 'string' ? intent : intent?.id
}
