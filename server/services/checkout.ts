import { eq } from 'drizzle-orm'
import type Stripe from 'stripe'
import type { CheckoutOrder } from '#shared/schemas/checkout'
import type { PricedLine, Quote } from '#shared/types/order'
import { DELIVERY_ZONES, type DeliveryZone } from '#shared/utils/store'
import { orderItems, orders } from '../database/schema'
import type { Database } from '../utils/db'

type OrderRow = typeof orders.$inferSelect

/** Stripe's minimum is 30 minutes. The extra one covers clock differences and retries. */
const SESSION_MINUTES = 31

interface Checkout {
  database: Database
  stripe: Stripe
  siteUrl: string
}

/** Saves a pending order and returns the Stripe page where the customer pays for it. */
export async function startCheckout(
  { database, stripe, siteUrl }: Checkout, input: CheckoutOrder, quote: Quote, userId?: string
): Promise<string> {
  const order = await createPendingOrder(database, input, quote, userId)
  try {
    const session = await stripe.checkout.sessions.create(
      sessionParams(order, quote, siteUrl),
      { idempotencyKey: `checkout-${order.id}` }
    )
    await database.update(orders).set({ stripeSessionId: session.id }).where(eq(orders.id, order.id))
    return session.url!
  } catch (error) {
    await database.delete(orders).where(eq(orders.id, order.id))
    throw error
  }
}

function createPendingOrder(database: Database, input: CheckoutOrder, quote: Quote, userId?: string) {
  const { lines: _lines, giftBox: _giftBox, ...delivery } = input
  const { currency, subtotal, giftBox, delivery: deliveryPrice, total } = quote

  return database.transaction(async (tx) => {
    const [order] = await tx.insert(orders).values({
      ...delivery,
      userId,
      token: randomToken(),
      currency,
      subtotal,
      giftBox,
      delivery: deliveryPrice,
      total
    }).returning()

    await tx.insert(orderItems).values(quote.lines.map(line => ({
      orderId: order!.id,
      productId: line.productId,
      name: line.name,
      colour: line.colour,
      image: line.image,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      engraving: line.engraving,
      engravingPrice: line.engravingPrice
    })))
    return order!
  })
}

const randomToken = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64url')

function sessionParams(order: OrderRow, quote: Quote, siteUrl: string): Stripe.Checkout.SessionCreateParams {
  // Copied to the charge too, so a refund event can name its order.
  const metadata = { orderId: order.id }
  const item = (name: string, amount: number, quantity = 1, image?: string) => ({
    quantity,
    price_data: {
      currency: quote.currency,
      unit_amount: amount,
      product_data: { name, images: image ? [`${siteUrl}${image}-960.webp`] : undefined }
    }
  })
  const lineItems = (line: PricedLine) => [
    item(`${line.name}, ${line.colour}`, line.unitPrice, line.quantity, line.image.base),
    ...(line.engraving ? [item(`Engraving: ${line.engraving}`, line.engravingPrice, line.quantity)] : [])
  ]

  return {
    mode: 'payment',
    locale: 'auto',
    customer_email: order.email,
    client_reference_id: order.id,
    metadata,
    payment_intent_data: { metadata },
    line_items: [
      ...quote.lines.flatMap(lineItems),
      ...(quote.giftBox ? [item('Gift box', quote.giftBox)] : []),
      item(`Delivery: ${DELIVERY_ZONES[order.zone as DeliveryZone].label}`, quote.delivery)
    ],
    success_url: `${siteUrl}/orders/${order.token}?placed=1`,
    cancel_url: `${siteUrl}/checkout`,
    expires_at: Math.floor(Date.now() / 1000) + SESSION_MINUTES * 60
  }
}
