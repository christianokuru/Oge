import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { addOrder, addProduct, database, reset, statusOf, stockOf } from '../support/data'
import { config } from '../support/nitro'
import { deliver, paidEvent, refundEvent, sessionEvent } from '../support/stripe'

let product: Awaited<ReturnType<typeof addProduct>>
let order: Awaited<ReturnType<typeof addOrder>>

const expectUntouched = async () => {
  expect(await statusOf(order.id)).toBe('pending')
  expect(await stockOf(product.id)).toBe(5)
}

beforeEach(async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  await reset()
  product = await addProduct({ slug: 'marina-lagoon' })
  order = await addOrder([{ product, quantity: 1 }])
})
afterAll(() => database.$client.end())

describe('payment', () => {
  it('marks the order paid and takes stock', async () => {
    expect((await deliver(paidEvent(order))).status).toBe(200)
    expect(await statusOf(order.id)).toBe('paid')
    expect(await stockOf(product.id)).toBe(4)
  })

  it('counts once when the same event arrives twice at the same time', async () => {
    const event = paidEvent(order)
    const responses = await Promise.all([deliver(event), deliver(event), deliver(event)])
    expect(responses.map(response => response.status)).toEqual([200, 200, 200])
    expect(await stockOf(product.id)).toBe(4)
  })

  it('counts once when two different events report the same payment', async () => {
    await deliver(paidEvent(order))
    await deliver(sessionEvent('checkout.session.async_payment_succeeded', order))
    expect(await stockOf(product.id)).toBe(4)
  })

  it('waits for the money when a bank payment is still processing', async () => {
    await deliver(paidEvent(order, { payment_status: 'unpaid' }))
    await expectUntouched()
    await deliver(sessionEvent('checkout.session.async_payment_succeeded', order))
    expect(await statusOf(order.id)).toBe('paid')
  })

  it('refuses a forged signature', async () => {
    expect((await deliver(paidEvent(order), 'whsec_forged')).status).toBe(400)
    await expectUntouched()
  })

  it.each([
    ['altered amount', { amount_total: 100 }],
    ['wrong currency', { currency: 'ngn' }]
  ])('holds an order with an %s for a refund', async (_, session) => {
    await deliver(paidEvent(order, session))
    expect(await statusOf(order.id)).toBe('refund_due')
    expect(await stockOf(product.id)).toBe(5)
  })

  it('ignores a paid session that belongs to another order', async () => {
    await deliver(paidEvent(order, { id: 'cs_other' }))
    await expectUntouched()
  })

  it('keeps the payment when the confirmation email cannot be sent', async () => {
    Object.assign(config, { resendApiKey: 're_test', emailFrom: 'Ogè <orders@example.com>' })
    const resend = vi.fn().mockRejectedValue(new Error('offline'))
    vi.stubGlobal('fetch', resend)

    const response = await deliver(paidEvent(order))
    vi.unstubAllGlobals()
    Object.assign(config, { resendApiKey: '', emailFrom: '' })

    expect(resend).toHaveBeenCalledOnce()
    const [email] = JSON.parse(resend.mock.calls[0]![1].body)
    expect(email.to).toBe('ada@example.com')
    expect(email.text).toContain('Thank you. We have')
    expect(email.text).toContain('going to Ada Obi')
    expect(response.status).toBe(200)
    expect(await statusOf(order.id)).toBe('paid')
  })

  it('answers with an error and records nothing when the transaction fails', async () => {
    const event = paidEvent(order)
    await database.execute('alter table products add constraint broken check (stock > 4)')
    const failed = await deliver(event)
    await database.execute('alter table products drop constraint broken')

    expect(failed.status).toBe(500)
    await expectUntouched()
    expect((await deliver(event)).status).toBe(200)
    expect(await statusOf(order.id)).toBe('paid')
  })
})

describe('expiry and refunds', () => {
  it('cancels a pending order when its session expires', async () => {
    await deliver(sessionEvent('checkout.session.expired', order, { payment_status: 'unpaid' }))
    expect(await statusOf(order.id)).toBe('cancelled')
  })

  it('never cancels a paid order', async () => {
    await deliver(paidEvent(order))
    await deliver(sessionEvent('checkout.session.expired', order))
    expect(await statusOf(order.id)).toBe('paid')
  })

  it('marks a full refund but not a partial one', async () => {
    await deliver(paidEvent(order))
    await deliver(refundEvent(order, false))
    expect(await statusOf(order.id)).toBe('paid')
    await deliver(refundEvent(order, true))
    expect(await statusOf(order.id)).toBe('refunded')
  })

  it('does not ship an order whose refund arrives before its payment', async () => {
    await deliver(refundEvent(order, true))
    await deliver(paidEvent(order))
    expect(await statusOf(order.id)).toBe('refunded')
    expect(await stockOf(product.id)).toBe(5)
  })
})
