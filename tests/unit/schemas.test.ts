import { describe, expect, it } from 'vitest'
import { checkoutSchema, quoteSchema } from '../../shared/schemas/checkout'
import { subscribeSchema } from '../../shared/schemas/subscribe'

const line = { slug: 'marina-lagoon', quantity: 1 }
const accepts = (lines: unknown) => quoteSchema.safeParse({ lines }).success

const checkout = {
  lines: [line],
  zone: 'lagos',
  country: 'NG',
  email: 'ada@example.com',
  recipient: 'Ada Obi',
  phone: '+234 800 000 0000',
  line1: '1 Marina Road',
  city: 'Lagos',
  region: 'Lagos'
}
const failingFields = (changes: object) =>
  checkoutSchema.safeParse({ ...checkout, ...changes }).error?.issues.map(issue => issue.path[0]) ?? []

describe('bag limits', () => {
  it.each([0, 6, 1.5, -1, '2'])('refuses a quantity of %s', quantity =>
    expect(accepts([{ ...line, quantity }])).toBe(false))

  it('refuses an empty bag and more than 20 lines', () => {
    expect(accepts([])).toBe(false)
    expect(accepts(Array(21).fill(line))).toBe(false)
    expect(accepts(Array(20).fill(line))).toBe(true)
  })

  it('accepts names from many languages but not markup or long text', () => {
    expect(accepts([{ ...line, engraving: 'Adé & Ṣadé' }])).toBe(true)
    expect(accepts([{ ...line, engraving: '<b>Ada</b>' }])).toBe(false)
    expect(accepts([{ ...line, engraving: 'a'.repeat(25) }])).toBe(false)
  })

  it('drops prices sent by the browser', () => {
    expect(quoteSchema.parse({ lines: [{ ...line, unitPrice: 1 }] }).lines[0]).toEqual({ ...line, engraving: undefined })
  })
})

describe('checkout form', () => {
  it('accepts a complete order', () => expect(failingFields({})).toEqual([]))

  it('refuses a country outside the delivery zone', () => expect(failingFields({ country: 'GB' })).toContain('country'))

  it('keeps the Lagos price for addresses in Lagos State', () => {
    expect(failingFields({ city: 'Kano', region: 'Kano' })).toEqual(['zone'])
    expect(failingFields({ zone: 'nigeria', city: 'Kano', region: 'Kano' })).toEqual([])
    expect(failingFields({ region: ' lagos state ' })).toEqual([])
  })

  it('refuses control characters but keeps line breaks in the gift note', () => {
    expect(failingFields({ recipient: 'Re\u0000view' })).toEqual(['recipient'])
    expect(failingFields({ giftNote: 'Happy birthday\u0007' })).toEqual(['giftNote'])
    expect(failingFields({ giftNote: 'Happy birthday\nLove, Ada' })).toEqual([])
  })

  it('needs the address parts each country uses', () => {
    expect(failingFields({ region: '' })).toEqual(['region'])
    expect(failingFields({ zone: 'uk', country: 'GB', region: '' })).toEqual(['postcode'])
    expect(failingFields({ zone: 'uk', country: 'GB', region: '', postcode: 'SE15 5BS' })).toEqual([])
    expect(failingFields({ zone: 'northAmerica', country: 'US', region: '' })).toEqual(['region', 'postcode'])
  })

  it.each([
    ['email', 'ada'], ['phone', 'call me'], ['recipient', '   '], ['line1', ''], ['city', ''], ['giftNote', 'a'.repeat(241)]
  ])('refuses a bad %s', (field, value) => expect(failingFields({ [field]: value })).toEqual([field]))
})

it('treats one address in different letter cases as the same subscriber', () => {
  expect(subscribeSchema.parse({ email: 'Ada@Example.com' }).email).toBe('ada@example.com')
})
