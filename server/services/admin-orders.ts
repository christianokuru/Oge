import { and, asc, desc, eq, ilike, inArray, or } from 'drizzle-orm'
import type { OrderFilter } from '#shared/schemas/admin'
import type { AdminOrder, AdminOrderPage, AdminOrderRow } from '#shared/types/admin'
import { productTitle } from '#shared/utils/title'
import { orderItems, orders } from '../database/schema'
import type { Database } from '../utils/db'
import { getOrderItems } from './orders'

const PAGE_SIZE = 25
const MAX_ORDER_NUMBER = 2_147_483_647

/** Paid and refund-due orders are work queues, so the longest wait comes first. */
const QUEUES = ['paid', 'refund_due']

export async function listOrders(database: Database, filter: OrderFilter, limit = PAGE_SIZE): Promise<AdminOrderPage> {
  const oldestFirst = filter.status && QUEUES.includes(filter.status)
  const rows = await database.select().from(orders)
    .where(and(
      filter.status && eq(orders.status, filter.status),
      filter.search ? matches(filter.search) : undefined
    ))
    .orderBy(oldestFirst ? asc(orders.number) : desc(orders.number))
    .limit(limit + 1)
    .offset((filter.page - 1) * limit)

  const page = rows.slice(0, limit)
  return {
    orders: await describe(database, page),
    page: filter.page,
    hasMore: rows.length > limit
  }
}

function matches(search: string) {
  const pattern = `%${search.replace(/[\\%_]/g, '\\$&')}%`
  const number = Number(search.replace(/^(#|og-?)/i, ''))
  const isNumber = Number.isInteger(number) && number > 0 && number <= MAX_ORDER_NUMBER
  return or(
    ilike(orders.email, pattern),
    ilike(orders.recipient, pattern),
    isNumber ? eq(orders.number, number) : undefined
  )
}

async function describe(database: Database, rows: (typeof orders.$inferSelect)[]): Promise<AdminOrderRow[]> {
  if (!rows.length) return []
  const items = await database.select().from(orderItems)
    .where(inArray(orderItems.orderId, rows.map(row => row.id)))

  return rows.map((row) => {
    const own = items.filter(item => item.orderId === row.id)
    return {
      id: row.id,
      number: row.number,
      status: row.status,
      recipient: row.recipient,
      city: row.city,
      country: row.country,
      total: row.total,
      currency: row.currency,
      placedAt: row.createdAt.toISOString(),
      contents: own
        .map(item => `${item.quantity > 1 ? `${item.quantity} ` : ''}${productTitle(item)}`)
        .join(', '),
      personal: row.giftBox > 0 || !!row.giftNote || own.some(item => item.engraving)
    }
  })
}

export async function getOrder(database: Database, id: string, stripeDashboard: string): Promise<AdminOrder | null> {
  const [row] = await database.select().from(orders).where(eq(orders.id, id))
  if (!row) return null

  // The customer's secret link and Stripe session stay on the server.
  const { token, userId, stripeSessionId, stripePaymentIntent, createdAt, updatedAt, paidAt, ...order } = row
  return {
    ...order,
    placedAt: createdAt.toISOString(),
    paidAt: paidAt?.toISOString() ?? null,
    items: await getOrderItems(database, id),
    paymentUrl: stripePaymentIntent && `${stripeDashboard}/payments/${stripePaymentIntent}`
  }
}

/** The status in the WHERE clause is what stops two people, or a refund, racing this. */
export async function markShipped(database: Database, id: string, trackingUrl: string | null) {
  const [order] = await database.update(orders)
    .set({ status: 'shipped', trackingUrl })
    .where(and(eq(orders.id, id), eq(orders.status, 'paid')))
    .returning()
  return order
}

export async function markDelivered(database: Database, id: string) {
  const [order] = await database.update(orders)
    .set({ status: 'delivered' })
    .where(and(eq(orders.id, id), eq(orders.status, 'shipped')))
    .returning({ id: orders.id })
  return order
}
