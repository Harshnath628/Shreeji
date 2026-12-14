'use client'

import { useActionState } from 'react'
import { sendMessageAction } from '@/app/(storefront)/actions'

const TOPICS = [
  'A question about sizing',
  'A colour or style you do not see',
  'An order I have placed',
  'Bulk or wholesale',
  'Something else',
]

const field =
  'w-full rounded-2xl border border-line bg-shell px-5 py-3.5 text-[0.95rem] outline-none transition focus:border-gold-500/70'

export default function ContactForm({ defaultTopic }) {
  const [state, action, pending] = useActionState(sendMessageAction, {})

  if (state?.ok) {
    return (
      <div className="rounded-[1.4rem] border border-gold-500/40 bg-cream p-8">
        <h2 className="font-display text-[1.5rem] text-plum-800">Your message is with us</h2>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/80">
          Thank you. We read every message and reply on the number you gave us, usually the same
          day. If it is urgent, WhatsApp reaches us fastest.
        </p>
      </div>
    )
  }

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Your name" name="name" required autoComplete="name" />
        <Field label="WhatsApp number" name="phone" type="tel" required
          inputMode="numeric" autoComplete="tel" placeholder="10 digits" />
      </div>

      <Field label="Email (optional)" name="email" type="email" autoComplete="email" />

      <div>
        <label htmlFor="topic" className="mb-2 block text-[0.82rem] uppercase tracking-[0.16em] text-muted">
          What is it about
        </label>
        <select id="topic" name="topic" defaultValue={defaultTopic || TOPICS[0]} className={field}>
          {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="mb-2 block text-[0.82rem] uppercase tracking-[0.16em] text-muted">
          How can we help
        </label>
        <textarea id="message" name="message" rows="5" required maxLength={2000} className={field} />
      </div>

      {state?.error && (
        <p role="alert" className="rounded-2xl bg-plum-900/5 px-4 py-3 text-[0.88rem] text-plum-800">
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending}
        className="btn-gold rounded-full px-8 py-3.5 text-[0.78rem] uppercase tracking-[0.18em] text-white disabled:opacity-60">
        {pending ? 'Sending…' : 'Send message'}
      </button>

      <p className="text-[0.8rem] text-muted">
        We use your number only to answer you. Nothing is shared with anyone.
      </p>
    </form>
  )
}

function Field({ label, name, type = 'text', ...rest }) {
  return (
    <div>
      <label htmlFor={name} className="mb-2 block text-[0.82rem] uppercase tracking-[0.16em] text-muted">
        {label}
      </label>
      <input id={name} name={name} type={type} className={field} {...rest} />
    </div>
  )
}
