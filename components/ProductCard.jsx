'use client'

import Link from 'next/link'
import { COLOURS } from '@/data/catalog'
import Photo from './Photo'
import { FiligreeCorner } from './Motifs'
import { rupees, useStore } from '@/store/StoreContext'

export default function ProductCard({ product, priority }) {
  const { wishlist, toggleWish } = useStore()
  const wished = wishlist.includes(product.id)
  const off = product.mrp ? Math.round((1 - product.price / product.mrp) * 100) : 0

  /**
   * The whole card is clickable, but the link itself is the title, and the
   * save button is a sibling rather than a child of it.
   *
   * A button nested inside a link is invalid markup: a keyboard lands on one
   * control that is somehow two, and a screen reader announces a link whose
   * contents include a button. The card is made clickable instead by
   * stretching a pseudo-element from the title across it, which leaves the
   * save button free to sit above that layer and be its own control.
   */
  return (
    <article className="card-lift group relative h-full">
      <div className="relative overflow-hidden rounded-[1.6rem] bg-cream-2 transition-shadow duration-700 group-hover:shadow-[0_36px_70px_-42px_rgba(67,6,47,.75)]">
        {/* the aura blooms behind the piece as the pointer arrives */}
        <span className="aura pointer-events-none absolute inset-0 z-0" />

        <div className="relative z-10 aspect-square w-full overflow-hidden">
          <Photo src={product.image} alt={product.name} priority={priority}
            sizes="(min-width: 1280px) 20rem, (min-width: 1024px) 25vw, (min-width: 640px) 45vw, 90vw"
            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]" />
        </div>

        <FiligreeCorner className="pointer-events-none absolute left-2.5 top-2.5 z-20 h-6 w-6 -translate-x-1 -translate-y-1 opacity-0 transition-all duration-700 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-80" />
        <FiligreeCorner className="pointer-events-none absolute bottom-2.5 right-2.5 z-20 h-6 w-6 translate-x-1 translate-y-1 rotate-180 opacity-0 transition-all duration-700 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-80" />

        {product.tag && (
          <span className="pointer-events-none absolute left-4 top-4 z-20 rounded-full bg-shell/90 px-3 py-1 text-[0.62rem] uppercase tracking-[0.18em] text-plum-700 backdrop-blur">
            {product.tag}
          </span>
        )}
        {off > 0 && (
          <span className="pointer-events-none absolute right-4 top-4 z-20 rounded-full bg-plum-800/90 px-2.5 py-1 text-[0.62rem] tracking-wider text-cream">
            {off}% off
          </span>
        )}

        <button type="button" onClick={() => toggleWish(product.id)}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from your saved pieces` : `Save ${product.name}`}
          className="absolute bottom-4 right-4 z-30 grid h-9 w-9 translate-y-2 place-items-center rounded-full bg-shell/85 text-plum-700 opacity-0 backdrop-blur transition-all duration-500 hover:bg-shell focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100">
          <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill={wished ? 'currentColor' : 'none'}
            stroke="currentColor" strokeWidth="1.5">
            <path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z" />
          </svg>
        </button>
      </div>

      <div className="px-1 pt-4">
        <h3 className="font-display text-[1.07rem] leading-snug text-plum-800 transition-colors duration-500 group-hover:text-plum-600">
          <Link href={`/product/${product.id}`}
            className="before:absolute before:inset-0 before:z-20 before:content-['']">
            {product.name}
          </Link>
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
    </article>
  )
}
