/** Commercial rules in one place. Amounts are in the smallest currency unit. */
export const STORE = {
  currency: 'usd',
  engravingPrice: 2500,
  engravingMaxLength: 24,
  giftBoxPrice: 1500,
  giftNoteMaxLength: 240,
  maxPerLine: 5,
  returnDays: 30,
  warrantyYears: 2
} as const

/** Letters, digits and simple punctuation: what the engraver can cut. */
export const ENGRAVING_PATTERN = /^[\p{L}\p{M}\p{N} .,:'’&·+\-/]*$/u

export const DELIVERY_ZONES = {
  lagos: { label: 'Lagos', price: 800, estimate: '1 to 3 working days', countries: ['NG'] },
  nigeria: { label: 'Rest of Nigeria', price: 1500, estimate: '3 to 6 working days', countries: ['NG'] },
  uk: { label: 'United Kingdom', price: 2500, estimate: '5 to 8 working days', countries: ['GB'] },
  northAmerica: { label: 'United States and Canada', price: 3000, estimate: '6 to 10 working days', countries: ['US', 'CA'] },
  europe: { label: 'Europe', price: 2800, estimate: '5 to 9 working days', countries: ['IE', 'FR', 'DE', 'NL', 'BE', 'ES', 'IT', 'PT', 'SE', 'DK', 'NO', 'FI', 'AT', 'CH', 'PL'] }
} as const

export type DeliveryZone = keyof typeof DELIVERY_ZONES

/** Everything ships from Lagos, so other countries may charge import duty. */
export const shipsWithinNigeria = (zone: DeliveryZone) => zone === 'lagos' || zone === 'nigeria'

export const ZONE_KEYS = Object.keys(DELIVERY_ZONES) as [DeliveryZone, ...DeliveryZone[]]
