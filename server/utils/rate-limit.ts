import type { H3Event } from 'h3'

/** Counts per customer address. Without the binding, as in local development, nothing is limited. */
export async function limitRequests(event: H3Event, binding: 'FORM_LIMIT' | 'QUOTE_LIMIT', action: string) {
  const limiter = event.context.cloudflare?.env[binding]
  if (!limiter) return

  const address = getRequestHeader(event, 'cf-connecting-ip') ?? 'unknown'
  const { success } = await limiter.limit({ key: `${action}:${address}` })
  if (!success) {
    throw createError({ statusCode: 429, message: 'Too many tries. Wait a minute, then try again.' })
  }
}
