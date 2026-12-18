'use client'

import { useActionState } from 'react'
import { subscribeAction } from '@/app/(storefront)/actions'

/**
 * `onDark` is passed where the form sits on one of the dark bands — the
 * footer, for instance. The shell-white field disappears into cream paper
 * and glares on plum, so the two grounds need different treatment.
 */
export default function NewsletterForm({ onDark = false }) {
  const [state, action, pending] = useActionState(subscribeAction, {})

  if (state?.ok) {
    return (
      <p className={`mt-5 rounded-2xl border px-5 py-4 text-[0.88rem] leading-relaxed ${
        onDark
          ? 'border-gold-400/40 bg-cream/8 text-cream/80'
          : 'border-gold-500/40 bg-shell text-ink/80'}`}>
        You are on the list. We send a message when a new collection arrives, and never more than
        that.
      </p>
    )
  }

  return (
    <>
      <form action={action}
        className={`mt-5 flex overflow-hidden rounded-full border ${
          onDark ? 'border-gold-400/35 bg-cream/8' : 'border-gold-500/40 bg-shell'}`}>
        <input name="phone" type="tel" required inputMode="numeric" aria-label="WhatsApp number"
          placeholder="WhatsApp number"
          className={`w-full bg-transparent px-5 py-3 text-sm outline-none ${
            onDark ? 'text-cream placeholder:text-cream/45' : 'placeholder:text-muted/70'}`} />
        <button type="submit" disabled={pending}
          className="btn-gold shrink-0 px-5 text-[0.7rem] uppercase tracking-[0.16em] text-white disabled:opacity-60">
          {pending ? '…' : 'Join'}
        </button>
      </form>
      {state?.error && (
        <p role="alert" className={`mt-2 text-[0.8rem] ${onDark ? 'text-gold-200' : 'text-plum-800'}`}>
          {state.error}
        </p>
      )}
    </>
  )
}
