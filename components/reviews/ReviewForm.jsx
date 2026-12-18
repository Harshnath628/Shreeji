'use client'

import { useActionState, useState } from 'react'
import { Button, Field, FormError, inputCls } from '@/components/ui'
import { submitReviewAction } from '@/app/(storefront)/actions'

/**
 * Writing a review.
 *
 * No account needed: most people who buy here will never make one, and a
 * form that demands a password is a form nobody fills in. Signing in only
 * saves typing and makes the "verified buyer" mark automatic.
 */
export default function ReviewForm({ productId, productHandle, signedIn }) {
  const [state, action, pending] = useActionState(submitReviewAction, {})
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)

  if (state?.ok) {
    return (
      <div className="card-edge rounded-2xl bg-cream px-7 py-8">
        <p className="font-display text-[1.25rem] text-plum-800">Thank you</p>
        <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/75">
          Your review has reached us. We read every one before it goes on the page, so it will
          appear here shortly.
        </p>
      </div>
    )
  }

  const shown = hover || rating

  return (
    <form action={action} id="write-a-review" className="card-edge scroll-mt-28 rounded-2xl bg-cream p-7">
      <h3 className="font-display text-[1.35rem] text-plum-800">Write a review</h3>
      <p className="mt-2 text-[0.88rem] leading-relaxed text-muted">
        Tell other families what arrived and how it fitted.
      </p>

      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="productHandle" value={productHandle} />
      <input type="hidden" name="rating" value={rating} />

      {/* Hidden from people, irresistible to bots. */}
      <div className="absolute left-[-9999px]" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-6 space-y-4">
        <FormError>{state?.error}</FormError>

        <fieldset>
          <legend className="text-[0.78rem] uppercase tracking-[0.14em] text-plum-700">
            Your rating
          </legend>
          <div className="mt-2 flex gap-1" onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} type="button"
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                onFocus={() => setHover(n)}
                onBlur={() => setHover(0)}
                aria-label={`${n} out of 5`}
                aria-pressed={rating === n}
                className="rounded p-1 transition focus-visible:ring-2 focus-visible:ring-gold-500/50">
                <svg viewBox="0 0 24 24" className={`h-7 w-7 transition ${
                  n <= shown ? 'text-gold-500 scale-110' : 'text-gold-500/25'}`} fill="currentColor">
                  <path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6L12 16.8 6.6 19.6l1.2-6L3.3 9.4l6.1-.8L12 3Z" />
                </svg>
              </button>
            ))}
          </div>
        </fieldset>

        <Field label="Your name">
          <input name="authorName" required maxLength={60} className={inputCls} />
        </Field>

        <Field label="A line to sum it up" hint="Optional.">
          <input name="title" maxLength={90} className={inputCls} />
        </Field>

        <Field label="Your review">
          <textarea name="body" required minLength={10} maxLength={2000} rows={5}
            className={`${inputCls} resize-y`} />
        </Field>

        {!signedIn && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Mobile number"
              hint="Only to match your order, never shown.">
              <input name="phone" type="tel" inputMode="numeric" className={inputCls} />
            </Field>
            <Field label="Email" hint="Optional, so we can reply.">
              <input name="email" type="email" className={inputCls} />
            </Field>
          </div>
        )}

        <p className="text-[0.82rem] leading-relaxed text-muted">
          We read every review before publishing it. Your number and email are never shown on
          the site.
        </p>

        <Button as="button" type="submit" disabled={pending || rating === 0}>
          {pending ? 'Sending…' : 'Send review'}
        </Button>
      </div>
    </form>
  )
}
