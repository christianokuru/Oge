import { afterAll, beforeEach, expect, it } from 'vitest'
import { addOrder, addProduct, database, reset, statusOf, stockOf } from '../support/data'
import { deliver, paidEvent } from '../support/stripe'

beforeEach(reset)
afterAll(() => database.$client.end())

it('sells the last watch to one of two buyers paying at once', async () => {
  const product = await addProduct({ slug: 'last-one', stock: 1 })
  const buyers = [await addOrder([{ product, quantity: 1 }]), await addOrder([{ product, quantity: 1 }])]

  const responses = await Promise.all(buyers.map(order => deliver(paidEvent(order))))

  expect(responses.map(response => response.status)).toEqual([200, 200])
  const statuses = await Promise.all(buyers.map(order => statusOf(order.id)))
  expect(statuses.sort()).toEqual(['paid', 'refund_due'])
  expect(await stockOf(product.id)).toBe(0)
})

it('leaves all stock alone when one item of an order has sold out', async () => {
  const products = [
    await addProduct({ slug: 'plenty-a', stock: 5 }),
    await addProduct({ slug: 'none-left', stock: 0 }),
    await addProduct({ slug: 'plenty-b', stock: 5 })
  ]
  const order = await addOrder(products.map(product => ({ product, quantity: 1 })))

  await deliver(paidEvent(order))

  expect(await statusOf(order.id)).toBe('refund_due')
  expect(await Promise.all(products.map(product => stockOf(product.id)))).toEqual([5, 0, 5])
})

it('adds up lines of one watch with different engravings', async () => {
  const product = await addProduct({ slug: 'engraved', stock: 3 })
  const lines = [{ product, quantity: 2, engraving: 'Ada' }, { product, quantity: 2, engraving: 'Obi' }]
  const order = await addOrder(lines)

  await deliver(paidEvent(order))

  expect(await statusOf(order.id)).toBe('refund_due')
  expect(await stockOf(product.id)).toBe(3)
})

it('does not deadlock when many orders share the same watches in different order', async () => {
  const a = await addProduct({ slug: 'shared-a', stock: 20 })
  const b = await addProduct({ slug: 'shared-b', stock: 20 })
  const bags = Array.from({ length: 10 }, (_, index) => index % 2 ? [a, b] : [b, a])
  const orders = await Promise.all(bags.map(bag => addOrder(bag.map(product => ({ product, quantity: 1 })))))

  const responses = await Promise.all(orders.map(order => deliver(paidEvent(order))))

  expect(responses.every(response => response.status === 200)).toBe(true)
  expect([await stockOf(a.id), await stockOf(b.id)]).toEqual([10, 10])
})
