import { createApp, createRouter, eventHandler, toWebHandler, type EventHandler } from 'h3'
import authHandler from '../../server/api/auth/[...all]'
import accountOrders from '../../server/api/account/orders.get'
import checkout from '../../server/api/checkout.post'
import order from '../../server/api/orders/[token].get'
import claimOrder from '../../server/api/orders/[token]/claim.post'
import subscribe from '../../server/api/subscribe.post'
import stripeWebhook from '../../server/api/webhooks/stripe.post'
import product from '../../server/api/products/[slug].get'
import media from '../../server/routes/media/[...path].get'
import { requireAdmin } from '../../server/utils/auth'
import { adminRoutes } from './admin'
import { afterResponse, onError, settle } from './plugins'

const ORIGIN = 'http://localhost:3000'

const app = createApp({
  onRequest: (event) => {
    event.waitUntil = settle
  },
  onError,
  onAfterResponse: afterResponse
})

const route = (handler: EventHandler) => handler
const router = createRouter()
  .use('/api/auth/**', route(authHandler))
  .get('/api/account/orders', route(accountOrders))
  .post('/api/checkout', route(checkout))
  .get('/api/orders/:token', route(order))
  .post('/api/orders/:token/claim', route(claimOrder))
  .get('/api/products/:slug', route(product))
  .post('/api/subscribe', route(subscribe))
  .post('/api/webhooks/stripe', route(stripeWebhook))
  .get('/api/admin-only', eventHandler(async event => (await requireAdmin(event)).role))
  .get('/media/**:path', route(media))
for (const { method, path, handler } of adminRoutes) router[method](path, handler)
app.use(router)

const handle = toWebHandler(app)

/** `context` stands in for what the Worker provides, such as the R2 binding. */
export function request(path: string, init: RequestInit = {}, context: Record<string, unknown> = {}) {
  return handle(new Request(ORIGIN + path, init), context)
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
