import { createApp, createRouter, eventHandler, toWebHandler, type EventHandler } from 'h3'
import authHandler from '../../server/api/auth/[...all]'
import accountOrders from '../../server/api/account/orders.get'
import checkout from '../../server/api/checkout.post'
import order from '../../server/api/orders/[token].get'
import claimOrder from '../../server/api/orders/[token]/claim.post'
import subscribe from '../../server/api/subscribe.post'
import stripeWebhook from '../../server/api/webhooks/stripe.post'
import { requireAdmin } from '../../server/utils/auth'

const ORIGIN = 'http://localhost:3000'

const app = createApp({
  onRequest: (event) => {
    event.waitUntil = () => {}
  },
  onAfterResponse: async (event) => {
    const database = await event.context.database
    await database?.$client.end()
  }
})

const route = (handler: EventHandler) => handler
app.use(createRouter()
  .use('/api/auth/**', route(authHandler))
  .get('/api/account/orders', route(accountOrders))
  .post('/api/checkout', route(checkout))
  .get('/api/orders/:token', route(order))
  .post('/api/orders/:token/claim', route(claimOrder))
  .post('/api/subscribe', route(subscribe))
  .post('/api/webhooks/stripe', route(stripeWebhook))
  .get('/api/admin-only', eventHandler(async event => (await requireAdmin(event)).role)))

const handle = toWebHandler(app)

export function request(path: string, init: RequestInit = {}) {
  return handle(new Request(ORIGIN + path, init))
}

export function post(path: string, body: unknown, headers: Record<string, string> = {}) {
  return request(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'origin': ORIGIN, ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  })
}

/** Creates an account and returns its session cookie. */
export async function signUp(email: string, extra: Record<string, unknown> = {}) {
  const response = await post('/api/auth/sign-up/email', { name: 'Test', email, password: 'correct horse', ...extra })
  return response.headers.getSetCookie().map(cookie => cookie.split(';')[0]).join('; ')
}
