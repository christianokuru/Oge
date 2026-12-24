import { describe, expect, it } from 'vitest'
import { priceBag } from '../../server/services/pricing'
import { STORE } from '../../shared/utils/store'
import { buildProduct } from '../support/data'

type Rows = Parameters<typeof priceBag>[1]

const rows = [
  { ...buildProduct({ slug: 'marina-lagoon', stock: 3 }), id: 'watch' },
  { ...buildProduct({ slug: 'strap-tan', price: 4500, stock: 40, engravable: false }), id: 'strap' }
] as Rows

const quote = (bag: Partial<Parameters<typeof priceBag>[0]>) => priceBag({ lines: [], giftBox: false, ...bag }, rows)

describe('priceBag', () => {
  it('adds engraving per watch, the gift box once, and delivery', () => {
    const result = quote({
      lines: [{ slug: 'marina-lagoon', quantity: 2, engraving: 'Ada' }, { slug: 'strap-tan', quantity: 1 }],
      zone: 'uk',
      giftBox: true
    })
    expect(result).toMatchObject({ subtotal: 57500, giftBox: 1500, delivery: 2500, total: 61500, purchasable: true })
  })

  it('leaves delivery out until a zone is chosen', () => {
    expect(quote({ lines: [{ slug: 'strap-tan', quantity: 1 }] })).toMatchObject({ delivery: 0, total: 4500 })
  })

  it('will not sell a line whose engraving the product cannot take', () => {
    const result = quote({ lines: [{ slug: 'strap-tan', quantity: 1, engraving: 'Ada' }] })
    expect(result.lines[0]).toMatchObject({ engraving: 'Ada', engravingUnavailable: true, engravingPrice: 0, lineTotal: 4500 })
    expect(result.purchasable).toBe(false)
  })

  it('counts lines with different engravings against the same stock', () => {
    const result = quote({
      lines: [
        { slug: 'marina-lagoon', quantity: 2, engraving: 'Ada' },
        { slug: 'marina-lagoon', quantity: 2, engraving: 'Obi' }
      ]
    })
    expect(result.lines.map(line => line.available)).toEqual([3, 1])
    expect(result.purchasable).toBe(false)
  })

  it('never reveals more stock than one line can hold', () => {
    expect(quote({ lines: [{ slug: 'strap-tan', quantity: 1 }] }).lines[0]!.available).toBe(STORE.maxPerLine)
  })

  it('reports products that no longer exist without charging for them', () => {
    const result = quote({ lines: [{ slug: 'gone', quantity: 1 }, { slug: 'strap-tan', quantity: 1 }] })
    expect(result).toMatchObject({ missing: ['gone'], subtotal: 4500, purchasable: false })
  })
})
