'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { trackOrderAction } from '@/app/(storefront)/track/actions'
import Photo from './Photo'

const STEPS = ['CONFIRMED', 'PACKED', 'DISPATCHED', 'DELIVERED']

const WORDS = {
  PENDING:    ['Received', 'We have your order and are confirming it.'],
  CONFIRMED:  ['Confirmed', 'We have your order and are getting it ready.'],
  PACKED:     ['Packed', 'It is packed and waiting for the courier.'],
  DISPATCHED: ['On its way', 'The courier has it. Keep your phone reachable.'],
  DELIVERED:  ['Delivered', 'It reached you. We hope it is just right.'],
  CANCELLED:  ['Cancelled', 'This order was cancelled. Nothing is owed.'],
  RETURNED:   ['Returned', 'This order came back to us.'],
}

const when = iso => new Date(iso).toLocaleDateString('en-IN',
  { day: 'numeric', month: 'short', year: 'numeric' })

const field =
  'w-full rounded-2xl border border-line bg-shell px-5 py-3.5 text-[0.95rem] outline-none transition focus:border-gold-500/70'

export default function TrackForm() {
  const [state, action, pending] = useActionState(trackOrderAction, {})
  const order = state?.order

  // Held in state: React clears an uncontrolled form once its action returns,
  // and a failed lookup that also wipes what you typed is a poor way to ask
  // someone to check their order number.
  const [number, setNumber] = useState('')
  const [phone, setPhone] = useState('')

  return (
    <div className="mx-auto max-w-2xl px-5 py-14">
      <h1 className="font-display text-[2.2rem] text-plum-800">Track your order</h1>
      <p className="mt-2 text-[0.95rem] text-muted">
        Your order number is on the confirmation page — it looks like SC-1001.
      </p>

      <form action={action} className="mt-8 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="block">
          <span className="mb-2 block text-[0.82rem] uppercase tracking-[0.16em] text-muted">Order number</span>
          <input name="number" required placeholder="SC-1001" className={field}
            value={number} onChange={e => setNumber(e.target.value)} />
        </label>
        <label className="block">
          <span className="mb-2 block text-[0.82rem] uppercase tracking-[0.16em] text-muted">Mobile number</span>
          <input name="phone" required inputMode="numeric" placeholder="10 digits" className={field}
            value={phone} onChange={e => setPhone(e.target.value)} />
        </label>
        <button type="submit" disabled={pending}
          className="btn-gold h-[3.1rem] rounded-full px-7 text-[0.76rem] uppercase tracking-[0.16em] text-white disabled:opacity-60">
          {pending ? 'Looking…' : 'Find it'}
        </button>
      </form>

      {state?.error && (
        <p role="alert" className="mt-5 rounded-2xl bg-plum-900/5 px-4 py-3 text-[0.9rem] text-plum-800">
          {state.error}{' '}
          <Link href="/contact" className="underline">Ask us</Link> if you cannot find the number.
        </p>
      )}

      {order && (
        <div className="mt-9 space-y-6">
          <div className="rounded-[1.4rem] border border-gold-500/40 bg-cream p-7">
            <p className="eyebrow text-gold-700">{order.number}</p>
            <h2 className="mt-2 font-display text-[1.8rem] text-plum-800">
              {WORDS[order.status]?.[0] ?? order.status}
            </h2>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-ink/80">
              {WORDS[order.status]?.[1]}
            </p>
            <p className="mt-4 text-[0.86rem] text-muted">
              Placed {when(order.placedAt)} · going to {order.city}, {order.state} {order.pincode} ·{' '}
              {order.paymentMethod === 'COD' ? `${order.total} to pay on delivery` : order.total}
            </p>
          </div>

          {!['CANCELLED', 'RETURNED'].includes(order.status) && (
            <ol className="flex gap-2">
              {STEPS.map(stepName => {
                const reached = STEPS.indexOf(order.status) >= STEPS.indexOf(stepName)
                return (
                  <li key={stepName} className="flex-1">
                    <div className={`h-1.5 rounded-full ${reached ? 'bg-gold-500' : 'bg-line'}`} />
                    <p className={`mt-2 text-[0.72rem] uppercase tracking-[0.12em] ${reached ? 'text-plum-800' : 'text-muted'}`}>
                      {WORDS[stepName][0]}
                    </p>
                  </li>
                )
              })}
            </ol>
          )}

          <div className="rounded-[1.4rem] border border-line bg-shell p-6">
            <h3 className="font-display text-[1.2rem] text-plum-800">What is in it</h3>
            <ul className="mt-4 space-y-3">
              {order.items.map(i => (
                <li key={i.id} className="flex gap-3">
                  {i.imageUrl && (
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                      <Photo src={i.imageUrl} alt="" sizes="56px" className="object-cover" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-[0.92rem] leading-snug text-ink">{i.title}</p>
                    <p className="text-[0.78rem] text-muted">{i.label ? i.label + ' · ' : ''}×{i.quantity}</p>
                  </div>
                  <p className="text-[0.92rem] text-plum-800">{i.line}</p>
                </li>
              ))}
            </ul>
          </div>

          {order.events.length > 0 && (
            <div className="rounded-[1.4rem] border border-line bg-shell p-6">
              <h3 className="font-display text-[1.2rem] text-plum-800">What has happened</h3>
              <ul className="mt-4 space-y-3">
                {order.events.map(e => (
                  <li key={e.id} className="flex gap-4 text-[0.9rem]">
                    <span className="w-28 shrink-0 text-muted">{when(e.at)}</span>
                    <span className="text-ink/80">
                      {WORDS[e.status]?.[0] ?? e.status}{e.note ? ` — ${e.note}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-center text-[0.88rem] text-muted">
            Something wrong? <Link href="/contact" className="text-plum-700 underline">Tell us</Link> and
            quote {order.number}.
          </p>
        </div>
      )}
    </div>
  )
}
