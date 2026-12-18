import Image from 'next/image'
import Link from 'next/link'
import AccountShell from '@/components/account/AccountShell'
import { formatINR } from '@/lib/money'
import { prisma } from '@/lib/prisma'
import { requireCustomer } from '@/lib/customer'
import { STATUS_LABEL, STATUS_TONE } from '@/lib/orderStatus'

export const metadata = { title: 'Your orders', robots: { index: false, follow: false } }

export default async function Page() {
  const customer = await requireCustomer('/account/orders')

  const orders = await prisma.order.findMany({
    where: { customerId: customer.id },
    orderBy: { placedAt: 'desc' },
    include: {
      items: {
        select: {
          id: true, productTitle: true, productHandle: true,
          variantLabel: true, quantity: true, lineTotalPaise: true, imageUrl: true,
        },
      },
    },
  })

  return (
    <AccountShell customer={customer} current="/account/orders" title="Your orders"
      intro="Everything ordered on your number, oldest kept as long as the shop keeps its books.">
      {orders.length === 0 ? (
        <div className="card-edge mx-auto max-w-lg rounded-2xl bg-cream px-7 py-10 text-center">
          <p className="font-display text-[1.3rem] text-plum-800">Nothing here yet</p>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">
            Anything ordered on {customer.phone} will appear here by itself.
          </p>
          <Link href="/shop"
            className="btn-gold mt-7 inline-flex rounded-full px-8 py-3.5 text-[0.78rem] uppercase tracking-[0.18em] text-white">
            Browse the collection
          </Link>
        </div>
      ) : (
        <ul className="space-y-6">
          {orders.map(o => (
            <li key={o.id} className="card-edge overflow-hidden rounded-[1.4rem] bg-cream">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-cream-2 px-6 py-4">
                <div>
                  <p className="font-display text-[1.15rem] text-plum-800">{o.number}</p>
                  <p className="text-[0.8rem] text-muted">
                    {o.placedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {' · '}{o.paymentMethod === 'COD' ? 'Cash on delivery' : 'Paid online'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[1rem] text-ink">{formatINR(o.totalPaise)}</p>
                  <p className={`text-[0.78rem] uppercase tracking-[0.12em] ${STATUS_TONE[o.status] ?? 'text-muted'}`}>
                    {STATUS_LABEL[o.status] ?? o.status}
                  </p>
                </div>
              </div>

              <ul className="divide-y divide-line/70">
                {o.items.map(it => (
                  <li key={it.id} className="flex items-center gap-4 px-6 py-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-2">
                      {it.imageUrl && (
                        <Image src={it.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link href={`/product/${it.productHandle}`}
                        className="block truncate text-[0.95rem] text-plum-800 hover:underline">
                        {it.productTitle}
                      </Link>
                      <p className="text-[0.8rem] text-muted">
                        {it.variantLabel ? `${it.variantLabel} · ` : ''}Qty {it.quantity}
                      </p>
                    </div>
                    <p className="text-[0.9rem] text-ink">{formatINR(it.lineTotalPaise)}</p>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-5 border-t border-line px-6 py-4 text-[0.82rem]">
                <Link href={`/order/${o.id}`} className="text-plum-700 underline-offset-4 hover:underline">
                  Full details
                </Link>
                {o.status === 'DELIVERED' && o.items[0] && (
                  <Link href={`/product/${o.items[0].productHandle}#write-a-review`}
                    className="text-plum-700 underline-offset-4 hover:underline">
                    Write a review
                  </Link>
                )}
                <Link href="/contact?topic=About+an+order"
                  className="text-muted underline-offset-4 hover:underline">
                  Something wrong?
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </AccountShell>
  )
}
