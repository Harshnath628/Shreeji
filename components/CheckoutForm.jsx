'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useActionState, useEffect, useRef, useState } from 'react'
import { placeOrderAction, quoteAction } from '@/app/(storefront)/checkout/actions'
import { useStore } from '@/store/StoreContext'
import { Button } from '@/components/ui'
import Photo from './Photo'

const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Delhi',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand',
  'Karnataka', 'Kerala', 'Ladakh', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Lakshadweep',
]

const rupees = paise => '₹' + (paise / 100).toLocaleString('en-IN')

const field =
  'mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-3 text-[0.95rem] outline-none focus:border-gold-500'

function Label({ children, hint }) {
  return (
    <span className="eyebrow text-gold-700">
      {children}
      {hint && <span className="ml-2 normal-case tracking-normal text-muted">{hint}</span>}
    </span>
  )
}

export default function CheckoutForm() {
  const { cart, clearCart, hydrated } = useStore()
  const router = useRouter()
  const [state, action, pending] = useActionState(placeOrderAction, {})
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(true)
  const sent = useRef(false)

  /**
   * Held in state rather than left to the DOM. React clears an uncontrolled
   * form once its action returns, so a single validation message used to wipe
   * the whole address and make the customer type it again.
   */
  const [f, setF] = useState({
    customerName: '', phone: '', email: '', addressLine1: '', addressLine2: '',
    landmark: '', pincode: '', city: '', state: '', customerNote: '',
  })
  const bind = name => ({
    name,
    value: f[name],
    onChange: e => setF(prev => ({ ...prev, [name]: e.target.value })),
  })

  // Everything shown here is priced by the server, so the figure on screen is
  // the figure the order is written with.
  useEffect(() => {
    // Not before the stored basket has been read back, or the first quote is
    // for an empty basket and is thrown away a moment later.
    if (!hydrated) return
    let alive = true
    setLoading(true)
    quoteAction(cart, 'COD').then(q => { if (alive) { setQuote(q); setLoading(false) } })
    return () => { alive = false }
  }, [cart, hydrated])

  // Once, and only once. Emptying the basket makes the store hand back a new
  // clearCart, which re-runs this effect; without the guard each pass starts
  // the navigation again and cancels the one already in flight, so the
  // customer never leaves the checkout page.
  useEffect(() => {
    if (sent.current || !state?.ok || !state.id) return
    sent.current = true
    clearCart()
    router.push(`/order/${state.id}`)
  }, [state, clearCart, router])

  if (!hydrated) {
    return <div className="min-h-[60vh]" aria-busy="true" />
  }

  if (cart.length === 0 && !state?.ok) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <h1 className="font-display text-[2rem] text-plum-800">Your basket is empty</h1>
        <p className="mt-3 text-[0.95rem] text-muted">
          Add a poshak or a shringar set and it will appear here.
        </p>
        <Button as="a" href="/shop" className="mt-7 inline-block">Go to the shop</Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="font-display text-[2.2rem] text-plum-800">Checkout</h1>
      <p className="mt-2 text-[0.92rem] text-muted">
        Cash on delivery. You pay the courier when the parcel reaches you.
      </p>

      <form action={action} className="mt-9 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:items-start">
        <input type="hidden" name="lines" value={JSON.stringify(cart)} />
        <input type="hidden" name="paymentMethod" value="COD" />

        <section className="rounded-[1.4rem] border border-line bg-shell p-6">
          <h2 className="font-display text-[1.3rem] text-plum-800">Where should it go?</h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <Label>Full name</Label>
              <input {...bind('customerName')} required autoComplete="name" className={field} />
            </label>

            <label className="block">
              <Label>Mobile number</Label>
              <input {...bind('phone')} required inputMode="numeric" autoComplete="tel"
                placeholder="10 digits" className={field} />
            </label>

            <label className="block">
              <Label hint="optional">Email</Label>
              <input {...bind('email')} type="email" autoComplete="email" className={field} />
            </label>

            <label className="block sm:col-span-2">
              <Label>House number and street</Label>
              <input {...bind('addressLine1')} required autoComplete="address-line1" className={field} />
            </label>

            <label className="block sm:col-span-2">
              <Label hint="optional">Area, colony</Label>
              <input {...bind('addressLine2')} autoComplete="address-line2" className={field} />
            </label>

            <label className="block">
              <Label hint="optional">Landmark</Label>
              <input {...bind('landmark')} className={field} />
            </label>

            <label className="block">
              <Label>PIN code</Label>
              <input {...bind('pincode')} required inputMode="numeric" autoComplete="postal-code"
                maxLength={6} className={field} />
            </label>

            <label className="block">
              <Label>Town or city</Label>
              <input {...bind('city')} required autoComplete="address-level2" className={field} />
            </label>

            <label className="block">
              <Label>State</Label>
              <select {...bind('state')} required autoComplete="address-level1" className={field}>
                <option value="" disabled>Choose a state</option>
                {STATES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>

            <label className="block sm:col-span-2">
              <Label hint="optional — a size note, a delivery instruction">Anything we should know?</Label>
              <textarea {...bind('customerNote')} rows={2} maxLength={500} className={field} />
            </label>
          </div>
        </section>

        <section className="rounded-[1.4rem] border border-line bg-shell p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-[1.3rem] text-plum-800">Your order</h2>

          {loading && <p className="mt-4 text-[0.9rem] text-muted">Checking prices and stock…</p>}

          {quote && (
            <>
              <ul className="mt-4 space-y-3">
                {quote.items.map(i => (
                  <li key={i.variantId} className="flex gap-3">
                    {i.imageUrl && (
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl">
                        <Photo src={i.imageUrl} alt="" sizes="56px" className="object-cover" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-[0.9rem] leading-snug text-ink">{i.productTitle}</p>
                      <p className="text-[0.78rem] text-muted">
                        {i.variantLabel ? i.variantLabel + ' · ' : ''}×{i.quantity}
                      </p>
                    </div>
                    <p className="text-[0.9rem] text-plum-800">{rupees(i.lineTotalPaise)}</p>
                  </li>
                ))}
              </ul>

              <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[0.9rem]">
                <div className="flex justify-between">
                  <dt className="text-muted">Items</dt>
                  <dd>{rupees(quote.itemsSubtotalPaise)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery</dt>
                  <dd>{quote.shippingPaise === 0 ? 'Free' : rupees(quote.shippingPaise)}</dd>
                </div>
                {quote.codFeePaise > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Cash on delivery</dt>
                    <dd>{rupees(quote.codFeePaise)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-line pt-3 font-display text-[1.2rem] text-plum-800">
                  <dt>To pay on delivery</dt>
                  <dd>{rupees(quote.totalPaise)}</dd>
                </div>
              </dl>
            </>
          )}

          {quote?.issues?.length > 0 && (
            <div className="mt-4 rounded-2xl border border-gold-500/40 bg-cream px-4 py-3">
              <p className="text-[0.82rem] font-medium text-plum-800">
                {quote.items.length
                  ? 'These are no longer available and have been left out:'
                  : 'Nothing in your basket is available at the moment:'}
              </p>
              <ul className="mt-2 space-y-1">
                {quote.issues.map((i, n) => (
                  <li key={i.handle + n} className="text-[0.82rem] leading-snug text-muted">
                    {i.title ? <span className="text-ink">{i.title}</span> : 'An item'} — {i.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {state?.error && (
            <p role="alert" className="mt-4 rounded-2xl bg-plum-900/5 px-4 py-3 text-[0.88rem] text-plum-800">
              {state.error}
            </p>
          )}

          <button
            type="submit" disabled={pending || loading || !quote?.items.length}
            className="btn-gold mt-6 w-full rounded-full px-8 py-4 text-[0.78rem] uppercase tracking-[0.18em] text-white disabled:opacity-60">
            {pending ? 'Placing the order…' : 'Place order'}
          </button>

          <p className="mt-3 text-center text-[0.78rem] leading-relaxed text-muted">
            No payment is taken now. You pay the courier in cash when it arrives.
          </p>

          <Link href="/shop" className="mt-4 block text-center text-[0.85rem] text-muted hover:text-plum-700">
            Keep shopping
          </Link>
        </section>
      </form>
    </div>
  )
}
