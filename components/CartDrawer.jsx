'use client'

import Link from 'next/link'
import { COLOURS, SIZES } from '@/data/catalog'
import { rupees, useStore } from '@/store/StoreContext'
import { Button } from './ui'
import Photo from './Photo'

export default function CartDrawer() {
  const { cartOpen, setCartOpen, lines, subtotal, setQty, removeLine, rules } = useStore()
  const freeAt = rules.freeAbovePaise / 100
  const toFree = Math.max(0, freeAt - subtotal)

  return (
    <>
      <div onClick={() => setCartOpen(false)}
        className={`fixed inset-0 z-50 bg-plum-900/30 backdrop-blur-[2px] transition-opacity duration-400 ${
          cartOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />

      <aside className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-[26rem] flex-col bg-shell shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.22,.8,.25,1)] ${
        cartOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-display text-xl text-plum-800">Your Seva Basket</h2>
          <button onClick={() => setCartOpen(false)} aria-label="Close"
            className="grid h-9 w-9 place-items-center rounded-full text-plum-700 transition hover:bg-lilac-100">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <p className="font-accent text-2xl italic text-plum-600">Your basket is waiting.</p>
            <p className="text-sm text-muted">Nothing added yet. Begin with a poshak or a complete shringar set.</p>
            <Button href="/shop" onClick={() => setCartOpen(false)}>Explore Collection</Button>
          </div>
        ) : (
          <>
            <div className="border-b border-line bg-lilac-50 px-6 py-3 text-center text-[0.8rem] text-plum-700">
              {toFree > 0
                ? <>Add <strong className="font-medium">{rupees(toFree)}</strong> more for free shipping</>
                : freeAt > 0
                  ? <>You have earned free shipping</>
                  : <>Free shipping on every order</>}
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
              {lines.map(l => (
                <div key={l.key} className="flex gap-4">
                  <div className="relative h-28 shrink-0 overflow-hidden rounded-xl" style={{ width: '5.5rem' }}>
                    <Photo src={l.product.image} alt="" sizes="88px" className="object-cover" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display text-[0.98rem] leading-snug text-plum-800">{l.product.name}</h3>
                    <p className="mt-1 text-[0.78rem] text-muted">
                      {COLOURS[l.colour]?.label} · Size {SIZES.find(s => s.id === l.size)?.label} ({SIZES.find(s => s.id === l.size)?.inches})
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-line">
                        <button onClick={() => setQty(l.key, l.qty - 1)} className="px-3 py-1 text-plum-700">&minus;</button>
                        <span className="w-6 text-center text-sm">{l.qty}</span>
                        <button onClick={() => setQty(l.key, l.qty + 1)} className="px-3 py-1 text-plum-700">+</button>
                      </div>
                      <span className="text-sm">{rupees(l.product.price * l.qty)}</span>
                    </div>
                    <button onClick={() => removeLine(l.key)}
                      className="mt-2 text-[0.72rem] uppercase tracking-[0.14em] text-muted underline-offset-4 hover:text-plum-700 hover:underline">
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-line px-6 py-5">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Subtotal</span>
                <span className="font-display text-xl text-plum-800">{rupees(subtotal)}</span>
              </div>
              <p className="mt-1 text-[0.72rem] text-muted">Shipping and taxes calculated at checkout.</p>
              <Button as="a" href="/checkout" onClick={() => setCartOpen(false)}
                className="mt-4 block w-full text-center">
                Proceed to Checkout
              </Button>
              <Link href="/shop" onClick={() => setCartOpen(false)}
                className="mt-3 block text-center text-[0.78rem] uppercase tracking-[0.14em] text-plum-700 underline-offset-4 hover:underline">
                Continue shopping
              </Link>
            </div>
          </>
        )}
      </aside>
    </>
  )
}
