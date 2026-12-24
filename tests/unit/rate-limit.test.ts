import { expect, it, vi } from 'vitest'
import { limitRequests } from '../../server/utils/rate-limit'

const eventWith = (success: boolean) => {
  const limit = vi.fn().mockResolvedValue({ success })
  const event = {
    node: { req: { headers: { 'cf-connecting-ip': '203.0.113.7' } } },
    context: { cloudflare: { env: { FORM_LIMIT: { limit } } } }
  }
  return { event: event as never, limit }
}

it('counts each action separately per address', async () => {
  const { event, limit } = eventWith(true)
  await limitRequests(event, 'FORM_LIMIT', 'checkout')
  expect(limit).toHaveBeenCalledWith({ key: 'checkout:203.0.113.7' })
})

it('answers 429 over the limit', () =>
  expect(limitRequests(eventWith(false).event, 'FORM_LIMIT', 'checkout')).rejects.toMatchObject({ statusCode: 429 }))
