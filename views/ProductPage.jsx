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
              : `In stock, dispatched within ${rules.dispatchDays} working ${rules.dispatchDays === 1 ? 'day' : 'days'}`}
          </p>

          {/*
            * The facts used to be in four accordions here, each one shut.
            * Collapsed text is read by a crawler but it carries no heading of
            * its own, and a buyer deciding between two poshak had to open
            * four drawers to compare them. They are now a section below, in
            * the open, under headings -- see <Details />.
            */}
          <p className="mt-6 text-[0.86rem]">
            <a href="#details" className="text-plum-700 underline underline-offset-4 transition hover:text-plum-800">
              Materials, work, colours and sizes in full
            </a>
          </p>
        </div>
      </div>

      <Details product={product} cat={cat} rules={rules} />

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

/**
 * Everything there is to say about the piece, written out.
 *
 * This section is the page's substance: a heading per question a buyer asks,
 * and the answer in bullets rather than in a paragraph, because "velvet",
 * "kundan", "rani pink" and "size 3" are the words people type into a search
 * box, and a sentence hides them. It is also the only copy of each fact on
 * the page -- nothing here is repeated in the buy box above, so the page says
 * each thing once, under a heading that names it.
 */
function Details({ product, cat, rules }) {
  const colours = (product.colours ?? []).map(c => COLOURS[c]).filter(Boolean)
  const sizes = (product.sizes ?? []).map(s => SIZES.find(x => x.id === s)).filter(Boolean)
  const care = (product.care ?? '')
    .split(/(?<=\.)\s+/)
    .map(s => s.trim())
    .filter(Boolean)

  const glance = [
    cat && ['Category', cat.name],
    colours.length > 0 && ['Colours', `${colours.length} ${colours.length === 1 ? 'shade' : 'shades'}`],
    sizes.length > 0 && ['Sizes', sizes.length === 1
      ? sizes[0].label
      : `${sizes[0].label} to ${sizes[sizes.length - 1].label}`],
    ['Dispatch', `Within ${rules.dispatchDays} working ${rules.dispatchDays === 1 ? 'day' : 'days'}`],
    ['Made in', 'India'],
  ].filter(Boolean)

  return (
    <section id="details" aria-labelledby="details-heading"
      className="scroll-mt-24 border-t border-line bg-cream-2">
      <div className="mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
        <h2 id="details-heading" className="font-display text-[1.9rem] leading-tight text-plum-800 sm:text-[2.2rem]">
          {product.name} &mdash; full details
        </h2>
        {product.detail && (
          <p className="mt-5 max-w-3xl text-[1rem] leading-relaxed text-ink/80">{product.detail}</p>
        )}

        <div className="mt-12 grid gap-x-12 gap-y-11 lg:grid-cols-3">
          <div>
            <H3>At a glance</H3>
            <ul className="mt-4 divide-y divide-line/70 border-y border-line/70">
              {glance.map(([k, v]) => (
                <li key={k} className="flex gap-4 py-2.5 text-[0.9rem]">
                  <span className="w-24 shrink-0 text-muted">{k}</span>
                  <span className="text-ink/85">{v}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <H3>Materials and hand work</H3>
            <Bullets>
              {product.fabric && <li><Term>Material</Term> {product.fabric}</li>}
              {product.work && <li><Term>Hand work</Term> {product.work}</li>}
              {product.includes?.length > 0 && (
                <li>
                  <Term>What is in the box</Term>
                  <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[0.88rem] text-muted">
                    {product.includes.map(i => <li key={i}>{i}</li>)}
                  </ul>
                </li>
              )}
            </Bullets>
          </div>

          <div>
            <H3>Colours this piece is made in</H3>
            <Bullets>
              {colours.length > 0
                ? colours.map(c => (
                    <li key={c.label} className="flex items-center gap-2.5">
                      <span className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                        style={{ background: c.hex }} aria-hidden="true" />
                      {c.label}
                    </li>
                  ))
                : <li>Made in one colour, as photographed.</li>}
            </Bullets>
            {colours.length > 1 && (
              <p className="mt-3 text-[0.84rem] leading-relaxed text-muted">
                Every colour is cut to the same pattern and the same measurements.
                Choose above; the photographs show {colours[0].label.toLowerCase()}.
              </p>
            )}
          </div>

          <div>
            <H3>Laddu Gopal sizes it is cut for</H3>
            <Bullets>
              {sizes.map(s => (
                <li key={s.id}><Term>{s.label}</Term> fits a Laddu Gopal of about {s.inches}</li>
              ))}
            </Bullets>
            <p className="mt-3 text-[0.84rem] leading-relaxed text-muted">
              Measure Him sitting, from the base to the top of the head, and round up.{' '}
              <Link href="/size-guide" className="text-plum-700 underline underline-offset-4">
                Full Laddu Gopal size chart
              </Link>
            </p>
          </div>

          <div>
            <H3>How to care for it</H3>
            <Bullets>
              {care.length > 0
                ? care.map(line => <li key={line}>{line}</li>)
                : <li>Handle gently, store flat, and keep stone work away from oil and water.</li>}
            </Bullets>
          </div>

          <div>
            <H3>Shipping and exchange</H3>
            <Bullets>
              <li><Term>Dispatch</Term> within {rules.dispatchDays} working {rules.dispatchDays === 1 ? 'day' : 'days'} of your order</li>
              <li>
                <Term>Delivery</Term>{' '}
                {rules.freeAbovePaise > 0
                  ? <>free across India on orders above &#8377;{(rules.freeAbovePaise / 100).toLocaleString('en-IN')}</>
                  : <>free on every order, anywhere in India</>}
              </li>
              <li>
                <Term>Exchange</Term> within 7 days if what arrives is not what you ordered, unused and in its
                original packing &mdash;{' '}
                <Link href="/exchange" className="text-plum-700 underline underline-offset-4">exchange policy</Link>
              </li>
              <li><Term>Payment</Term> UPI, cards, net banking, wallets or cash on delivery</li>
            </Bullets>
          </div>
        </div>
      </div>
    </section>
  )
}

function H3({ children }) {
  return <h3 className="font-display text-[1.15rem] text-plum-800">{children}</h3>
}

function Bullets({ children }) {
  return <ul className="mt-4 space-y-2.5 text-[0.92rem] leading-relaxed text-ink/80">{children}</ul>
}

function Term({ children }) {
  return <strong className="font-medium text-plum-800">{children}:</strong>
}
