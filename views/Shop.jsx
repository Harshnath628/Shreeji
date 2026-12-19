'use client'

import Link from 'next/link'
import { useQueryParams } from '@/lib/useQueryParams'
import { useMemo, useState } from 'react'
import ProductCard from '@/components/ProductCard'
import { Button } from '@/components/ui'
import { CATEGORIES, COLOURS, OCCASIONS, SIZES } from '@/data/catalog'
import { useStore } from '@/store/StoreContext'
import { Bokeh } from '@/components/Motifs'
import Reveal from '@/components/Reveal'

export default function Shop() {
  const { products } = useStore()
  const [params, setParams] = useQueryParams()
  const [open, setOpen] = useState(false)

  const category = params.get('category') || ''
  const size = params.get('size') || ''
  const colour = params.get('colour') || ''
  const occasion = params.get('occasion') || ''
  const sort = params.get('sort') || 'featured'
  const inStock = params.get('stock') === 'in'
  const maxPrice = Number(params.get('max') || 3000)

  const set = (key, value) => {
    const next = new URLSearchParams(params)
    if (!value || next.get(key) === String(value)) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    let list = products.filter(p =>
      (!category || p.category === category) &&
      (!size || p.sizes.includes(size)) &&
      (!colour || p.colours.includes(colour)) &&
      (!occasion || p.occasion.includes(occasion)) &&
      (!inStock || p.stock > 0) &&
      p.price <= maxPrice
    )
    if (sort === 'low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'high') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'new') list = [...list].sort((a, b) => (b.tag === 'New') - (a.tag === 'New'))
    if (sort === 'rating') {
      list = [...list].sort((a, b) =>
        (b.rating?.average ?? 0) - (a.rating?.average ?? 0)
        || (b.rating?.count ?? 0) - (a.rating?.count ?? 0))
    }

    /*
     * Whatever the order, nothing out of stock stands in front of something
     * that can be bought. A grid that opens on four sold-out pieces reads as
     * a shop with nothing in it.
     */
    return [...list].sort((a, b) => (a.stock > 0 ? 0 : 1) - (b.stock > 0 ? 0 : 1))
  }, [products, category, size, colour, occasion, sort, maxPrice, inStock])

  /**
   * Only the colours something is actually made in. The vocabulary carries
   * every colour the shop has ever used, so drawing all of them hands the
   * customer swatches that lead to an empty page.
   */
  const palette = useMemo(() => {
    const stocked = new Set(products.flatMap(p => p.colours ?? []))
    return Object.entries(COLOURS).filter(([k]) => stocked.has(k))
  }, [products])

  const activeCount = ['category', 'size', 'colour', 'occasion', 'stock'].filter(k => params.get(k)).length

  return (
    <>
      {/* One of the dark bands. The shop used to open on pale lilac above a
          pale grid, so the heading and the goods ran together. */}
      <header className="field-deep grain relative overflow-hidden border-b border-gold-500/30">
        <Bokeh count={6} tone="bg-gold-400/40" />
        <div className="relative mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
          <p className="eyebrow text-gold-400">Shop</p>
          <h1 className="mt-3 font-display text-[2.4rem] text-cream sm:text-[3rem]">
            {category ? CATEGORIES.find(c => c.slug === category)?.name : 'Explore our collection'}
          </h1>
          <p className="mt-3 max-w-xl text-[0.98rem] leading-relaxed text-cream/70">
            {category
              ? CATEGORIES.find(c => c.slug === category)?.blurb
              : 'Beautiful traditional adornments for Laddu Gopal Ji, from sparkling mukuts to elegant accessories.'}
          </p>

          {/* The categories again, where someone who has landed on one can
              step sideways without going back to the menu. */}
          <div className="no-scrollbar mt-8 flex gap-2.5 overflow-x-auto pb-1">
            <CategoryChip href="/shop" active={!category}>Everything</CategoryChip>
            {CATEGORIES.map(c => (
              <CategoryChip key={c.slug} href={`/shop?category=${c.slug}`} active={category === c.slug}>
                {c.name}
              </CategoryChip>
            ))}
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[88rem] gap-10 px-5 py-12 lg:grid-cols-[16rem_1fr] lg:px-10">
        <button onClick={() => setOpen(o => !o)}
          className="flex items-center justify-between rounded-full border border-line px-6 py-3 text-[0.85rem] text-plum-800 lg:hidden">
          Filters {activeCount > 0 && <span className="text-gold-600">{activeCount} active</span>}
        </button>

        <aside className={`${open ? 'block' : 'hidden'} lg:block`}>
          <div className="space-y-9 lg:sticky lg:top-28">
            <Filter title="Availability">
              <Check active={inStock} onClick={() => set('stock', inStock ? '' : 'in')}>
                In stock only
              </Check>
            </Filter>

            <Filter title="Category">
              {CATEGORIES.map(c => (
                <Check key={c.slug} active={category === c.slug} onClick={() => set('category', c.slug)}>{c.name}</Check>
              ))}
            </Filter>

            <Filter title="Laddu Gopal size">
              <div className="flex flex-wrap gap-2">
                {SIZES.map(s => (
                  <button key={s.id} onClick={() => set('size', s.id)}
                    className={`h-9 w-9 rounded-full border text-[0.8rem] transition ${
                      size === s.id ? 'border-gold-500 bg-plum-800 text-cream' : 'border-line text-plum-800 hover:border-gold-500/60'}`}>
                    {s.id}
                  </button>
                ))}
              </div>
            </Filter>

            <Filter title="Colour">
              <div className="flex flex-wrap gap-2.5">
                {palette.map(([k, c]) => (
                  <button key={k} onClick={() => set('colour', k)} title={c.label} aria-label={c.label}
                    className={`h-7 w-7 rounded-full border border-black/10 transition ${
                      colour === k ? 'ring-1 ring-gold-500 ring-offset-2 ring-offset-shell' : 'hover:scale-110'}`}
                    style={{ background: c.hex }} />
                ))}
              </div>
            </Filter>

            <Filter title="Occasion">
              {OCCASIONS.map(o => (
                <Check key={o.slug} active={occasion === o.slug} onClick={() => set('occasion', o.slug)}>{o.name}</Check>
              ))}
            </Filter>

            <Filter title={`Up to \u20B9${maxPrice.toLocaleString('en-IN')}`}>
              <input type="range" min="140" max="3000" step="10" value={maxPrice}
                onChange={e => set('max', e.target.value)}
                className="w-full accent-[#8f2a6c]" />
            </Filter>

            {activeCount > 0 && (
              <button onClick={() => setParams({}, { replace: true })}
                className="text-[0.78rem] uppercase tracking-[0.14em] text-plum-700 underline underline-offset-4">
                Clear all filters
              </button>
            )}
          </div>
        </aside>

        <section>
          <div className="mb-7 flex items-center justify-between border-b border-line pb-4">
            <p className="text-[0.86rem] text-muted">{results.length} {results.length === 1 ? 'piece' : 'pieces'}</p>
            <label className="flex items-center gap-2 text-[0.86rem] text-muted">
              Sort
              <select value={sort} onChange={e => set('sort', e.target.value)}
                className="rounded-full border border-line bg-shell px-4 py-2 text-plum-800 outline-none">
                <option value="featured">Featured</option>
                <option value="new">New arrivals</option>
                <option value="low">Price: low to high</option>
                <option value="high">Price: high to low</option>
                <option value="rating">Best rated</option>
              </select>
            </label>
          </div>

          {results.length === 0 ? (
            <div className="rounded-[1.5rem] border border-line bg-cream px-8 py-20 text-center">
              <p className="font-accent text-2xl italic text-plum-700">Nothing matches that combination yet.</p>
              <p className="mt-2 text-sm text-muted">Try fewer filters, or tell us what you are looking for.</p>
              <Button href="/contact" variant="outline" className="mt-7">Ask us on WhatsApp</Button>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
              {results.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 90}>
                  <ProductCard product={p} priority={i < 2} />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  )
}

function Filter({ title, children }) {
  return (
    <div>
      <h3 className="eyebrow mb-4 text-gold-700">{title}</h3>
      <div className="space-y-2">{children}</div>
    </div>
  )
}

function Check({ active, onClick, children }) {
  return (
    <button onClick={onClick}
      className={`flex w-full items-center gap-3 text-left text-[0.9rem] transition ${
        active ? 'text-plum-800' : 'text-ink/70 hover:text-plum-700'}`}>
      <span className={`grid h-4 w-4 shrink-0 place-items-center rounded-[0.25rem] border transition ${
        active ? 'border-gold-500 bg-gold-500' : 'border-line'}`}>
        {active && (
          <svg viewBox="0 0 24 24" className="h-3 w-3 text-white" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="m5 13 4 4L19 7" />
          </svg>
        )}
      </span>
      {children}
    </button>
  )
}

function CategoryChip({ href, active, children }) {
  return (
    <Link href={href}
      className={`shrink-0 whitespace-nowrap rounded-full border px-5 py-2 text-[0.85rem] font-semibold transition ${
        active
          ? 'border-gold-400 bg-gold-400/15 text-gold-100'
          : 'border-gold-200/35 text-white hover:border-gold-400/70 hover:bg-cream/10'}`}>
      {children}
    </Link>
  )
}
