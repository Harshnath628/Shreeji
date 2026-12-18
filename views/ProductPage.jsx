'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui'
import { Bokeh, Halo, LotusRule, Petals } from '@/components/Motifs'
import Reveal from '@/components/Reveal'
import ProductCard from '@/components/ProductCard'
import { CATEGORIES, COLOURS, SIZES } from '@/data/catalog'
import { rupees, useStore } from '@/store/StoreContext'
import Photo from '@/components/Photo'
import Stars from '@/components/reviews/Stars'

/**
 * `product` comes from the server, which has already read it from the
 * database to build the page's title and its structured data.
 *
 * It used to be looked up in the browser instead, out of the catalogue the
 * store holds. That made a page whose own content depended on a list fetched
 * for something else: a product the catalogue had not caught up with -- one
 * just published, or one cached a moment before an edit -- rendered "This
 * piece has moved" over a page the server had built perfectly well. The
 * catalogue is still used for what it is actually for, the related pieces
 * along the bottom.
 */
export default function ProductPage({ product, reviews = null }) {
  const { products, addToCart, wishlist, toggleWish, rules } = useStore()

  const [colour, setColour] = useState(product?.colours[0])
  const [size, setSize] = useState(product?.sizes[2] ?? product?.sizes[0])
  const [qty, setQty] = useState(1)
  const [shot, setShot] = useState(0)
  const [openPanel, setOpenPanel] = useState('detail')

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-5 py-32 text-center">
        <h1 className="font-display text-3xl text-plum-800">This piece has moved</h1>
        <Button href="/shop" className="mt-8">Back to the collection</Button>
      </div>
    )
  }

  function pickColour(c) {
    setColour(c)
    const shot = product.byColour?.[c]
    if (shot) {
      const i = product.gallery.indexOf(shot)
      if (i > -1) setShot(i)
    }
  }

  const wished = wishlist.includes(product.id)
  const related = products.filter(p => p.id !== product.id).slice(0, 4)
  const cat = CATEGORIES.find(c => c.slug === product.category)

  return (
    <>
      <nav className="mx-auto max-w-[88rem] px-5 pt-7 text-[0.8rem] text-muted lg:px-10">
        <Link href="/" className="hover:text-plum-700">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/shop?category=${product.category}`} className="hover:text-plum-700">{cat?.name}</Link>
        <span className="mx-2">/</span>
        <span className="text-plum-700">{product.name}</span>
      </nav>

      <div className="mx-auto grid max-w-[88rem] gap-12 px-5 py-10 lg:grid-cols-2 lg:gap-16 lg:px-10">
        {/* gallery */}
        <div>
          <div className="relative">
            <Halo className="pointer-events-none absolute left-1/2 top-1/2 h-[128%] w-[128%] -translate-x-1/2 -translate-y-1/2 opacity-[0.22]" />
            <div className="relative overflow-hidden rounded-[2rem] bg-cream-2 shadow-[0_50px_90px_-55px_rgba(67,6,47,.65)]">
              <div className="relative aspect-square w-full">
                <Photo src={product.gallery[shot]} alt={product.name} priority
                  sizes="(min-width: 1024px) 44rem, 95vw"
                  className="object-cover transition-opacity duration-500" key={product.gallery[shot]} />
              </div>
            </div>
          </div>
          {product.gallery.length > 1 && (
            <div className="mt-4 flex gap-3">
              {product.gallery.map((g, i) => (
                <button key={g} onClick={() => setShot(i)}
                  className={`h-20 w-20 overflow-hidden rounded-xl border transition ${
                    i === shot ? 'border-gold-500' : 'border-line hover:border-gold-500/50'}`}>
                  <span className="relative block h-full w-full">
                    <Photo src={g} alt="" sizes="80px" className="object-cover" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* buy box */}
        <div className="lg:pt-4">
          {product.tag && <p className="eyebrow text-gold-700">{product.tag}</p>}
          <h1 className="mt-3 font-display text-[2.1rem] leading-tight text-plum-800 sm:text-[2.5rem]">
            {product.name}
          </h1>

          {/* The rating, where someone deciding will actually look for it.
              Absent entirely until real reviews have been published. */}
          {product.rating?.count > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2.5 text-[0.86rem] text-muted transition hover:text-plum-700">
              <Stars value={product.rating.average} />
              <span>{product.rating.average} · {product.rating.count} {product.rating.count === 1 ? 'review' : 'reviews'}</span>
            </a>
          )}

          <p className="mt-4 text-[1rem] leading-relaxed text-ink/80">{product.blurb}</p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-[1.8rem] text-plum-800">{rupees(product.price)}</span>
            {product.mrp && <span className="text-[1rem] text-muted line-through">{rupees(product.mrp)}</span>}
            <span className="text-[0.78rem] text-muted">incl. of all taxes</span>
          </div>

          <LotusRule className="my-7 w-40 opacity-70" />

          <Field label="Colour" value={COLOURS[colour].label}>
            <div className="flex flex-wrap gap-3">
              {product.colours.map(c => (
                <button key={c} onClick={() => pickColour(c)} title={COLOURS[c].label} aria-label={COLOURS[c].label}
                  className={`h-8 w-8 rounded-full border border-black/10 transition ${
                    colour === c ? 'ring-1 ring-gold-500 ring-offset-2 ring-offset-shell' : 'hover:scale-110'}`}
                  style={{ background: COLOURS[c].hex }} />
              ))}
            </div>
          </Field>

          <Field label="Laddu Gopal size"
            aside={<Link href="/size-guide" className="text-[0.76rem] text-plum-700 underline underline-offset-4">Size guide</Link>}>
            <div className="flex flex-wrap gap-2.5">
              {product.sizes.map(s => {
                const meta = SIZES.find(x => x.id === s)
                return (
                  <button key={s} onClick={() => setSize(s)}
                    className={`rounded-full border px-4 py-2 text-[0.82rem] transition ${
                      size === s ? 'border-gold-500 bg-plum-800 text-cream' : 'border-line text-plum-800 hover:border-gold-500/60'}`}>
                    {meta.label} <span className="opacity-70">{meta.inches}</span>
                  </button>
                )
              })}
            </div>
          </Field>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-full border border-line">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-4 py-3 text-plum-700">&minus;</button>
              <span className="w-8 text-center">{qty}</span>
              <button onClick={() => setQty(q => Math.min(20, q + 1))} className="px-4 py-3 text-plum-700">+</button>
            </div>
            <Button onClick={() => addToCart(product, { size, colour, qty })} className="flex-1 min-w-[14rem]">
              Add to basket
            </Button>
            <button onClick={() => toggleWish(product.id)} aria-label="Save"
              className="grid h-12 w-12 place-items-center rounded-full border border-line text-plum-700 transition hover:border-gold-500/60">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill={wished ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5">
                <path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z" />
              </svg>
            </button>
          </div>

          <p className="mt-4 text-[0.84rem] text-muted">
            {product.stock <= 3
              ? <span className="text-plum-700">Only {product.stock} left — made in small batches</span>
              : 'In stock, dispatched within 2 working days'}
          </p>

          <div className="mt-9 divide-y divide-line border-y border-line">
            <Panel id="detail" open={openPanel} setOpen={setOpenPanel} title="The making">
              {product.detail}
            </Panel>
            <Panel id="includes" open={openPanel} setOpen={setOpenPanel} title="What is included">
              <ul className="space-y-1.5">
                {product.includes.map(i => <li key={i}>· {i}</li>)}
              </ul>
            </Panel>
            <Panel id="care" open={openPanel} setOpen={setOpenPanel} title="Care">
              {product.care}
            </Panel>
            <Panel id="ship" open={openPanel} setOpen={setOpenPanel} title="Shipping & returns">
              Dispatched within {rules.dispatchDays} working {rules.dispatchDays === 1 ? 'day' : 'days'}.{' '}
              {rules.freeAbovePaise > 0
                ? <>Free shipping across India above ₹{(rules.freeAbovePaise / 100).toLocaleString('en-IN')}.</>
                : <>Free shipping on every order, anywhere in India.</>}{' '}
              Exchange within 7 days if what arrives is not what you ordered, unused and in its original packing.
            </Panel>
          </div>
        </div>
      </div>

      {/* Rendered on the server and handed down, because the reviews come
          from the database and this view runs in the browser. */}
      {reviews}

      <section className="field-cream relative overflow-hidden border-t border-gold-500/20">
        <Bokeh count={5} tone="bg-lilac-200" />
        <div className="relative mx-auto max-w-[88rem] px-5 py-20 lg:px-10">
          <Reveal>
            <h2 className="font-display text-[1.9rem] text-plum-800">Completes the shringar</h2>
          </Reveal>
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, i) => (
              <Reveal key={p.id} delay={i * 90}><ProductCard product={p} /></Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

function Field({ label, value, aside, children }) {
  return (
    <div className="mt-7">
      <div className="mb-3 flex items-baseline justify-between">
        <p className="text-[0.82rem] uppercase tracking-[0.16em] text-muted">
          {label}{value && <span className="ml-2 normal-case tracking-normal text-plum-800">{value}</span>}
        </p>
        {aside}
      </div>
      {children}
    </div>
  )
}

function Panel({ id, title, open, setOpen, children }) {
  const isOpen = open === id
  return (
    <div>
      <button onClick={() => setOpen(isOpen ? null : id)}
        className="flex w-full items-center justify-between py-4 text-left">
        <span className="font-display text-[1.05rem] text-plum-800">{title}</span>
        <span className={`text-gold-600 transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}>+</span>
      </button>
      <div className={`grid transition-all duration-400 ${isOpen ? 'grid-rows-[1fr] pb-5' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden text-[0.93rem] leading-relaxed text-muted">{children}</div>
      </div>
    </div>
  )
}
