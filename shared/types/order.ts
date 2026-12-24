import type { ProductImage } from './product'

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'refund_due' | 'refunded' | 'cancelled'

export interface BagLine {
  slug: string
  quantity: number
  engraving?: string
}

export interface PricedLine extends BagLine {
  productId: string
  name: string
  colour: string
  image: ProductImage
  field: string
  unitPrice: number
  engravingPrice: number
  lineTotal: number
  /** How many can be bought now. Below `quantity` means the line cannot be filled. */
  available: number
}

export interface Totals {
  currency: string
  subtotal: number
  giftBox: number
  delivery: number
  total: number
}

export interface Quote extends Totals {
  lines: PricedLine[]
  /** Slugs that no longer exist or are hidden. */
  missing: string[]
  purchasable: boolean
}

export interface OrderItemView {
  name: string
  colour: string
  image: ProductImage
  quantity: number
  unitPrice: number
  engraving: string | null
  engravingPrice: number
}

export interface OrderView extends Totals {
  number: string
  status: OrderStatus
  placedAt: string
  email: string
  recipient: string
  address: string[]
  deliveryEstimate: string
  giftNote: string | null
  trackingUrl: string | null
  items: OrderItemView[]
}
