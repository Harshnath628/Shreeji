import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { signOutAction } from '@/app/admin/actions'

const NAV = [
  { href: '/admin', label: 'Overview' },
  { href: '/admin/products', label: 'Items' },
  { href: '/admin/orders', label: 'Orders' },
  { href: '/admin/messages', label: 'Messages' },
  { href: '/admin/reviews', label: 'Reviews' },
  { href: '/admin/subscribers', label: 'List' },
  { href: '/admin/settings', label: 'Shop details' },
]

export default async function SignedInLayout({ children }) {
  // Every page under this layout is behind the session check.
  const admin = await requireAdmin()

  return (
    <>
      <header className="border-b border-line bg-shell">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4">
          <Link href="/admin" className="shrink-0">
            <img src="/images/logo-mark.png" alt="Shri Ji Collection" className="h-10 w-auto" />
          </Link>
          <nav className="flex items-center gap-5">
            {NAV.map(n => (
              <Link key={n.href} href={n.href}
                className="text-[0.9rem] text-ink/75 transition hover:text-plum-700">
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <Link href="/" className="text-[0.85rem] text-muted hover:text-plum-700">View the shop</Link>
            <span className="hidden text-[0.85rem] text-muted sm:inline">{admin.name}</span>
            <form action={signOutAction}>
              <button className="rounded-full border border-line px-4 py-1.5 text-[0.8rem] text-plum-800 transition hover:border-gold-500/60 hover:bg-cream">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
    </>
  )
}
