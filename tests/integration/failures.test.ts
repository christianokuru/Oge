import { afterAll, afterEach, beforeEach, expect, it, vi } from 'vitest'
import { eq, sql } from 'drizzle-orm'
import { products, subscribers } from '../../server/database/schema'
import { notifyRestock } from '../../server/services/email'
import { closeDatabase } from '../../server/utils/db'
import { post, request, signUp } from '../support/app'
import { addProduct, database, reset } from '../support/data'
import { config } from '../support/nitro'
import { backgroundWork, settle } from '../support/plugins'

const log = vi.spyOn(console, 'error')
const logged = () => JSON.stringify(log.mock.calls.map(call => call.map(String)))

beforeEach(async () => {
  await reset()
  log.mockReset().mockImplementation(() => {})
})
afterEach(() => {
  vi.unstubAllGlobals()
  Object.assign(config, { resendApiKey: '', emailFrom: '' })
})
afterAll(() => database.$client.end())

/** Every query on the table fails while `work` runs. */
async function withBrokenTable<T>(table: string, work: () => Promise<T>) {
  await database.execute(sql.raw(`alter table ${table} rename to broken`))
  try {
    return await work()
  } finally {
    await database.execute(sql.raw(`alter table broken rename to ${table}`))
  }
}

it('logs a failed query without the values in it', async () => {
  const response = await withBrokenTable('subscribers', () => post('/api/subscribe', { email: 'ada@example.com' }))
  expect(response.status).toBe(500)
  expect(await response.text()).not.toContain('ada@example.com')
  expect(logged()).toContain('POST')
  expect(logged()).toContain('/api/subscribe')
  expect(logged()).toContain('42P01')
  expect(logged()).not.toContain('ada@example.com')
})

it('keeps secret order links out of the logs', async () => {
  await withBrokenTable('orders', () => request('/api/orders/secret-token'))
  expect(logged()).toContain('/api/orders/:token')
  expect(logged()).not.toContain('secret-token')
})

it.each(['"user"', 'account', 'session', 'rate_limit'])('keeps sign-up details out of the logs when %s fails', async (table) => {
  await withBrokenTable(table, () => signUp('ada@example.com', { name: 'Ada Obi' }))
  expect(log).toHaveBeenCalled()
  expect(logged()).not.toMatch(/ada@example\.com|Ada Obi/)
})

it.each(['/api/orders/%00', '/api/products/a%00b'])('answers %s with a 400', async path =>
  expect((await request(path)).status).toBe(400))

it('refuses profile names that are too long, at sign-up and later', async () => {
  const name = 'a'.repeat(101)
  const signUpStatus = (await post('/api/auth/sign-up/email', { name, email: 'eve@example.com', password: 'correct horse' })).status
  const cookie = await signUp('ada@example.com')
  expect(signUpStatus).toBe(400)
  expect((await post('/api/auth/update-user', { name }, { cookie })).status).toBe(400)
  expect((await post('/api/auth/update-user', { name: 'Ada Obi' }, { cookie })).status).toBe(200)
})

it('closes the connection after success and after failure', async () => {
  const open = async () => {
    const { rows } = await database.execute('select count(*)::int as open from pg_stat_activity where datname = current_database()')
    return rows[0]!.open
  }
  await backgroundWork()
  await vi.waitFor(async () => expect(await open()).toBe(1))
  await request('/api/orders/unknown')
  await post('/api/subscribe', { email: 'ada@example.com' })
  await withBrokenTable('subscribers', () => post('/api/subscribe', { email: 'ada@example.com' }))
  await backgroundWork()
  await vi.waitFor(async () => expect(await open()).toBe(1))
})

it('refuses negative stock in the database itself', async () => {
  const product = await addProduct({ slug: 'marina-lagoon' })
  await expect(database.update(products).set({ stock: -1 }).where(eq(products.id, product.id))).rejects.toThrow()
})

it('keeps people on the restock list until an email has really gone', async () => {
  const product = await addProduct({ slug: 'marina-lagoon' })
  await database.insert(subscribers).values({ email: 'ada@example.com', productId: product.id })
  const isWaiting = async () => {
    const event = { context: {}, waitUntil: settle } as never
    await notifyRestock(event, product)
    await closeDatabase(event)
    return (await database.select().from(subscribers))[0]!.notifiedAt === null
  }

  expect(await isWaiting()).toBe(true)

  Object.assign(config, { resendApiKey: 're_test', emailFrom: 'orders@example.com' })
  vi.stubGlobal('fetch', async () => new Response('', { status: 500 }))
  expect(await isWaiting()).toBe(true)
  vi.stubGlobal('fetch', async () => new Response('{}'))
  expect(await isWaiting()).toBe(false)
})
