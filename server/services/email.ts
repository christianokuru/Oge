import { and, eq, isNull } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { formatMoney } from '#shared/utils/money'
import { orderNumber } from '#shared/utils/order'
import { productPath } from '#shared/utils/paths'
import { DELIVERY_ZONES, type DeliveryZone } from '#shared/utils/store'
import { subscribers, type orders, type products } from '../database/schema'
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

  sendEmails(event, [composeEmail({
    to: order.email,
    subject: `Your order ${orderNumber(order.number)} is confirmed`,
    paragraphs: [
      `Thank you, ${order.recipient}. We have your payment and will start packing.`,
      itemLines.join('\n'),
      costs.join('\n'),
      `Delivery takes ${DELIVERY_ZONES[order.zone as DeliveryZone].estimate}. We will write again when it is on its way.`
    ],
    link: orderLink(event, order)
  })])
}

export function sendShippedEmail(event: H3Event, order: OrderRow) {
  sendEmails(event, [composeEmail({
    to: order.email,
    subject: `Your order ${orderNumber(order.number)} is on its way`,
    paragraphs: [
      `Hello ${order.recipient}. Your order has left us and is with the courier.`,
      `Delivery takes ${DELIVERY_ZONES[order.zone as DeliveryZone].estimate}. The courier may call ${order.phone} before they arrive.`,
      ...(order.trackingUrl ? [`Track the parcel: ${order.trackingUrl}`] : [])
    ],
    link: orderLink(event, order)
  })])
}

/** Tells everyone waiting for this product, once each. Safe to call again. */
export async function notifyRestock(event: H3Event, product: ProductRow) {
  const database = await useDatabase(event)
  const waiting = await database.update(subscribers)
    .set({ notifiedAt: new Date() })
    .where(and(eq(subscribers.productId, product.id), isNull(subscribers.notifiedAt)))
    .returning({ email: subscribers.email })

  const { siteUrl } = useRuntimeConfig(event).public
  const title = `${product.name}, ${product.colour}`

  sendEmails(event, waiting.map(({ email }) => composeEmail({
    to: email,
    subject: `${title} is back`,
    paragraphs: [
      `You asked us to tell you when ${title} was back. It is.`,
      'This is the only email you will get about it.'
    ],
    link: { label: 'See it', url: `${siteUrl}${productPath(product)}` }
  })))
}

function orderLink(event: H3Event, order: OrderRow) {
  return { label: 'See your order', url: `${useRuntimeConfig(event).public.siteUrl}/orders/${order.token}` }
}
