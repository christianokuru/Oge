import { expect, it } from 'vitest'
import { straps } from '../../server/database/catalogue/straps'
import { watches } from '../../server/database/catalogue/watches'
import { fieldTextFor } from '#shared/utils/colour'
import { whatsappUrl } from '../../app/utils/admin'

it('picks the same text colour as the designer did on every field', () => {
  for (const { slug, field, fieldText } of [...watches, ...straps]) {
    expect([slug, fieldTextFor(field)]).toEqual([slug, fieldText])
  }
})

it.each([
  ['0803 000 0000', 'NG', '2348030000000'],
  ['+234 803 000 0000', 'NG', '2348030000000'],
  ['234 803 000 0000', 'NG', '2348030000000'],
  ['00234 803 000 0000', 'GB', '2348030000000'],
  ['07700 900000', 'GB', '447700900000'],
  ['(555) 010-0000', 'US', '15550100000']
])('makes a WhatsApp number from %s in %s', (phone, country, digits) => {
  expect(whatsappUrl(phone, country)).toBe(`https://wa.me/${digits}`)
})
