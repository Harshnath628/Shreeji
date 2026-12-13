'use client'

import { Button, SectionHead } from '@/components/ui'
import { SIZES } from '@/data/catalog'

export default function Contact() {
  return (
    <>
      <header className="field-lilac border-b border-gold-500/20">
        <div className="mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
          <p className="eyebrow text-gold-700">Contact</p>
          <h1 className="mt-3 font-display text-[2.6rem] text-plum-800 sm:text-[3.2rem]">We are a message away</h1>
          <p className="mt-4 max-w-xl text-[1rem] text-ink/75">
            Unsure of the size? Want a colour we have not listed? Ordering for a griha pravesh next week?
            Tell us and we will help.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-[88rem] gap-14 px-5 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
        <form className="space-y-5" onSubmit={e => e.preventDefault()}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Input label="Your name" />
            <Input label="WhatsApp number" type="tel" />
          </div>
          <Input label="Email (optional)" type="email" />
          <div>
            <label className="mb-2 block text-[0.82rem] uppercase tracking-[0.16em] text-muted">How can we help</label>
            <textarea rows="5"
              className="w-full rounded-2xl border border-line bg-shell px-5 py-4 text-[0.95rem] outline-none transition focus:border-gold-500/70" />
          </div>
          <Button>Send message</Button>
          <p className="text-[0.8rem] text-muted">
            This form is a demonstration — it is not connected yet.
          </p>
        </form>

        <aside className="space-y-10">
          <div className="rounded-[1.5rem] border border-gold-500/30 bg-cream p-8">
            <h2 className="font-display text-[1.3rem] text-plum-800">Faster on WhatsApp</h2>
            <p className="mt-2 text-[0.92rem] leading-relaxed text-muted">
              Send a photo of your Laddu Gopal beside a scale or a ruler and we will tell you the size.
            </p>
            <Button variant="outline" className="mt-6">Chat on WhatsApp</Button>
          </div>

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
          </div>
        </aside>
      </div>
    </>
  )
}

function Input({ label, type = 'text' }) {
  return (
    <div>
      <label className="mb-2 block text-[0.82rem] uppercase tracking-[0.16em] text-muted">{label}</label>
      <input type={type}
        className="w-full rounded-full border border-line bg-shell px-5 py-3.5 text-[0.95rem] outline-none transition focus:border-gold-500/70" />
    </div>
  )
}
