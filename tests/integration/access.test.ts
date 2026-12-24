import { eq } from 'drizzle-orm'
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { subscribers, user } from '../../server/database/schema'
import { post, request, signUp } from '../support/app'
import { addOrder, addProduct, database, reset } from '../support/data'

beforeEach(reset)
afterAll(() => database.$client.end())

const get = (path: string, cookie = '') => request(path, { headers: { cookie } })
const findUser = (email: string) => database.query.user.findFirst({ where: eq(user.email, email) })

describe('orders', () => {
  it('shows each customer only their own paid orders', async () => {
    const [ada, obi] = [await signUp('ada@example.com'), await signUp('obi@example.com')]
    const product = await addProduct({ slug: 'marina-lagoon' })
    const userId = (await findUser('ada@example.com'))!.id
    const paid = await addOrder([{ product, quantity: 1 }], { userId, status: 'paid', paidAt: new Date() })
    await addOrder([{ product, quantity: 1 }], { userId })

    const adaOrders = await (await get('/api/account/orders', ada)).json()
    expect(adaOrders.map((order: { token: string }) => order.token)).toEqual([paid.token])
    expect(await (await get('/api/account/orders', obi)).json()).toEqual([])
    expect((await get('/api/account/orders')).status).toBe(401)
  })

  it('can be claimed by one account only', async () => {
    const [ada, obi] = [await signUp('ada@example.com'), await signUp('obi@example.com')]
    const order = await addOrder([{ product: await addProduct({ slug: 'marina-lagoon' }), quantity: 1 }])
    const claim = async (cookie = '') => (await post(`/api/orders/${order.token}/claim`, {}, { cookie })).status

    expect(await claim()).toBe(401)
    expect(await claim(ada)).toBe(204)
    expect(await claim(ada)).toBe(204)
    expect(await claim(obi)).toBe(409)
    expect((await post('/api/orders/unknown/claim', {}, { cookie: ada })).status).toBe(404)

    const { claimed } = await (await get(`/api/orders/${order.token}`)).json()
    expect(claimed).toBe(true)
  })

  it('opens by token without internal IDs or the phone number', async () => {
    const product = await addProduct({ slug: 'marina-lagoon' })
    const order = await addOrder([{ product, quantity: 1 }])
    const body = await (await get(`/api/orders/${order.token}`)).text()

    expect(JSON.parse(body)).toMatchObject({ status: 'pending', address: ['1 Marina Road', 'Lagos', 'Nigeria'], items: [{ field: '#F0A58F' }] })
    for (const secret of [order.id, product.id, order.phone, order.stripeSessionId!]) expect(body).not.toContain(secret)
    expect((await get(`/api/orders/${order.id}`)).status).toBe(404)
  })
})

describe('admin', () => {
  it('turns away guests and customers, and lets staff in', async () => {
    expect((await get('/api/admin-only')).status).toBe(401)

    const cookie = await signUp('ada@example.com')
    expect((await get('/api/admin-only', cookie)).status).toBe(403)

    await database.update(user).set({ role: 'admin' }).where(eq(user.email, 'ada@example.com'))
    expect((await get('/api/admin-only', cookie)).status).toBe(200)
  })

  it('cannot be claimed at sign-up or by updating a profile', async () => {
    const cookie = await signUp('eve@example.com')
    await signUp('mallory@example.com', { role: 'admin' })
    await post('/api/auth/update-user', { role: 'admin' }, { cookie })
    expect((await findUser('eve@example.com'))?.role).toBe('customer')
    expect((await findUser('mallory@example.com'))?.role ?? 'customer').toBe('customer')
  })

  it('slows down password guessing', async () => {
    const attempt = () => post('/api/auth/sign-in/email',
      { email: 'ada@example.com', password: 'wrong password' }, { 'cf-connecting-ip': '203.0.113.7' })
    const statuses: number[] = []
    for (let tries = 0; tries < 11; tries++) statuses.push((await attempt()).status)
    expect(statuses.at(0)).toBe(401)
    expect(statuses.at(-1)).toBe(429)
  })
})

describe('subscribe', () => {
  it('gives the same answer the second time and keeps one row', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    await addProduct({ slug: 'marina-lagoon', stock: 0 })
    const join = async () => (await post('/api/subscribe', { email: 'ada@example.com', productSlug: 'marina-lagoon' })).text()
    expect(await join()).toBe(await join())
    await post('/api/subscribe', { email: 'ada@example.com' })
    await post('/api/subscribe', { email: 'ada@example.com' })
    expect(await database.select().from(subscribers)).toHaveLength(2)
  })
})
