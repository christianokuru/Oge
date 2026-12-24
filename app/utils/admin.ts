import type { OrderStatus } from '#shared/types/order'

/** What each status means to the person packing, not to the customer. */
export const ADMIN_STATUS: Record<OrderStatus, string> = {
  pending: 'Not paid',
  paid: 'To ship',
  shipped: 'Shipped',
  delivered: 'Delivered',
  refund_due: 'Refund due',
  refunded: 'Refunded',
  cancelled: 'Cancelled'
}

const dateTime = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))

const day = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' })
export const formatDay = (iso: string) => day.format(new Date(iso))

const DIAL_CODES: Record<string, string> = {
  NG: '234', GB: '44', US: '1', CA: '1', IE: '353', FR: '33', DE: '49', NL: '31', BE: '32', ES: '34',
  IT: '39', PT: '351', SE: '46', DK: '45', NO: '47', FI: '358', AT: '43', CH: '41', PL: '48'
}

/** WhatsApp needs the full international number. Customers often type the local one, like 0803. */
export function whatsappUrl(phone: string, country: string): string {
  const digits = phone.replace(/\D/g, '')
  const code = DIAL_CODES[country] ?? ''
  if (phone.trim().startsWith('+')) return `https://wa.me/${digits}`
  if (digits.startsWith('00')) return `https://wa.me/${digits.slice(2)}`
  if (digits.startsWith(code) && digits.length > 10) return `https://wa.me/${digits}`
  return `https://wa.me/${code}${digits.replace(/^0/, '')}`
}

/** `Broad Street`, `Ivory` becomes `broad-street-ivory`. */
export function slugify(...words: string[]): string {
  return words.join(' ').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}
