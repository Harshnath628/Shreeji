import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { formatINR } from '@/lib/money'
import { getSettings } from '@/lib/checkout'
import Photo from '@/components/Photo'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Order placed',
  // An order page holds a name, a phone number and an address.
  robots: { index: false, follow: false },
}

export default async function OrderPage({ params }) {
  const { id } = await params

  const [order, settings] = await Promise.all([
    prisma.order.findUnique({ where: { id }, include: { items: true } }),
    getSettings(),
  ])
  if (!order) notFound()

  const days = settings['dispatch.workingDays']

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <div className="rounded-[1.6rem] border border-line bg-shell p-8 text-center">
        <p className="eyebrow text-gold-700">Thank you</p>
        <h1 className="mt-3 font-display text-[2.1rem] leading-tight text-plum-800">
          Your order is placed
        </h1>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
          We have it, {order.customerName.split(' ')[0]}. Your order number is{' '}
          <strong className="text-plum-800">{order.number}</strong>. Please keep it for
          any questions.
        </p>
      </div>

      <div className="mt-6 rounded-[1.4rem] border border-line bg-shell p-6">
        <h2 className="font-display text-[1.25rem] text-plum-800">What you ordered</h2>
        <ul className="mt-4 space-y-3">
          {order.items.map(i => (
            <li key={i.id} className="flex gap-3">
              {i.imageUrl && (
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl">
                  <Photo src={i.imageUrl} alt="" sizes="64px" className="object-cover" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[0.95rem] leading-snug text-ink">{i.productTitle}</p>
                <p className="text-[0.8rem] text-muted">
                  {i.variantLabel ? i.variantLabel + ' · ' : ''}×{i.quantity}
                </p>
              </div>
              <p className="text-[0.95rem] text-plum-800">{formatINR(i.lineTotalPaise)}</p>
            </li>
          ))}
        </ul>

        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[0.9rem]">
          <div className="flex justify-between">
            <dt className="text-muted">Items</dt><dd>{formatINR(order.itemsSubtotalPaise)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd>{order.shippingPaise === 0 ? 'Free' : formatINR(order.shippingPaise)}</dd>
          </div>
          {order.codFeePaise > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted">Cash on delivery</dt><dd>{formatINR(order.codFeePaise)}</dd>
            </div>
          )}
          <div className="flex justify-between border-t border-line pt-3 font-display text-[1.25rem] text-plum-800">
            <dt>To pay on delivery</dt><dd>{formatINR(order.totalPaise)}</dd>
          </div>
        </dl>
      </div>

      <div className="mt-6 rounded-[1.4rem] border border-line bg-shell p-6">
        <h2 className="font-display text-[1.25rem] text-plum-800">Going to</h2>
        <p className="mt-3 text-[0.92rem] leading-relaxed text-ink/80">
          {order.customerName}<br />
          {order.addressLine1}{order.addressLine2 ? <>, {order.addressLine2}</> : null}<br />
          {order.landmark ? <>{order.landmark}<br /></> : null}
          {order.city}, {order.state} {order.pincode}<br />
          {order.phone}
        </p>
        <p className="mt-4 text-[0.88rem] leading-relaxed text-muted">
          We pack and send within about {days} working {days === 1 ? 'day' : 'days'}, and
          will call you on {order.phone} if anything needs checking. Please keep{' '}
          {formatINR(order.totalPaise)} in cash ready for the courier.
        </p>
      </div>

      <div className="mt-8 text-center">
        <Link href="/shop" className="text-[0.9rem] text-plum-700 underline hover:text-plum-900">
          Continue shopping
        </Link>
      </div>
    </div>
  )
}
