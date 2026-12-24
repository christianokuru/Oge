import type { OrderItemView, OrderStatus } from './order'
import type { ProductImage, ProductKind } from './product'

export const ORDER_STATUSES = [
  'pending', 'paid', 'shipped', 'delivered', 'refund_due', 'refunded', 'cancelled'
] as const satisfies OrderStatus[]

export interface AdminOrderRow {
  id: string
  number: number
  status: OrderStatus
  recipient: string
  city: string
  country: string
  total: number
  currency: string
  placedAt: string
  /** What is in the parcel, for example "Marina Laterite, 2 Balogun Danfo". */
  contents: string
  /** Engraving, gift box or gift note: this parcel takes longer to prepare. */
  personal: boolean
}

export interface AdminOrderPage {
  orders: AdminOrderRow[]
  page: number
  hasMore: boolean
}

export interface AdminOrder {
  id: string
  number: number
  status: OrderStatus
  placedAt: string
  paidAt: string | null
  email: string
  phone: string
  recipient: string
  line1: string
  line2: string | null
  city: string
  region: string | null
  postcode: string | null
  country: string
  zone: string
  giftNote: string | null
  currency: string
  subtotal: number
  giftBox: number
  delivery: number
  total: number
  trackingUrl: string | null
  items: OrderItemView[]
  /** The payment in the Stripe dashboard, once there is one. */
  paymentUrl: string | null
}

export interface AdminProductRow {
  id: string
  slug: string
  kind: ProductKind
  family: string
  name: string
  colour: string
  price: number
  currency: string
  stock: number
  visible: boolean
  field: string
  image: ProductImage
  /** People who asked to hear when it is back. */
  waiting: number
}

export interface Takings {
  total: number
  orders: number
}

export interface AdminOverview {
  toShip: { count: number, orders: AdminOrderRow[] }
  refundsDue: { count: number, orders: AdminOrderRow[] }
  lowStock: AdminProductRow[]
  week: Takings
  month: Takings
  currency: string
}
