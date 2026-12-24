import { and, desc, eq, isNotNull, isNull, or } from 'drizzle-orm'
import type { AccountOrder, OrderView } from '#shared/types/order'
import { orderNumber } from '#shared/utils/order'
import { DELIVERY_ZONES, type DeliveryZone } from '#shared/utils/store'
import { orderItems, orders, products } from '../database/schema'
import type { Database } from '../utils/db'

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' })

export function getOrderItems(database: Database, orderId: string) {
  return database.select({
    name: orderItems.name,
    colour: orderItems.colour,
    image: orderItems.image,
    field: products.field,
    kind: products.kind,
    quantity: orderItems.quantity,
    unitPrice: orderItems.unitPrice,
    engraving: orderItems.engraving,
    engravingPrice: orderItems.engravingPrice
  }).from(orderItems)
    .innerJoin(products, eq(products.id, orderItems.productId))
    .where(eq(orderItems.orderId, orderId))
}

export async function getOrderByToken(database: Database, token: string): Promise<OrderView | null> {
  const order = await database.query.orders.findFirst({ where: eq(orders.token, token) })
  if (!order) return null

  const { status, email, recipient, giftNote, trackingUrl, currency, subtotal, giftBox, delivery, total } = order
  return {
    number: orderNumber(order.number),
    status, email, recipient, giftNote, trackingUrl, currency, subtotal, giftBox, delivery, total,
    placedAt: order.createdAt.toISOString(),
    address: [
      order.line1,
      order.line2,
      [order.city, order.region, order.postcode].filter(Boolean).join(', '),
      countryNames.of(order.country)
    ].filter(line => !!line) as string[],
    claimed: order.userId !== null,
    deliveryEstimate: DELIVERY_ZONES[order.zone as DeliveryZone].estimate,
    items: await getOrderItems(database, order.id)
  }
}

/** Saves a guest order to an account. The check is in the update, so two people cannot both get it. */
export async function claimOrder(database: Database, token: string, userId: string): Promise<'claimed' | 'taken' | 'missing'> {
  const claimed = await database.update(orders)
    .set({ userId })
    .where(and(eq(orders.token, token), or(isNull(orders.userId), eq(orders.userId, userId))))
    .returning({ id: orders.id })
  if (claimed.length) return 'claimed'

  const order = await database.query.orders.findFirst({ columns: { id: true }, where: eq(orders.token, token) })
  return order ? 'taken' : 'missing'
}

/** Orders that were paid for, newest first. Abandoned checkouts are left out. */
export async function listAccountOrders(database: Database, userId: string): Promise<AccountOrder[]> {
  const rows = await database.select({
    order: orders,
    item: {
      name: orderItems.name,
      colour: orderItems.colour,
      image: orderItems.image,
      field: products.field,
      kind: products.kind,
      quantity: orderItems.quantity
    }
  }).from(orders)
    .innerJoin(orderItems, eq(orderItems.orderId, orders.id))
    .innerJoin(products, eq(products.id, orderItems.productId))
    .where(and(eq(orders.userId, userId), isNotNull(orders.paidAt)))
    .orderBy(desc(orders.createdAt))

  const list = new Map<string, AccountOrder>()
  for (const { order, item } of rows) {
    const { token, status, total, currency } = order
    const entry = list.get(token) ?? {
      token, status, total, currency,
      number: orderNumber(order.number),
      placedAt: order.createdAt.toISOString(),
      items: []
    }
    entry.items.push(item)
    list.set(token, entry)
  }
  return [...list.values()]
}
