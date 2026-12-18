import Link from 'next/link'

/**
 * The frame around sign-in and registration. A server component on purpose:
 * only the form inside it needs to be interactive.
 */
export default function AuthFrame({ title, lede, children }) {
  return (
    <section className="field-deep grain relative min-h-[70vh]">
      <div className="relative mx-auto max-w-md px-5 py-20">
        <div className="text-center">
          <p className="eyebrow text-gold-400">Shri Ji Collection</p>
          <h1 className="mt-3 font-display text-[2.3rem] text-cream">{title}</h1>
          <p className="mt-3 text-[0.92rem] leading-relaxed text-cream/70">{lede}</p>
        </div>

        <div className="card-edge mt-10 rounded-[1.6rem] bg-shell p-7 sm:p-9">
          {children}
        </div>

        <p className="mt-7 text-center text-[0.84rem] leading-relaxed text-cream/55">
          You never need an account to buy anything here. It only saves you typing.{' '}
          <Link href="/track" className="text-gold-200 underline underline-offset-4">
            Track an order without one
          </Link>
        </p>
      </div>
    </section>
  )
}
