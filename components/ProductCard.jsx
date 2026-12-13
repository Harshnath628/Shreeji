'use client'

import Link from 'next/link'
import { COLOURS } from '@/data/catalog'
import { FiligreeCorner } from './Motifs'
import { rupees, useStore } from '@/store/StoreContext'

export default function ProductCard({ product, priority }) {
  const { wishlist, toggleWish } = useStore()
  const wished = wishlist.includes(product.id)
  const off = product.mrp ? Math.round((1 - product.price / product.mrp) * 100) : 0

  return (
    <article className="card-lift group h-full">
      <Link href={`/product/${product.id}`} className="block">
        <div className="relative overflow-hidden rounded-[1.6rem] bg-cream-2 transition-shadow duration-700 group-hover:shadow-[0_36px_70px_-42px_rgba(67,6,47,.75)]">
          {/* the aura blooms behind the piece as the pointer arrives */}
          <span className="aura absolute inset-0 z-0" />

          <div className="relative z-10 aspect-square w-full overflow-hidden">
            <img src={product.image} alt={product.name} loading={priority ? 'eager' : 'lazy'}
              className="h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]" />
          </div>

          <FiligreeCorner className="absolute left-2.5 top-2.5 z-20 h-6 w-6 -translate-x-1 -translate-y-1 opacity-0 transition-all duration-700 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-80" />
          <FiligreeCorner className="absolute bottom-2.5 right-2.5 z-20 h-6 w-6 translate-x-1 translate-y-1 rotate-180 opacity-0 transition-all duration-700 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-80" />

          {product.tag && (
            <span className="absolute left-4 top-4 z-20 rounded-full bg-shell/90 px-3 py-1 text-[0.62rem] uppercase tracking-[0.18em] text-plum-700 backdrop-blur">
              {product.tag}
            </span>
          )}
          {off > 0 && (
            <span className="absolute right-4 top-4 z-20 rounded-full bg-plum-800/90 px-2.5 py-1 text-[0.62rem] tracking-wider text-cream">
              {off}% off
            </span>
          )}

          <button onClick={e => { e.preventDefault(); toggleWish(product.id) }}
            aria-label="Save"
            className="absolute bottom-4 right-4 z-20 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-shell/85 text-plum-700 opacity-0 backdrop-blur transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-shell">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill={wished ? 'currentColor' : 'none'}
              stroke="currentColor" strokeWidth="1.5">
              <path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z" />
            </svg>
          </button>
        </div>

        <div className="px-1 pt-4">
          <h3 className="font-display text-[1.07rem] leading-snug text-plum-800 transition-colors duration-500 group-hover:text-plum-600">
            {product.name}
          </h3>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-[0.95rem] text-ink">{rupees(product.price)}</span>
            {product.mrp && <span className="text-[0.82rem] text-muted line-through">{rupees(product.mrp)}</span>}
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            {product.colours.slice(0, 6).map(c => (
              <span key={c} className="h-3 w-3 rounded-full border border-black/10 transition-transform duration-500 group-hover:scale-125"
                style={{ background: COLOURS[c].hex }} title={COLOURS[c].label} />
            ))}
            {product.colours.length > 6 && (
              <span className="ml-1 text-[0.7rem] text-muted">+{product.colours.length - 6}</span>
            )}
          </div>
        </div>
      </Link>
    </article>
  )
}
