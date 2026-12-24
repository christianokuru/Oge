import { sql } from 'drizzle-orm'
import { boolean, char, check, index, integer, jsonb, pgEnum, pgTable, serial, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core'
import type { ProductImage, ProductSpec } from '../../../shared/types/product'
import { user } from './auth'

const createdAt = timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
const updatedAt = timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date())

export const productKind = pgEnum('product_kind', ['watch', 'strap'])
export const orderStatus = pgEnum('order_status', [
  'pending', 'paid', 'shipped', 'delivered', 'refund_due', 'refunded', 'cancelled'
])

/** One row per colour. Colours of the same watch share a `family`. */
export const products = pgTable('products', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  kind: productKind('kind').notNull(),
  family: text('family').notNull(),
  name: text('name').notNull(),
  colour: text('colour').notNull(),
  tagline: text('tagline').notNull(),
  story: text('story').notNull(),
  price: integer('price').notNull(),
  currency: char('currency', { length: 3 }).notNull(),
  stock: integer('stock').notNull().default(0),
  field: char('field', { length: 7 }).notNull(),
  fieldText: text('field_text', { enum: ['ink', 'paper'] }).notNull(),
  images: jsonb('images').$type<ProductImage[]>().notNull(),
  specs: jsonb('specs').$type<ProductSpec[]>().notNull(),
  engravable: boolean('engravable').notNull().default(false),
  visible: boolean('visible').notNull().default(true),
  position: integer('position').notNull().default(0),
  createdAt,
  updatedAt
}, table => [
  index('products_listing').on(table.visible, table.kind, table.position),
  check('products_stock_not_negative', sql`${table.stock} >= 0`),
  check('products_price_positive', sql`${table.price} > 0`)
])

export const orders = pgTable('orders', {
  id: uuid('id').primaryKey().defaultRandom(),
  number: serial('number').notNull().unique(),
  /** Secret in the customer's order link, so guests can follow an order. */
  token: text('token').notNull().unique(),
  userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
  status: orderStatus('status').notNull().default('pending'),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  recipient: text('recipient').notNull(),
  line1: text('line1').notNull(),
  line2: text('line2'),
  city: text('city').notNull(),
  region: text('region'),
  postcode: text('postcode'),
  country: char('country', { length: 2 }).notNull(),
  zone: text('zone').notNull(),
  giftNote: text('gift_note'),
  currency: char('currency', { length: 3 }).notNull(),
  subtotal: integer('subtotal').notNull(),
  giftBox: integer('gift_box').notNull(),
  delivery: integer('delivery').notNull(),
  total: integer('total').notNull(),
  stripeSessionId: text('stripe_session_id').unique(),
  stripePaymentIntent: text('stripe_payment_intent'),
  trackingUrl: text('tracking_url'),
  paidAt: timestamp('paid_at', { withTimezone: true }),
  createdAt,
  updatedAt
}, table => [
  index('orders_by_status').on(table.status, table.createdAt),
  index('orders_by_user').on(table.userId, table.createdAt),
  check('orders_total_not_negative', sql`${table.total} >= 0`)
])

/** Name, image and price are copied so later catalogue edits never change a past order. */
export const orderItems = pgTable('order_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  orderId: uuid('order_id').notNull().references(() => orders.id, { onDelete: 'cascade' }),
  productId: uuid('product_id').notNull().references(() => products.id),
  name: text('name').notNull(),
  colour: text('colour').notNull(),
  image: jsonb('image').$type<ProductImage>().notNull(),
  quantity: integer('quantity').notNull(),
  unitPrice: integer('unit_price').notNull(),
  engraving: text('engraving'),
  engravingPrice: integer('engraving_price').notNull().default(0)
}, table => [
  index('order_items_by_order').on(table.orderId),
  check('order_items_quantity_positive', sql`${table.quantity} > 0`)
])

/** Stripe may deliver an event more than once. The primary key makes the second one a no-op. */
export const webhookEvents = pgTable('webhook_events', {
  id: text('id').primaryKey(),
  type: text('type').notNull(),
  createdAt
})

/** `productId` set: tell me when it is back. Null: general news. */
export const subscribers = pgTable('subscribers', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull(),
  productId: uuid('product_id').references(() => products.id, { onDelete: 'cascade' }),
  notifiedAt: timestamp('notified_at', { withTimezone: true }),
  createdAt
}, table => [
  unique('subscribers_once').on(table.email, table.productId).nullsNotDistinct(),
  index('subscribers_by_product').on(table.productId)
])
