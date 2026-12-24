import { and, eq, inArray, isNull } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { formatMoney } from '#shared/utils/money'
import { orderNumber } from '#shared/utils/order'
import { productPath } from '#shared/utils/paths'
import { DELIVERY_ZONES, type DeliveryZone } from '#shared/utils/store'
import { subscribers, type orders, type products } from '../database/schema'
import type { Database } from '../utils/db'
import type { Email } from '../utils/email'
import { getOrderItems } from './orders'

type OrderRow = typeof orders.$inferSelect
type ProductRow = typeof products.$inferSelect

export async function sendOrderConfirmation(event: H3Event, order: OrderRow) {
  const items = await getOrderItems(await useDatabase(event), order.id)
  const money = (amount: number) => formatMoney(amount, order.currency)

  const itemLines = items.map(({ quantity, name, colour, engraving, unitPrice, engravingPrice }) => {
    const detail = engraving ? `, engraved "${engraving}"` : ''
    return `${quantity} x ${name}, ${colour}${detail}: ${money((unitPrice + engravingPrice) * quantity)}`
  })
  const costs = [
    order.giftBox ? `Gift box: ${money(order.giftBox)}` : '',
    `Delivery: ${money(order.delivery)}`,
    `Total paid: ${money(order.total)}`
  ].filter(Boolean)

  runInBackground(event, sendEmails(event, [composeEmail({
    to: order.email,
    subject: `Your order ${orderNumber(order.number)} is confirmed`,
    paragraphs: [
      'Thank you. We have your payment and will start packing.',
      itemLines.join('\n'),
      costs.join('\n'),
      `It is going to ${order.recipient}. Delivery takes ${DELIVERY_ZONES[order.zone as DeliveryZone].estimate}. We will write again when it is on its way.`
    ],
    link: orderLink(event, order)
  })]))
}

export function sendShippedEmail(event: H3Event, order: OrderRow) {
  runInBackground(event, sendEmails(event, [composeEmail({
    to: order.email,
    subject: `Your order ${orderNumber(order.number)} is on its way`,
    paragraphs: [
      `Your order has left us and is with the courier, going to ${order.recipient}.`,
      `Delivery takes ${DELIVERY_ZONES[order.zone as DeliveryZone].estimate}. The courier may call ${order.phone} before they arrive.`,
      ...(order.trackingUrl ? [`Track the parcel: ${order.trackingUrl}`] : [])
    ],
    link: orderLink(event, order)
  })]))
}

/** Tells everyone waiting for this product, once each. Anyone it could not reach stays on the list. */
export async function notifyRestock(event: H3Event, product: ProductRow) {
  if (!emailIsSetUp(event)) return
  const database = await useDatabase(event)
  const waiting = await database.update(subscribers)
    .set({ notifiedAt: new Date() })
    .where(and(eq(subscribers.productId, product.id), isNull(subscribers.notifiedAt)))
    .returning({ email: subscribers.email })

  const emails = waiting.map(({ email }) => restockEmail(event, product, email))
  runInBackground(event, sendEmails(event, emails).then(unsent => keepWaiting(database, product.id, unsent)))
}

async function keepWaiting(database: Database, productId: string, unsent: Email[]) {
  if (!unsent.length) return
  await database.update(subscribers)
    .set({ notifiedAt: null })
    .where(and(eq(subscribers.productId, productId), inArray(subscribers.email, unsent.map(email => email.to))))
}

function restockEmail(event: H3Event, product: ProductRow, to: string) {
  const title = `${product.name}, ${product.colour}`
  return composeEmail({
    to,
    subject: `${title} is back`,
    paragraphs: [
      `You asked us to tell you when ${title} was back. It is.`,
      'This is the only email you will get about it.'
    ],
    link: { label: 'See it', url: `${useRuntimeConfig(event).public.siteUrl}${productPath(product)}` }
  })
}

function orderLink(event: H3Event, order: OrderRow) {
  return { label: 'See your order', url: `${useRuntimeConfig(event).public.siteUrl}/orders/${order.token}` }
}
