import type { OrderStatus } from '#shared/types/order'

/** What each order status is called when talking to the customer. */
export const ORDER_STATUS: Record<OrderStatus, string> = {
  pending: 'Not paid yet',
  paid: 'Getting it ready',
  shipped: 'On its way',
  delivered: 'Delivered',
  refund_due: 'We owe you a refund',
  refunded: 'Refunded',
  cancelled: 'Cancelled'
}
