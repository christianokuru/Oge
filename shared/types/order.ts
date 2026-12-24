import type { ProductImage, ProductKind } from './product'

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'refund_due' | 'refunded' | 'cancelled'

export interface BagLine {
  slug: string
  quantity: number
  engraving?: string
}

export interface PricedLine extends BagLine {
  productId: string
  kind: ProductKind
  name: string
  colour: string
  image: ProductImage
  field: string
  unitPrice: number
  engravingPrice: number
  lineTotal: number
  /** The product cannot take the engraving asked for, so the line cannot be bought as it is. */
  engravingUnavailable: boolean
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
  field: string
  kind: ProductKind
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
  /** Already saved to someone's account. */
  claimed: boolean
  items: OrderItemView[]
}

/** One row in the signed-in customer's order list. `token` opens the full order. */
export interface AccountOrder {
  token: string
  number: string
  status: OrderStatus
  placedAt: string
  total: number
  currency: string
  items: Pick<OrderItemView, 'name' | 'colour' | 'image' | 'field' | 'kind' | 'quantity'>[]
}
