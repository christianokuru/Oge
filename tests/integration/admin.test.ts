import { eq } from 'drizzle-orm'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { orders, products, subscribers, user } from '../../server/database/schema'
import { adminRoutes } from '../support/admin'
import { post, request, signUp } from '../support/app'
import { backgroundWork } from '../support/plugins'
import { config } from '../support/nitro'
import { addOrder, addProduct, database, reset, statusOf, stockOf } from '../support/data'

beforeEach(async () => {
  await reset()
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})
afterAll(() => database.$client.end())

async function signUpAdmin() {
  const cookie = await signUp('staff@example.com')
  await database.update(user).set({ role: 'admin' }).where(eq(user.email, 'staff@example.com'))
  return cookie
}

const ID = '00000000-0000-4000-8000-000000000000'

describe('access', () => {
  it('finds the admin routes', () => {
    expect(adminRoutes.length).toBeGreaterThanOrEqual(11)
  })

  it.each(adminRoutes)('turns away guests and customers: $method $path', async ({ method, path }) => {
    const customer = await signUp('ada@example.com')
    const status = async (cookie: string) =>
      (await request(path.replace(':id', ID), { method: method.toUpperCase(), headers: { cookie } })).status

    expect(await status('')).toBe(401)
    expect(await status(customer)).toBe(403)
  })
})

describe('orders', () => {
  it('ships a paid order once, then delivers it', async () => {
    const cookie = await signUpAdmin()
    const order = await addOrder([{ product: await addProduct({ slug: 'marina' }), quantity: 1 }], { status: 'paid', paidAt: new Date() })
    const act = async (action: string, body = {}) => (await post(`/api/admin/orders/${order.id}/${action}`, body, { cookie })).status

    expect(await act('deliver')).toBe(409)
    expect(await act('ship', { trackingUrl: 'http://courier.example.com/1' })).toBe(400)
    expect(await act('ship', { trackingUrl: 'javascript:alert(1)' })).toBe(400)
    expect(await act('ship', { trackingUrl: 'https://courier.example.com/1' })).toBe(200)
    expect(await act('ship', { trackingUrl: 'https://courier.example.com/2' })).toBe(409)
    expect(await act('deliver')).toBe(200)

    const saved = await database.query.orders.findFirst({ where: eq(orders.id, order.id) })
    expect(saved).toMatchObject({ status: 'delivered', trackingUrl: 'https://courier.example.com/1' })
  })

  it.each(['pending', 'refund_due', 'refunded', 'cancelled'] as const)('never ships a %s order', async (status) => {
    const cookie = await signUpAdmin()
    const order = await addOrder([{ product: await addProduct({ slug: 'marina' }), quantity: 1 }], { status })
    expect((await post(`/api/admin/orders/${order.id}/ship`, { trackingUrl: '' }, { cookie })).status).toBe(409)
    expect(await statusOf(order.id)).toBe(status)
  })

  it('counts only money kept, and treats search wildcards as text', async () => {
    const cookie = await signUpAdmin()
    const items = [{ product: await addProduct({ slug: 'marina' }), quantity: 1 }]
    const daysAgo = (days: number) => new Date(Date.now() - days * 86_400_000)
    await addOrder(items, { status: 'paid', paidAt: daysAgo(1), total: 100 })
    await addOrder(items, { status: 'delivered', paidAt: daysAgo(20), total: 1000 })
    await addOrder(items, { status: 'delivered', paidAt: daysAgo(40), total: 10000 })
    await addOrder(items, { status: 'refunded', paidAt: daysAgo(1), total: 100000 })
    await addOrder(items)

    const read = async (path: string) => (await request(path, { headers: { cookie } })).json()
    expect(await read('/api/admin/overview')).toMatchObject({
      week: { total: 100, orders: 1 }, month: { total: 1100, orders: 2 }, toShip: { count: 1 }
    })
    expect((await read('/api/admin/orders?search=ADA')).orders).toHaveLength(5)
    expect((await read('/api/admin/orders?search=%25')).orders).toHaveLength(0)
  })
})

describe('products', () => {
  it('rejects a stock edit when a sale happened meanwhile', async () => {
    const cookie = await signUpAdmin()
    const product = await addProduct({ slug: 'marina', stock: 5 })
    await database.update(products).set({ stock: 4 }).where(eq(products.id, product.id))

    expect((await post(`/api/admin/products/${product.id}/stock`, { from: 5, to: 10 }, { cookie })).status).toBe(409)
    expect(await stockOf(product.id)).toBe(4)
  })

  it('tells people waiting only when there is something to buy', async () => {
    Object.assign(config, { resendApiKey: 're_test', emailFrom: 'orders@example.com' })
    vi.stubGlobal('fetch', async () => new Response('{}'))
    const cookie = await signUpAdmin()
    const product = await addProduct({ slug: 'marina', stock: 0, visible: false })
    await database.insert(subscribers).values({ email: 'ada@example.com', productId: product.id })
    const told = async () => (await database.select().from(subscribers))[0]!.notifiedAt !== null

    await post(`/api/admin/products/${product.id}/stock`, { from: 0, to: 3 }, { cookie })
    expect(await told()).toBe(false)
    await database.update(products).set({ visible: true }).where(eq(products.id, product.id))
    await post(`/api/admin/products/${product.id}/stock`, { from: 3, to: 4 }, { cookie })
    await backgroundWork()
    expect(await told()).toBe(true)
    vi.unstubAllGlobals()
    Object.assign(config, { resendApiKey: '', emailFrom: '' })
  })
})
