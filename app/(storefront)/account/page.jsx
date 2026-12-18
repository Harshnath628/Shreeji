import Link from 'next/link'
import AccountShell from '@/components/account/AccountShell'
import { ProfileForm, PasswordForm } from '@/components/account/ProfileForms'
import { formatINR } from '@/lib/money'
import { prisma } from '@/lib/prisma'
import { requireCustomer } from '@/lib/customer'
import { STATUS_LABEL } from '@/lib/orderStatus'

export const metadata = {
  title: 'Your account',
  robots: { index: false, follow: false },
}

export default async function Page() {
  const customer = await requireCustomer('/account')

  const [orders, addressCount] = await Promise.all([
    prisma.order.findMany({
      where: { customerId: customer.id },
      orderBy: { placedAt: 'desc' },
      take: 3,
      select: { id: true, number: true, status: true, totalPaise: true, placedAt: true },
    }),
    prisma.address.count({ where: { customerId: customer.id } }),
  ])

  return (
    <AccountShell customer={customer} current="/account" title={`Radhe Radhe, ${customer.name.split(' ')[0]}`}
      intro="Everything you have ordered, and the addresses we send it to.">
      <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <h2 className="font-display text-[1.5rem] text-plum-800">Recent orders</h2>
          {orders.length === 0 ? (
            <div className="card-edge mt-5 rounded-2xl bg-cream px-6 py-8">
              <p className="text-[0.95rem] leading-relaxed text-ink/75">
                Nothing yet. Anything you order on {customer.phone} will appear here,
                including orders placed before you made this account.
              </p>
              <Link href="/shop"
                className="mt-5 inline-block text-[0.8rem] uppercase tracking-[0.16em] text-plum-700 underline-offset-4 hover:underline">
                Browse the collection
              </Link>
            </div>
          ) : (
            <>
              <ul className="mt-5 space-y-3">
                {orders.map(o => (
                  <li key={o.id}>
                    <Link href={`/order/${o.id}`}
                      className="card-edge flex items-center justify-between gap-4 rounded-2xl bg-cream px-5 py-4 transition hover:border-gold-500/60">
                      <span>
                        <span className="block font-display text-[1.05rem] text-plum-800">{o.number}</span>
                        <span className="block text-[0.8rem] text-muted">
                          {o.placedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </span>
                      </span>
                      <span className="text-right">
                        <span className="block text-[0.95rem] text-ink">{formatINR(o.totalPaise)}</span>
                        <span className="block text-[0.78rem] uppercase tracking-[0.12em] text-gold-700">
                          {STATUS_LABEL[o.status] ?? o.status}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href="/account/orders"
                className="mt-5 inline-block text-[0.8rem] uppercase tracking-[0.16em] text-plum-700 underline-offset-4 hover:underline">
                All orders
              </Link>
            </>
          )}

          <h2 className="mt-12 font-display text-[1.5rem] text-plum-800">Addresses</h2>
          <p className="mt-3 text-[0.92rem] leading-relaxed text-muted">
            {addressCount === 0
              ? 'None saved. Save one and the checkout fills itself in.'
              : `${addressCount} saved.`}
          </p>
          <Link href="/account/addresses"
            className="mt-4 inline-block text-[0.8rem] uppercase tracking-[0.16em] text-plum-700 underline-offset-4 hover:underline">
            {addressCount === 0 ? 'Add an address' : 'Manage addresses'}
          </Link>
        </div>

        <div className="space-y-10">
          <section className="card-edge rounded-2xl bg-cream p-7">
            <h2 className="font-display text-[1.35rem] text-plum-800">Your details</h2>
            <ProfileForm customer={{ name: customer.name, email: customer.email ?? '', phone: customer.phone }} />
          </section>

          <section className="card-edge rounded-2xl bg-cream p-7">
            <h2 className="font-display text-[1.35rem] text-plum-800">Change password</h2>
            <PasswordForm />
          </section>
        </div>
      </div>
    </AccountShell>
  )
}
