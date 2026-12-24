import { afterAll, afterEach, beforeEach, expect, it, vi } from 'vitest'
import { post, signUp } from '../support/app'
import { addProduct, database, reset } from '../support/data'
import { config } from '../support/nitro'

const bag = {
  lines: [{ slug: 'marina-lagoon', quantity: 2, engraving: 'Ada', unitPrice: 1 }],
  giftBox: true,
  zone: 'lagos',
  country: 'NG',
  region: 'Lagos',
  email: 'ada@example.com',
  recipient: 'Ada Obi',
  phone: '+234 800 000 0000',
  line1: '1 Marina Road',
  city: 'Lagos'
}

const stripeFetch = vi.fn<typeof fetch>()
const stripeAnswers = (status: number, body: object) =>
  stripeFetch.mockImplementation(async () => Response.json(body, { status }))

beforeEach(async () => {
  await reset()
  await addProduct({ slug: 'marina-lagoon', stock: 3 })
  vi.stubGlobal('fetch', stripeFetch.mockReset())
  vi.spyOn(console, 'error').mockImplementation(() => {})
  stripeAnswers(200, { id: 'cs_1', object: 'checkout.session', url: 'https://checkout.stripe.com/c/pay/cs_1' })
})
afterEach(() => {
  config.public.storeOpen = true
  config.stripeSecretKey = 'sk_test_local'
  vi.unstubAllEnvs()
})
afterAll(() => database.$client.end())

const listOrders = () => database.query.orders.findMany()

it('saves a pending order at our price and opens the Stripe page', async () => {
  const response = await post('/api/checkout', bag)
  expect(await response.json()).toEqual({ url: 'https://checkout.stripe.com/c/pay/cs_1' })

  const [order] = await listOrders()
  expect(order).toMatchObject({ status: 'pending', total: 55300, stripeSessionId: 'cs_1', userId: null })
  expect(order!.token).toHaveLength(43)

  const [, init] = stripeFetch.mock.calls[0]!
  const sent = new URLSearchParams(String(init!.body))
  const lines = [0, 1, 2, 3].map(index => [
    sent.get(`line_items[${index}][price_data][product_data][name]`),
    Number(sent.get(`line_items[${index}][price_data][unit_amount]`)) * Number(sent.get(`line_items[${index}][quantity]`))
  ])
  expect(lines).toEqual([['Marina, Lagoon', 48000], ['Engraving: Ada', 5000], ['Gift box', 1500], ['Delivery: Lagos', 800]])
  expect(sent.get('metadata[orderId]')).toBe(order!.id)
  expect(sent.get('payment_intent_data[metadata][orderId]')).toBe(order!.id)
  expect(new Headers(init!.headers).get('idempotency-key')).toBe(`checkout-${order!.id}`)
})

it('links the order to a signed-in customer', async () => {
  await post('/api/checkout', bag, { cookie: await signUp('ada@example.com') })
  expect((await listOrders())[0]!.userId).not.toBeNull()
})

it('does not link a guest order to an account with the same email', async () => {
  await signUp('ada@example.com')
  await post('/api/checkout', bag)
  expect((await listOrders())[0]!.userId).toBeNull()
})

it('leaves no order behind when Stripe fails', async () => {
  stripeAnswers(400, { error: { type: 'invalid_request_error', message: 'No' } })
  const response = await post('/api/checkout', bag)
  expect(response.status).toBe(503)
  expect(await listOrders()).toEqual([])
})

it('refuses a bag that cannot be filled', async () => {
  const response = await post('/api/checkout', { ...bag, lines: [{ slug: 'marina-lagoon', quantity: 4 }] })
  expect(response.status).toBe(409)
  expect(await listOrders()).toEqual([])
})

it('refuses orders while the store is closed or Stripe is not set up', async () => {
  config.public.storeOpen = false
  expect((await post('/api/checkout', bag)).status).toBe(503)
  config.public.storeOpen = true
  config.stripeSecretKey = ''
  expect((await post('/api/checkout', bag)).status).toBe(503)
  expect(stripeFetch).not.toHaveBeenCalled()
})

it('refuses live orders while emails are not set up, because guests get their link by email', async () => {
  vi.stubEnv('NODE_ENV', 'production')
  expect((await post('/api/checkout', bag)).status).toBe(503)
  Object.assign(config, { resendApiKey: 're_test', emailFrom: 'orders@example.com' })
  const ready = await post('/api/checkout', bag)
  Object.assign(config, { resendApiKey: '', emailFrom: '' })
  expect(ready.status).toBe(200)
})
