import { prisma } from '@/lib/prisma'
import { formatINR } from '@/lib/money'
import { updateOrderStatusAction } from '@/app/admin/actions'
import { releaseExpiredHolds } from '@/lib/payments'

export const dynamic = 'force-dynamic'

const FLOW = ['PENDING', 'CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'RETURNED']
const LABEL = {
  PENDING: 'Waiting for payment', CONFIRMED: 'Confirmed', PACKED: 'Packed',
  DISPATCHED: 'Sent', DELIVERED: 'Delivered', CANCELLED: 'Cancelled', RETURNED: 'Returned',
}

export default async function OrdersPage() {
  // Unpaid online orders that were abandoned give their stock back on their
  // own, when the next customer reaches the checkout. Doing it here as well
  // means the client is never looking at a list of ghosts.
  try { await releaseExpiredHolds() } catch (e) { console.error(e) }

  const orders = await prisma.order.findMany({
    orderBy: { placedAt: 'desc' },
    include: { items: true },
    take: 100,
  })

  return (
    <>
      <h1 className="font-display text-[2rem] text-plum-800">Orders</h1>

      {orders.length === 0 ? (
        <div className="mt-8 rounded-[1.4rem] border border-line bg-shell px-6 py-12 text-center">
          <p className="font-display text-[1.3rem] text-plum-800">No orders yet.</p>
          <p className="mx-auto mt-3 max-w-md text-[0.92rem] leading-relaxed text-muted">
            Each one will show what was bought, the delivery address and the phone
            number, and you will mark it packed, sent and delivered as you go.
          </p>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map(o => (
            <div key={o.id} className="rounded-[1.4rem] border border-line bg-shell p-5">
              <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <p className="font-display text-[1.15rem] text-plum-800">{o.number}</p>
                <p className="text-[0.88rem] text-muted">
                  {o.customerName} · {o.phone}
                </p>
                <p className="ml-auto text-[1rem] text-plum-800">{formatINR(o.totalPaise)}</p>
              </div>

              <p className="mt-1 text-[0.84rem] text-muted">
                {o.addressLine1}{o.addressLine2 ? `, ${o.addressLine2}` : ''}, {o.city}, {o.state} {o.pincode}
              </p>

              <p className="mt-2 text-[0.84rem] text-muted">
                {o.items.length} item{o.items.length === 1 ? '' : 's'} ·{' '}
                <Money order={o} /> · {o.placedAt.toLocaleDateString('en-IN')}
              </p>

              <ul className="mt-3 space-y-1 text-[0.86rem] text-ink/80">
                {o.items.map(i => (
                  <li key={i.id}>
                    {i.quantity} × {i.productTitle}
                    {i.variantLabel ? ` (${i.variantLabel})` : ''} — {formatINR(i.lineTotalPaise)}
                  </li>
                ))}
              </ul>

              <form action={updateOrderStatusAction} className="mt-4 flex flex-wrap items-center gap-2">
                <input type="hidden" name="orderId" value={o.id} />
                <select name="status" defaultValue={o.status}
                  className="rounded-full border border-line bg-cream px-4 py-1.5 text-[0.84rem] text-plum-800">
                  {FLOW.map(s => <option key={s} value={s}>{LABEL[s]}</option>)}
                </select>
                <input name="note" placeholder="Note (optional)"
                  className="min-w-[12rem] flex-1 rounded-full border border-line bg-cream px-4 py-1.5 text-[0.84rem]" />
                <button className="rounded-full border border-gold-500/60 px-5 py-1.5 text-[0.82rem] text-plum-800 hover:bg-cream">
                  Update
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </>
  )
}

/**
 * Whether the money is in, said plainly.
 *
 * "RAZORPAY / PENDING" is accurate and tells the client nothing they can act
 * on. What they need to know before packing a parcel is whether they have
 * been paid, whether they will be paid at the door, or whether this one is
 * still mid-payment and might vanish.
 */
function Money({ order }) {
  if (order.paymentMethod === 'COD') {
    return order.paymentStatus === 'PAID'
      ? <span className="text-plum-700">Cash collected</span>
      : <span>Cash on delivery — collect {formatINR(order.totalPaise)}</span>
  }

  if (order.paymentStatus === 'PAID') {
    return (
      <span className="text-plum-700">
        Paid online{order.razorpayPaymentId ? ` · ${order.razorpayPaymentId}` : ''}
      </span>
    )
  }
  if (order.paymentStatus === 'FAILED') return <span>Payment failed — not to be packed</span>
  return <span>Payment not finished — do not pack yet</span>
}
