import { drizzle } from 'drizzle-orm/node-postgres'
import { eq } from 'drizzle-orm'
import * as schema from '../../server/database/schema'

export const database = drizzle(process.env.DATABASE_URL!, { schema })

type NewProduct = typeof schema.products.$inferInsert
type NewOrder = typeof schema.orders.$inferInsert

export const buildProduct = (values: Partial<NewProduct> & { slug: string }): NewProduct => ({
  kind: 'watch',
  family: 'marina',
  name: 'Marina',
  colour: 'Lagoon',
  tagline: 'Test',
  story: 'Test',
  price: 24000,
  currency: 'usd',
  stock: 5,
  field: '#F0A58F',
  fieldText: 'ink',
  images: [{ base: '/images/products/marina-lagoon/front', alt: 'Marina' }],
  specs: [],
  engravable: true,
  ...values
})

export async function reset() {
  await database.execute('truncate products, orders, order_items, webhook_events, subscribers, "user", rate_limit cascade')
}

export async function addProduct(values: Partial<NewProduct> & { slug: string }) {
  const [product] = await database.insert(schema.products).values(buildProduct(values)).returning()
  return product!
}

let sequence = 0

/** A pending order whose Stripe session is open. */
export async function addOrder(
  items: { product: typeof schema.products.$inferSelect, quantity: number, engraving?: string }[],
  values: Partial<NewOrder> = {}
) {
  const reference = `test_${++sequence}`
  const [order] = await database.insert(schema.orders).values({
    token: `token_${reference}`,
    stripeSessionId: `cs_${reference}`,
    email: 'ada@example.com',
    phone: '+234 800 000 0000',
    recipient: 'Ada Obi',
    line1: '1 Marina Road',
    city: 'Lagos',
    country: 'NG',
    zone: 'lagos',
    currency: 'usd',
    subtotal: 24000,
    giftBox: 0,
    delivery: 800,
    total: 24800,
    ...values
  }).returning()
  await database.insert(schema.orderItems).values(items.map(({ product, quantity, engraving }) => ({
    orderId: order!.id,
    productId: product.id,
    name: product.name,
    colour: product.colour,
    image: product.images[0]!,
    quantity,
    unitPrice: product.price,
    engraving
  })))
  return order!
}

export async function stockOf(productId: string) {
  const product = await database.query.products.findFirst({ where: eq(schema.products.id, productId) })
  return product!.stock
}

export async function statusOf(orderId: string) {
  const order = await database.query.orders.findFirst({ where: eq(schema.orders.id, orderId) })
  return order!.status
}
