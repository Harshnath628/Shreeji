import Link from 'next/link'

/** The shell every policy page sits in, so they read as one document set. */
/**
 * The policies, in the order a customer meets them: the terms first, because
 * they cover the rest, then the three that decide what happens to an order,
 * then privacy, then a way to ask a person.
 */
const POLICIES = [
  { href: '/terms', label: 'Terms & Conditions' },
  { href: '/returns', label: 'Refund' },
  { href: '/exchange', label: 'Exchange & replacement' },
  { href: '/shipping', label: 'Shipping' },
  { href: '/privacy', label: 'Privacy' },
  { href: '/contact', label: 'Contact' },
]

export function PolicyPage({ title, lede, children, here }) {
  return (
    <>
      <header className="field-lilac border-b border-gold-500/20">
        <div className="mx-auto max-w-[88rem] px-5 py-14 lg:px-10">
          <p className="eyebrow text-gold-700">Shri Ji Collection</p>
          <h1 className="mt-3 font-display text-[2.4rem] leading-tight text-plum-800 sm:text-[3rem]">
            {title}
          </h1>
          {lede && <p className="mt-4 max-w-2xl text-[1rem] leading-relaxed text-ink/75">{lede}</p>}
        </div>
      </header>

      <nav aria-label="Our policies" className="border-b border-line bg-cream-2">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-[0.85rem] lg:px-10">
          {POLICIES.map(({ href, label }) => (
            href === here
              ? <span key={href} aria-current="page"
                  className="font-semibold text-plum-800">{label}</span>
              : <Link key={href} href={href}
                  className="text-muted transition hover:text-plum-700">{label}</Link>
          ))}
        </div>
      </nav>

      <article className="mx-auto max-w-3xl px-5 py-14 lg:px-10">
        {children}

        <div className="mt-14 rounded-[1.3rem] border border-line bg-shell p-6">
          <p className="text-[0.92rem] leading-relaxed text-muted">
            Something not covered here? <Link href="/contact" className="text-plum-700 underline">Write to us</Link>{' '}
            and we will answer properly.
          </p>
        </div>
      </article>
    </>
  )
}

export function H({ children }) {
  return <h2 className="mt-11 font-display text-[1.45rem] text-plum-800 first:mt-0">{children}</h2>
}

export function P({ children }) {
  return <p className="mt-3.5 text-[0.97rem] leading-[1.75] text-ink/80">{children}</p>
}

export function UL({ children }) {
  return <ul className="mt-3.5 space-y-2 pl-5">{children}</ul>
}

export function LI({ children }) {
  return (
    <li className="relative text-[0.97rem] leading-[1.7] text-ink/80 before:absolute before:-left-5 before:text-gold-700 before:content-['\\2022']">
      {children}
    </li>
  )
}

export function OL({ children }) {
  return <ol className="mt-3.5 list-decimal space-y-2 pl-5 marker:text-gold-700">{children}</ol>
}

/**
 * A detail only the business can supply -- its legal name, its address, who
 * the grievance officer is. Rather than print an invented value or a bracket,
 * the page says the detail is not published yet.
 */
export function Pending({ what }) {
  return (
    <span className="rounded bg-lilac-100 px-1.5 py-0.5 text-[0.9em] text-plum-700">
      {what} — to be published
    </span>
  )
}

export function Table({ head, rows }) {
  return (
    <div className="mt-5 overflow-hidden rounded-2xl border border-line">
      <table className="w-full text-[0.92rem]">
        <thead>
          <tr className="bg-cream text-left">
            {head.map(h => <th key={h} className="px-5 py-3 font-medium text-plum-800">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={i % 2 ? 'bg-cream/50' : 'bg-shell'}>
              {r.map((c, j) => <td key={j} className="px-5 py-3 text-ink/80">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
