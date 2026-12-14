import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { formatINR } from '@/lib/money'

export const dynamic = 'force-dynamic'

export default async function Overview() {
  const [live, drafts, lowStock, orders, unfulfilled, revenue, newMessages, subscribers] = await Promise.all([
    prisma.product.count({ where: { status: 'ACTIVE' } }),
    prisma.product.count({ where: { status: 'DRAFT' } }),
    prisma.variant.count({ where: { stock: { lte: 2 } } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: { in: ['CONFIRMED', 'PACKED'] } } }),
    prisma.order.aggregate({
      _sum: { totalPaise: true },
      where: { paymentStatus: 'PAID' },
    }),
    prisma.contactMessage.count({ where: { status: 'NEW' } }),
    prisma.subscriber.count({ where: { unsubscribedAt: null } }),
  ])

  const tiles = [
    ['Items on sale', live, '/admin/products'],
    ['Drafts', drafts, '/admin/products?status=DRAFT'],
    ['Low stock (2 or fewer)', lowStock, '/admin/products'],
    ['Orders', orders, '/admin/orders'],
    ['Waiting to be sent', unfulfilled, '/admin/orders'],
    ['Paid to date', formatINR(revenue._sum.totalPaise ?? 0), '/admin/orders'],
    ['Unread messages', newMessages, '/admin/messages?status=NEW'],
    ['On the WhatsApp list', subscribers, '/admin/subscribers'],
  ]

  return (
    <>
      <h1 className="font-display text-[2rem] text-plum-800">Overview</h1>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map(([label, value, href]) => (
          <Link key={label} href={href}
            className="rounded-[1.4rem] border border-line bg-shell p-6 transition hover:border-gold-500/50">
            <p className="eyebrow text-gold-700">{label}</p>
            <p className="mt-3 font-display text-[2.1rem] text-plum-800">{value}</p>
          </Link>
        ))}
      </div>

      <div className="mt-10 rounded-[1.4rem] border border-line bg-shell p-6">
        <h2 className="font-display text-[1.3rem] text-plum-800">Not built yet</h2>
        <ul className="mt-3 space-y-1.5 text-[0.9rem] text-muted">
          <li>· Checkout, so orders can actually arrive here</li>
          <li>· Razorpay and cash on delivery</li>
          <li>· Photo upload — images are added by web address for now</li>
        </ul>
      </div>
    </>
  )
}
