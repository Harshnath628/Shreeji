'use client'

import Link from 'next/link'
import { useActionState, useState } from 'react'
import { OCCASIONS } from '@/data/catalog'
import { deleteProductAction, saveProductAction } from '@/app/admin/actions'

const field =
  'mt-2 w-full rounded-2xl border border-line bg-cream px-4 py-2.5 text-[0.92rem] outline-none focus:border-gold-500'
const cell =
  'w-full rounded-xl border border-line bg-cream px-2.5 py-1.5 text-[0.85rem] outline-none focus:border-gold-500'

function Label({ children, hint }) {
  return (
    <span className="eyebrow text-gold-700">
      {children}
      {hint && <span className="ml-2 normal-case tracking-normal text-muted">{hint}</span>}
    </span>
  )
}

const slugify = s =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const blankVariant = () => ({
  sizeSlug: null, colourSlug: null, sku: '', price: '', compareAt: '', stock: 0, weightGrams: '',
})

export default function ProductForm({ product, categories, colours, sizes }) {
  const isNew = !product
  const [state, action, pending] = useActionState(saveProductAction, {})

  const [handle, setHandle] = useState(product?.handle ?? '')
  const [handleTouched, setHandleTouched] = useState(Boolean(product))
  const [title, setTitle] = useState(product?.title ?? '')
  const [occasions, setOccasions] = useState(product?.occasions ?? [])
  const [images, setImages] = useState(product?.images ?? [])
  const [variants, setVariants] = useState(product?.variants ?? [blankVariant()])

  // Build every size × colour combination, then let the client delete the
  // ones they do not actually make. Better than generating them silently.
  const [genSizes, setGenSizes] = useState([])
  const [genColours, setGenColours] = useState([])

  function generate() {
    const ss = genSizes.length ? genSizes : [null]
    const cc = genColours.length ? genColours : [null]
    const base = variants.find(v => v.price !== '') ?? blankVariant()
    const made = []
    for (const s of ss) {
      for (const c of cc) {
        const existing = variants.find(v => v.sizeSlug === s && v.colourSlug === c)
        made.push(existing ?? {
          ...blankVariant(), sizeSlug: s, colourSlug: c,
          price: base.price, compareAt: base.compareAt,
        })
      }
    }
    setVariants(made)
  }

  const setVariant = (i, patch) =>
    setVariants(list => list.map((v, n) => (n === i ? { ...v, ...patch } : v)))

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="font-display text-[2rem] text-plum-800">
          {isNew ? 'Add an item' : 'Edit item'}
        </h1>
        <Link href="/admin/products" className="ml-auto text-[0.88rem] text-muted hover:text-plum-700">
          Back to items
        </Link>
      </div>

      <form action={action} className="mt-8 space-y-6">
        <input
          type="hidden" name="payload"
          value={JSON.stringify({
            id: product?.id ?? null,
            handle, title,
            occasions, images, variants,
          })}
        />

        {/* Everything is serialised into one JSON field on submit. */}
        <FormBody
          {...{ product, categories, colours, sizes, handle, setHandle, handleTouched,
                setHandleTouched, title, setTitle, occasions, setOccasions,
                images, setImages, variants, setVariants, setVariant,
                genSizes, setGenSizes, genColours, setGenColours, generate, slugify }}
        />

        {state?.error && (
          <p role="alert" className="rounded-2xl bg-plum-900/5 px-5 py-3 text-[0.9rem] text-plum-800">
            {state.error}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <button type="submit" disabled={pending}
            className="btn-gold rounded-full px-8 py-3 text-[0.78rem] uppercase tracking-[0.18em] text-white disabled:opacity-60">
            {pending ? 'Saving…' : 'Save'}
          </button>
          <Link href="/admin/products" className="text-[0.88rem] text-muted hover:text-plum-700">
            Cancel
          </Link>
          {!isNew && (
            <button
              formAction={deleteProductAction.bind(null, product.id)}
              formNoValidate
              onClick={e => {
                if (!confirm(`Delete “${product.title}”? This cannot be undone.`)) e.preventDefault()
              }}
              className="ml-auto text-[0.85rem] text-plum-600 underline hover:text-plum-800">
              Delete this item
            </button>
          )}
        </div>
      </form>
    </>
  )
}

function FormBody(p) {
  const { product, categories, colours, sizes } = p

  return (
    <>
      <section className="rounded-[1.4rem] border border-line bg-shell p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <Label>Name</Label>
            <input
              value={p.title} required
              onChange={e => {
                p.setTitle(e.target.value)
                if (!p.handleTouched) p.setHandle(p.slugify(e.target.value))
              }}
              placeholder="Rani pink velvet poshak with pearl belt"
              className={field}
            />
          </label>

          <label className="block sm:col-span-2">
            <Label hint="the part after /product/ in the web address">Web address</Label>
            <input
              value={p.handle} required
              onChange={e => { p.setHandleTouched(true); p.setHandle(p.slugify(e.target.value)) }}
              className={field}
            />
          </label>

          <label className="block sm:col-span-2">
            <Label hint="one or two sentences, shown under the name">Short description</Label>
            <textarea name="blurb" rows={2} defaultValue={product?.blurb ?? ''} className={field} />
          </label>

          <label className="block sm:col-span-2">
            <Label hint="the longer text under “The making”">Detail</Label>
            <textarea name="detail" rows={3} defaultValue={product?.detail ?? ''} className={field} />
          </label>

          {/*
            * Fabric and work are their own fields because they are the two
            * things a buyer searches for by name -- "velvet poshak", "kundan
            * mukut" -- and the page prints them as their own lines. Written
            * into a paragraph instead, they are invisible to both.
            */}
          <label className="block">
            <Label hint="e.g. soft cotton-backed velvet">Fabric / material</Label>
            <input name="fabric" defaultValue={product?.fabric ?? ''} className={field} />
          </label>

          <label className="block">
            <Label hint="e.g. hand-set kundan, pearl bel, silver zari">Work</Label>
            <input name="work" defaultValue={product?.work ?? ''} className={field} />
          </label>

          <label className="block">
            <Label>Care</Label>
            <input name="care" defaultValue={product?.care ?? ''} className={field} />
          </label>

          <label className="block">
            <Label hint="comma separated">What is included</Label>
            <input name="includes" defaultValue={(product?.includes ?? []).join(', ')} className={field} />
          </label>

          <label className="block">
            <Label>Category</Label>
            <select name="categorySlug" defaultValue={product?.categorySlug ?? ''} className={field}>
              <option value="">No category</option>
              {categories.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </label>

          <label className="block">
            <Label hint="small label on the photo">Tag</Label>
            <input name="tags" defaultValue={(product?.tags ?? []).join(', ')} className={field} />
          </label>

          <label className="block">
            <Label>Status</Label>
            <select name="status" defaultValue={product?.status ?? 'DRAFT'} className={field}>
              <option value="DRAFT">Draft — not visible</option>
              <option value="ACTIVE">On sale</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </label>

          <label className="mt-8 flex items-center gap-3">
            <input type="checkbox" name="featured" defaultChecked={product?.featured ?? false}
              className="h-4 w-4 accent-[#8f2a6c]" />
            <span className="text-[0.92rem] text-ink/80">Show on the home page</span>
          </label>
        </div>

        <div className="mt-6">
          <Label>Occasions</Label>
          <div className="mt-3 flex flex-wrap gap-2">
            {OCCASIONS.map(o => {
              const on = p.occasions.includes(o.slug)
              return (
                <button key={o.slug} type="button" title={o.note}
                  onClick={() => p.setOccasions(list =>
                    on ? list.filter(x => x !== o.slug) : [...list, o.slug])}
                  className={`rounded-full border px-4 py-1.5 text-[0.82rem] transition ${
                    on ? 'border-gold-500 bg-plum-800 text-cream' : 'border-line text-plum-800 hover:border-gold-500/60'}`}>
                  {o.name}
                </button>
              )
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------ photos */}
      <section className="rounded-[1.4rem] border border-line bg-shell p-6">
        <div className="flex items-center gap-3">
          <h2 className="font-display text-[1.25rem] text-plum-800">Photos</h2>
          <button type="button" onClick={() => p.setImages(l => [...l, { url: '', alt: '', colourSlug: null }])}
            className="ml-auto rounded-full border border-line px-4 py-1.5 text-[0.8rem] text-plum-800 hover:border-gold-500/60">
            Add a photo
          </button>
        </div>
        <p className="mt-2 text-[0.84rem] text-muted">
          The first photo is the main one. Set a colour on a photo and it will be shown
          when a customer picks that colour.
        </p>

        <div className="mt-5 space-y-3">
          {p.images.length === 0 && <p className="text-[0.88rem] text-muted">No photos yet.</p>}
          {p.images.map((img, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3">
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream-2">
                {img.url && <img src={img.url} alt="" className="h-full w-full object-cover" />}
              </div>
              <input
                value={img.url} placeholder="/images/products/example.webp"
                onChange={e => p.setImages(l => l.map((x, n) => n === i ? { ...x, url: e.target.value } : x))}
                className={`${cell} min-w-[14rem] flex-1`}
              />
              <select
                value={img.colourSlug ?? ''}
                onChange={e => p.setImages(l => l.map((x, n) => n === i ? { ...x, colourSlug: e.target.value || null } : x))}
                className={`${cell} w-40`}>
                <option value="">Any colour</option>
                {colours.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
              </select>
              <button type="button" onClick={() => p.setImages(l => l.filter((_, n) => n !== i))}
                className="text-[0.8rem] text-muted underline hover:text-plum-700">remove</button>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- variants */}
      <section className="rounded-[1.4rem] border border-line bg-shell p-6">
        <h2 className="font-display text-[1.25rem] text-plum-800">Sizes, colours and stock</h2>
        <p className="mt-2 text-[0.84rem] text-muted">
          One row for each thing a customer can actually buy. Only add the combinations you really make.
        </p>

        <div className="mt-5 rounded-2xl border border-line/70 bg-cream p-4">
          <p className="text-[0.84rem] text-ink/80">
            Shortcut — tick what this piece comes in, then build the rows and delete any you do not make.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizes.map(s => {
              const on = p.genSizes.includes(s.slug)
              return (
                <button key={s.slug} type="button"
                  onClick={() => p.setGenSizes(l => on ? l.filter(x => x !== s.slug) : [...l, s.slug])}
                  className={`rounded-full border px-3 py-1 text-[0.78rem] ${
                    on ? 'border-gold-500 bg-plum-800 text-cream' : 'border-line text-plum-800'}`}>
                  {s.label}
                </button>
              )
            })}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {colours.map(c => {
              const on = p.genColours.includes(c.slug)
              return (
                <button key={c.slug} type="button" title={c.label}
                  onClick={() => p.setGenColours(l => on ? l.filter(x => x !== c.slug) : [...l, c.slug])}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-[0.78rem] ${
                    on ? 'border-gold-500 bg-plum-800 text-cream' : 'border-line text-plum-800'}`}>
                  <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: c.swatch }} />
                  {c.label}
                </button>
              )
            })}
          </div>
          <button type="button" onClick={p.generate}
            className="mt-3 rounded-full border border-gold-500/60 px-5 py-1.5 text-[0.8rem] text-plum-800 hover:bg-shell">
            Build the rows
          </button>
        </div>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[46rem] border-separate border-spacing-y-2">
            <thead>
              <tr className="text-left text-[0.72rem] uppercase tracking-[0.12em] text-gold-700">
                <th className="font-medium">Size</th>
                <th className="font-medium">Colour</th>
                <th className="font-medium">Code</th>
                <th className="font-medium">Price ₹</th>
                <th className="font-medium">Cut price ₹</th>
                <th className="font-medium">Stock</th>
                <th className="font-medium">Grams</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {p.variants.map((v, i) => (
                <tr key={i}>
                  <td className="pr-2">
                    <select value={v.sizeSlug ?? ''} onChange={e => p.setVariant(i, { sizeSlug: e.target.value || null })} className={cell}>
                      <option value="">One size</option>
                      {sizes.map(s => <option key={s.slug} value={s.slug}>{s.label}</option>)}
                    </select>
                  </td>
                  <td className="pr-2">
                    <select value={v.colourSlug ?? ''} onChange={e => p.setVariant(i, { colourSlug: e.target.value || null })} className={cell}>
                      <option value="">One colour</option>
                      {colours.map(c => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                    </select>
                  </td>
                  <td className="pr-2"><input value={v.sku} onChange={e => p.setVariant(i, { sku: e.target.value })} className={cell} /></td>
                  <td className="pr-2"><input type="number" min="0" step="1" required value={v.price} onChange={e => p.setVariant(i, { price: e.target.value })} className={cell} /></td>
                  <td className="pr-2"><input type="number" min="0" step="1" value={v.compareAt} onChange={e => p.setVariant(i, { compareAt: e.target.value })} className={cell} /></td>
                  <td className="pr-2"><input type="number" min="0" step="1" value={v.stock} onChange={e => p.setVariant(i, { stock: e.target.value })} className={cell} /></td>
                  <td className="pr-2"><input type="number" min="0" step="1" value={v.weightGrams} onChange={e => p.setVariant(i, { weightGrams: e.target.value })} className={cell} /></td>
                  <td>
                    <button type="button" onClick={() => p.setVariants(l => l.filter((_, n) => n !== i))}
                      className="text-[0.78rem] text-muted underline hover:text-plum-700">remove</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button type="button" onClick={() => p.setVariants(l => [...l, blankVariant()])}
          className="mt-2 rounded-full border border-line px-4 py-1.5 text-[0.8rem] text-plum-800 hover:border-gold-500/60">
          Add a row
        </button>
      </section>
    </>
  )
}
