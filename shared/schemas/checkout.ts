import { z } from 'zod'
import { missingAddressParts } from '../utils/address'
import { DELIVERY_ZONES, ENGRAVING_PATTERN, STORE, ZONE_KEYS } from '../utils/store'
import { longText, text } from './text'

const required = (label: string, max = 120) => text(max).min(1, `Enter ${label}`)

const engraving = text(STORE.engravingMaxLength)
  .regex(ENGRAVING_PATTERN, 'Use letters, numbers and simple punctuation')
  .transform(value => value || undefined)
  .optional()

export const bagLineSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]{1,80}$/),
  quantity: z.number().int().min(1).max(STORE.maxPerLine, `You can buy up to ${STORE.maxPerLine} of each`),
  engraving
})

export const quoteSchema = z.object({
  lines: z.array(bagLineSchema).min(1, 'Your bag is empty').max(20, 'Your bag can hold 20 different items'),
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
  giftNote: longText(STORE.giftNoteMaxLength).optional()
}).refine(
  order => (DELIVERY_ZONES[order.zone].countries as readonly string[]).includes(order.country),
  { path: ['country'], message: 'Choose a country in this delivery area' }
).refine(
  // An empty state has its own message below.
  ({ zone, region }) => zone !== 'lagos' || !region || /^lagos( state)?$/i.test(region),
  { path: ['zone'], message: 'Choose Rest of Nigeria for addresses outside Lagos State' }
).superRefine((order, context) => {
  for (const { name, message } of missingAddressParts(order)) {
    context.addIssue({ code: 'custom', path: [name], message })
  }
})

export type QuoteInput = z.input<typeof quoteSchema>
export type CheckoutInput = z.input<typeof checkoutSchema>
export type CheckoutOrder = z.output<typeof checkoutSchema>
