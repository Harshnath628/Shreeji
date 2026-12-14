'use client'

import { useActionState } from 'react'
import { subscribeAction } from '@/app/(storefront)/actions'

export default function NewsletterForm() {
  const [state, action, pending] = useActionState(subscribeAction, {})

  if (state?.ok) {
    return (
      <p className="mt-5 rounded-2xl border border-gold-500/40 bg-shell px-5 py-4 text-[0.88rem] leading-relaxed text-ink/80">
        You are on the list. We send a message when a new collection arrives, and never more than
        that.
      </p>
    )
  }

  return (
    <>
      <form action={action} className="mt-5 flex overflow-hidden rounded-full border border-gold-500/40 bg-shell">
        <input name="phone" type="tel" required inputMode="numeric" aria-label="WhatsApp number"
          placeholder="WhatsApp number"
          className="w-full bg-transparent px-5 py-3 text-sm outline-none placeholder:text-muted/70" />
        <button type="submit" disabled={pending}
          className="btn-gold shrink-0 px-5 text-[0.7rem] uppercase tracking-[0.16em] text-white disabled:opacity-60">
          {pending ? '…' : 'Join'}
        </button>
      </form>
      {state?.error && (
        <p role="alert" className="mt-2 text-[0.8rem] text-plum-800">{state.error}</p>
      )}
    </>
  )
}
