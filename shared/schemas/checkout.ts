import { z } from 'zod'
import { DELIVERY_ZONES, STORE, ZONE_KEYS } from '../utils/store'

const text = (max: number) => z.string().trim().max(max)
const required = (label: string, max = 120) => text(max).min(1, `Enter ${label}`)

/** Letters, digits and simple punctuation: what the engraver can cut. */
const engraving = text(STORE.engravingMaxLength)
  .regex(/^[\p{L}\p{M}\p{N} .,:'’&·+\-/]*$/u, 'Use letters, numbers and simple punctuation')
  .transform(value => value || undefined)
  .optional()

export const bagLineSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
  quantity: z.number().int().min(1).max(STORE.maxPerLine),
  engraving
})

export const quoteSchema = z.object({
  lines: z.array(bagLineSchema).min(1).max(20),
  zone: z.enum(ZONE_KEYS).optional(),
  giftBox: z.boolean().default(false)
})

export const checkoutSchema = quoteSchema.extend({
  zone: z.enum(ZONE_KEYS, 'Choose where to deliver'),
  email: z.email('Enter a valid email'),
  recipient: required('the full name'),
  phone: required('a phone number for the courier', 32).regex(/^\+?[\d ()-]{7,}$/, 'Enter a valid phone number'),
  line1: required('the street address'),
  line2: text(120).optional(),
  city: required('the city'),
  region: text(80).optional(),
  postcode: text(16).optional(),
  country: z.string().length(2),
  giftNote: text(STORE.giftNoteMaxLength).optional()
}).refine(
  order => (DELIVERY_ZONES[order.zone].countries as readonly string[]).includes(order.country),
  { path: ['country'], message: 'Choose a country in this delivery area' }
)

export type QuoteInput = z.input<typeof quoteSchema>
export type CheckoutInput = z.input<typeof checkoutSchema>
export type CheckoutOrder = z.output<typeof checkoutSchema>
