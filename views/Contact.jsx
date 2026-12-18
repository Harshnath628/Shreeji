import Link from 'next/link'
import ContactForm from '@/components/ContactForm'
import { SectionHead } from '@/components/ui'
import { SIZES } from '@/data/catalog'
import { contactLines, getShop, whatsappLink } from '@/lib/shop'

export default async function Contact({ topic }) {
  const shop = await getShop()
  const wa = whatsappLink(shop, 'Namaste, I have a question about a poshak.')
  const lines = contactLines(shop)

  return (
    <>
      <header className="field-lilac border-b border-gold-500/20">
        <div className="mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
          <p className="eyebrow text-gold-700">Contact</p>
          <h1 className="mt-3 font-display text-[2.6rem] text-plum-800 sm:text-[3.2rem]">We&rsquo;d love to hear from you</h1>
          <p className="mt-4 max-w-xl text-[1rem] text-ink/75">
            For product enquiries, order-related questions, exchange requests or any other
            assistance, please do reach out. We will be happy to help.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-[88rem] gap-14 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
        <ContactForm defaultTopic={topic} />

        <aside className="space-y-10">
          {wa && (
            <div className="rounded-[1.5rem] border border-gold-500/30 bg-cream p-8">
              <h2 className="font-display text-[1.3rem] text-plum-800">Faster on WhatsApp</h2>
              <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">
                Send a photo of your Laddu Gopal beside a scale or a ruler and we will tell you the size.
              </p>
              <a href={wa} target="_blank" rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center rounded-full border border-gold-500/60 bg-shell/70 px-8 py-3.5 text-[0.78rem] uppercase tracking-[0.18em] text-plum-800 transition hover:border-gold-500 hover:bg-shell">
                Chat on WhatsApp
              </a>
            </div>
          )}

          {lines.length > 0 && (
            <div className="rounded-[1.5rem] border border-line bg-shell p-8">
              <h2 className="font-display text-[1.3rem] text-plum-800">How to reach us</h2>
              <dl className="mt-4 space-y-2.5 text-[0.92rem]">
                {lines.map(([k, v]) => (
                  <div key={k} className="flex gap-3">
                    <dt className="w-24 shrink-0 text-muted">{k}</dt>
                    <dd className="text-ink/80">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div>
            <SectionHead align="left" eyebrow="Size guide" title="Measuring His size" />
            <p className="mt-4 text-[0.93rem] leading-relaxed text-muted">
              Measure from the base of the seat to the top of the head, not including the mukut.
              Match the height below to the number.
            </p>
            <div className="mt-6 overflow-hidden rounded-2xl border border-line">
              {SIZES.map((s, i) => (
                <div key={s.id}
                  className={`flex items-center justify-between px-6 py-3 text-[0.9rem] ${i % 2 ? 'bg-cream' : 'bg-shell'}`}>
                  <span className="text-plum-800">{s.label}</span>
                  <span className="text-muted">{s.inches}</span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[0.88rem] text-muted">
              The full guide, with what to do between two sizes, is on the{' '}
              <Link href="/size-guide" className="text-plum-700 underline">size guide page</Link>.
            </p>
          </div>

          <div className="text-[0.88rem] leading-relaxed text-muted">
            Before you order, it is worth reading our{' '}
            <Link href="/shipping" className="text-plum-700 underline">shipping</Link> and{' '}
            <Link href="/returns" className="text-plum-700 underline">returns</Link> pages.
          </div>
        </aside>
      </div>
    </>
  )
}
