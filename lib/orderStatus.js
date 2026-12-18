/**
 * What each order status is called on the shop side of the site.
 *
 * The enum is written for the database; this is written for someone waiting
 * for a parcel. Kept apart from lib/orders.js so a client component can
 * import it without dragging Prisma in with it.
 */
export const STATUS_LABEL = {
  PENDING: 'Awaiting payment',
  CONFIRMED: 'Confirmed',
  PACKED: 'Packed',
  DISPATCHED: 'On its way',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURNED: 'Returned',
}

/** The colour each status is shown in. */
export const STATUS_TONE = {
  PENDING: 'text-muted',
  CONFIRMED: 'text-gold-700',
  PACKED: 'text-gold-700',
  DISPATCHED: 'text-plum-700',
  DELIVERED: 'text-plum-800',
  CANCELLED: 'text-muted',
  RETURNED: 'text-muted',
}
