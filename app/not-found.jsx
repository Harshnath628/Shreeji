import Link from 'next/link'

export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main className="field-cream grid min-h-[70vh] place-items-center px-5 text-center">
      <div>
        <p className="eyebrow text-gold-700">Not found</p>
        <h1 className="mt-4 font-display text-[2.4rem] leading-tight text-plum-800">
          This page has gone quiet.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[0.98rem] leading-relaxed text-muted">
          The page you were looking for is not here. It may have been moved, or the
          link may have a typo in it.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-gold inline-flex items-center rounded-full px-8 py-3.5 text-[0.78rem] uppercase tracking-[0.18em] text-white">
            Back to home
          </Link>
          <Link href="/shop" className="inline-flex items-center rounded-full border border-gold-500/60 bg-shell/70 px-8 py-3.5 text-[0.78rem] uppercase tracking-[0.18em] text-plum-800 transition hover:bg-shell">
            Browse the shop
          </Link>
        </div>
      </div>
    </main>
  )
}
