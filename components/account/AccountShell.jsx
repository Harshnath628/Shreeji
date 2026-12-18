import Link from 'next/link'
import { signOutAction } from '@/app/(storefront)/account/actions'

const TABS = [
  ['/account', 'Overview'],
  ['/account/orders', 'My orders'],
  ['/account/addresses', 'Addresses'],
]

/**
 * The frame every signed-in page sits in. The heading band is one of the
 * dark grounds, so the account reads as its own place on the site rather
 * than as another cream page with a different heading.
 */
export default function AccountShell({ customer, current, title, intro, children }) {
  return (
    <>
      <section className="field-deep grain relative border-b border-gold-500/30">
        <div className="relative mx-auto max-w-[72rem] px-5 py-16 lg:px-10">
          <p className="eyebrow text-gold-400">Your account</p>
          <h1 className="mt-3 font-display text-[2.2rem] text-cream sm:text-[2.8rem]">{title}</h1>
          {intro && <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-cream/70">{intro}</p>}

          <div className="mt-9 flex flex-wrap items-center gap-2">
            {TABS.map(([href, label]) => (
              <Link key={href} href={href}
                className={`rounded-full border px-5 py-2.5 text-[0.82rem] tracking-wide transition ${
                  current === href
                    ? 'border-gold-400 bg-gold-400/15 text-gold-200'
                    : 'border-gold-200/25 text-cream/75 hover:border-gold-400/60 hover:text-cream'}`}>
                {label}
              </Link>
            ))}
            <form action={signOutAction} className="ml-auto">
              <button type="submit"
                className="rounded-full border border-gold-200/25 px-5 py-2.5 text-[0.82rem] tracking-wide text-cream/70 transition hover:border-gold-400/60 hover:text-cream">
                Sign out
              </button>
            </form>
          </div>

          <p className="mt-6 text-[0.84rem] text-cream/55">
            Signed in as {customer.name} · {customer.phone}
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[72rem] px-5 py-16 lg:px-10">{children}</div>
    </>
  )
}
