import { and, count, eq, gte, inArray, sum } from 'drizzle-orm'
import type { AdminOverview, Takings } from '#shared/types/admin'
import { STORE } from '#shared/utils/store'
import { orders } from '../database/schema'
import type { Database } from '../utils/db'
import { listOrders } from './admin-orders'
import { listAdminProducts } from './admin-products'
import { LOW_STOCK } from './catalogue'

const DAY = 86_400_000
const QUEUE_PREVIEW = 5

/** One connection runs one query at a time, so these are awaited in turn. */
export async function getOverview(database: Database): Promise<AdminOverview> {
  const toShip = await queue(database, 'paid')
  const refundsDue = await queue(database, 'refund_due')
  const products = await listAdminProducts(database)
  return {
    toShip,
    refundsDue,
    lowStock: products
      .filter(product => product.visible && product.stock <= LOW_STOCK)
      .sort((a, b) => a.stock - b.stock || b.waiting - a.waiting),
    week: await takings(database, 7),
    month: await takings(database, 30),
    currency: STORE.currency
  }
}

async function queue(database: Database, status: 'paid' | 'refund_due') {
  const { orders: oldest } = await listOrders(database, { status, page: 1 }, QUEUE_PREVIEW)
  return { count: await database.$count(orders, eq(orders.status, status)), orders: oldest }
}

/** Money kept. Refunded and refund-due orders were paid once, but are not takings. */
async function takings(database: Database, days: number): Promise<Takings> {
  const [row] = await database
    .select({ total: sum(orders.total).mapWith(Number), orders: count() })
    .from(orders)
    .where(and(
      inArray(orders.status, ['paid', 'shipped', 'delivered']),
      eq(orders.currency, STORE.currency),
      gte(orders.paidAt, new Date(Date.now() - days * DAY))
    ))
  return { total: row?.total ?? 0, orders: row?.orders ?? 0 }
}
