'use client'

import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import { CATEGORIES, COLOURS, OCCASIONS, SIZES } from '@/data/catalog'
import { rupees, useStore } from '@/store/StoreContext'
import { fileToImage } from '@/lib/image'
import { Button } from '@/components/ui'

const TAGS = ['', 'New', 'Bestseller', 'Handmade', 'Gifting', 'Made to order']

const blank = () => ({
  id: 'own-' + Math.random().toString(36).slice(2, 9),
  name: '', category: 'poshak', occasion: [], price: '', mrp: '',
  gallery: [], colours: [], sizes: [], stock: 5, tag: '',
  blurb: '', detail: '', care: 'Dry clean only. Store flat, wrapped in muslin.',
  includes: '',
})

export default function Admin() {
  const { products, custom, starter, hidden, saveProduct, deleteProduct, toggleHidden } = useStore()
  const [draft, setDraft] = useState(blank)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState('')
  const fileRef = useRef(null)

  const set = (k, v) => setDraft(d => ({ ...d, [k]: v }))
  const toggle = (k, v) => setDraft(d => ({
    ...d, [k]: d[k].includes(v) ? d[k].filter(x => x !== v) : [...d[k], v],
  }))

  const live = useMemo(() => products.length, [products])

  async function onFiles(list) {
    setError('')
    setBusy(true)
    try {
      const shots = []
      for (const f of Array.from(list).slice(0, 4 - draft.gallery.length)) {
        shots.push(await fileToImage(f))
      }
      set('gallery', [...draft.gallery, ...shots])
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  function submit(e) {
    e.preventDefault()
    setError('')
    if (!draft.name.trim()) return setError('Give the item a name.')
    if (!draft.gallery.length) return setError('Add at least one photo.')
    if (!Number(draft.price)) return setError('Add a price.')
    if (!draft.sizes.length) return setError('Pick at least one size.')
    if (!draft.colours.length) return setError('Pick at least one colour.')

    saveProduct({
      ...draft,
      price: Number(draft.price),
      mrp: Number(draft.mrp) || null,
      stock: Number(draft.stock) || 0,
      image: draft.gallery[0],
      blurb: draft.blurb || draft.name,
      detail: draft.detail || draft.blurb || '',
      includes: draft.includes
        ? draft.includes.split(',').map(s => s.trim()).filter(Boolean)
        : [draft.name],
      occasion: draft.occasion.length ? draft.occasion : ['everyday'],
    })
    setSaved(draft.name)
    setDraft(blank())
    setEditing(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setTimeout(() => setSaved(''), 6000)
  }

  function edit(p) {
    setDraft({
      ...p,
      price: String(p.price),
      mrp: p.mrp ? String(p.mrp) : '',
      includes: (p.includes || []).join(', '),
    })
    setEditing(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="border-b border-line bg-shell">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-6">
          <div>
            <p className="eyebrow text-gold-700">Shop manager · demonstration</p>
            <h1 className="mt-2 font-display text-[1.9rem] text-plum-800">Add an item to the shop</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full border border-line px-4 py-2 text-[0.8rem] text-muted">
              {live} live {live === 1 ? 'item' : 'items'}
            </span>
            <Button href="/" variant="outline">View the shop</Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-8">
        <p className="rounded-2xl border border-gold-500/30 bg-shell px-6 py-4 text-[0.9rem] leading-relaxed text-muted">
          This is a working demonstration of how adding stock could feel on a phone. Fill the form,
          press save, and the item appears in the shop straight away. Everything is kept on this
          device only — nothing is sent anywhere, and clearing your browser data removes it.
        </p>

        {saved && (
          <p className="mt-5 rounded-2xl border border-green-700/25 bg-green-50 px-6 py-4 text-[0.92rem] text-green-900">
            “{saved}” is live in the shop. <Link href="/shop" className="underline underline-offset-4">Go and see it</Link>.
          </p>
        )}

        {/* ------------------------------------------------------------ form */}
        <form onSubmit={submit} className="mt-7 space-y-7 rounded-[1.5rem] border border-line bg-shell p-6 sm:p-8">
          <Row label="Photos" hint="First photo becomes the main one. Up to four.">
            <div className="flex flex-wrap gap-3">
              {draft.gallery.map((g, i) => (
                <div key={i} className="relative h-24 w-24 overflow-hidden rounded-xl border border-line">
                  <img src={g} alt="" className="h-full w-full object-cover" />
                  <button type="button"
                    onClick={() => set('gallery', draft.gallery.filter((_, x) => x !== i))}
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-shell/90 text-[0.8rem] text-plum-800">
                    ×
                  </button>
                  {i === 0 && (
                    <span className="absolute inset-x-0 bottom-0 bg-plum-800/80 py-0.5 text-center text-[0.6rem] uppercase tracking-wider text-cream">
                      Main
                    </span>
                  )}
                </div>
              ))}
              {draft.gallery.length < 4 && (
                <button type="button" onClick={() => fileRef.current?.click()} disabled={busy}
                  className="grid h-24 w-24 place-items-center rounded-xl border border-dashed border-gold-500/60 text-[0.75rem] text-plum-700 transition hover:bg-cream">
                  {busy ? 'Working…' : '+ Photo'}
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" multiple hidden
                onChange={e => onFiles(e.target.files)} />
            </div>
          </Row>

          <Row label="Item name">
            <input value={draft.name} onChange={e => set('name', e.target.value)}
              placeholder="Rani pink velvet poshak with pearl bel" className={input} />
          </Row>

          <div className="grid gap-6 sm:grid-cols-2">
            <Row label="Category">
              <select value={draft.category} onChange={e => set('category', e.target.value)} className={input}>
                {CATEGORIES.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
              </select>
            </Row>
            <Row label="Label on the photo" hint="Optional">
              <select value={draft.tag} onChange={e => set('tag', e.target.value)} className={input}>
                {TAGS.map(t => <option key={t} value={t}>{t || 'No label'}</option>)}
              </select>
            </Row>
          </div>

          <div className="grid gap-6 sm:grid-cols-3">
            <Row label="Selling price (₹)">
              <input value={draft.price} onChange={e => set('price', e.target.value.replace(/\D/g, ''))}
                inputMode="numeric" placeholder="1450" className={input} />
            </Row>
            <Row label="Cut price (₹)" hint="Optional">
              <input value={draft.mrp} onChange={e => set('mrp', e.target.value.replace(/\D/g, ''))}
                inputMode="numeric" placeholder="1850" className={input} />
            </Row>
            <Row label="How many in stock">
              <input value={draft.stock} onChange={e => set('stock', e.target.value.replace(/\D/g, ''))}
                inputMode="numeric" className={input} />
            </Row>
          </div>

          <Row label="Sizes it fits" hint="Laddu Gopal numbers">
            <div className="flex flex-wrap gap-2">
              {SIZES.map(s => (
                <Chip key={s.id} active={draft.sizes.includes(s.id)} onClick={() => toggle('sizes', s.id)}>
                  {s.label} <span className="opacity-60">{s.inches}</span>
                </Chip>
              ))}
            </div>
          </Row>

          <Row label="Colours available">
            <div className="flex flex-wrap gap-2.5">
              {Object.entries(COLOURS).map(([k, c]) => (
                <button key={k} type="button" onClick={() => toggle('colours', k)} title={c.label}
                  className={`h-9 w-9 rounded-full border border-black/10 transition ${
                    draft.colours.includes(k) ? 'ring-2 ring-gold-500 ring-offset-2 ring-offset-shell' : 'hover:scale-110'}`}
                  style={{ background: c.hex }} />
              ))}
            </div>
          </Row>

          <Row label="Good for" hint="Optional">
            <div className="flex flex-wrap gap-2">
              {OCCASIONS.map(o => (
                <Chip key={o.slug} active={draft.occasion.includes(o.slug)} onClick={() => toggle('occasion', o.slug)}>
                  {o.name}
                </Chip>
              ))}
            </div>
          </Row>

          <Row label="Short line under the name">
            <textarea rows="2" value={draft.blurb} onChange={e => set('blurb', e.target.value)}
              placeholder="Rani pink velvet with silver zari bel and hand-set kundan flowers."
              className={input} />
          </Row>

          <Row label="Longer description" hint="Optional">
            <textarea rows="4" value={draft.detail} onChange={e => set('detail', e.target.value)} className={input} />
          </Row>

          <div className="grid gap-6 sm:grid-cols-2">
            <Row label="What is included" hint="Separate with commas">
              <input value={draft.includes} onChange={e => set('includes', e.target.value)}
                placeholder="Poshak, Patka, Kandora" className={input} />
            </Row>
            <Row label="Care instructions">
              <input value={draft.care} onChange={e => set('care', e.target.value)} className={input} />
            </Row>
          </div>

          {error && (
            <p className="rounded-xl border border-red-300 bg-red-50 px-5 py-3 text-[0.88rem] text-red-800">{error}</p>
          )}

          <div className="flex flex-wrap items-center gap-4 border-t border-line pt-6">
            <Button type="submit">{editing ? 'Save changes' : 'Put it in the shop'}</Button>
            {editing && (
              <button type="button" onClick={() => { setDraft(blank()); setEditing(false) }}
                className="text-[0.82rem] uppercase tracking-[0.14em] text-muted underline underline-offset-4">
                Cancel
              </button>
            )}
          </div>
        </form>

        {/* ------------------------------------------------------------ lists */}
        <section className="mt-14">
          <h2 className="font-display text-[1.5rem] text-plum-800">Items you have added</h2>
          {custom.length === 0 ? (
            <p className="mt-3 text-[0.92rem] text-muted">Nothing yet. Add your first item above.</p>
          ) : (
            <ul className="mt-5 space-y-3">
              {custom.map(p => (
                <li key={p.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-shell p-4">
                  <img src={p.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <div className="min-w-[12rem] flex-1">
                    <p className="font-display text-[1.02rem] text-plum-800">{p.name}</p>
                    <p className="text-[0.8rem] text-muted">
                      {rupees(p.price)} · {p.stock} in stock · {p.sizes.length} sizes · {p.colours.length} colours
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/product/${p.id}`} className={smallBtn}>View</Link>
                    <button onClick={() => edit(p)} className={smallBtn}>Edit</button>
                    <button onClick={() => deleteProduct(p.id)} className={`${smallBtn} text-red-700`}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-12 pb-20">
          <h2 className="font-display text-[1.5rem] text-plum-800">Sample items</h2>
          <p className="mt-2 text-[0.9rem] text-muted">
            These came with the demonstration. Switch one off to see it disappear from the shop.
          </p>
          <ul className="mt-5 space-y-3">
            {starter.map(p => {
              const off = hidden.includes(p.id)
              return (
                <li key={p.id} className={`flex flex-wrap items-center gap-4 rounded-2xl border border-line p-4 transition ${off ? 'bg-cream-2 opacity-60' : 'bg-shell'}`}>
                  <img src={p.image} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <div className="min-w-[12rem] flex-1">
                    <p className="font-display text-[1.02rem] text-plum-800">{p.name}</p>
                    <p className="text-[0.8rem] text-muted">{rupees(p.price)} · {off ? 'hidden from the shop' : 'live'}</p>
                  </div>
                  <button onClick={() => toggleHidden(p.id)} className={smallBtn}>
                    {off ? 'Put back' : 'Take off the shop'}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}

const input = 'w-full rounded-xl border border-line bg-cream px-4 py-3 text-[0.95rem] outline-none transition focus:border-gold-500/70'
const smallBtn = 'rounded-full border border-line px-4 py-2 text-[0.78rem] text-plum-800 transition hover:border-gold-500/60 hover:bg-cream'

function Row({ label, hint, children }) {
  return (
    <div>
      <label className="mb-2 flex items-baseline gap-3">
        <span className="text-[0.82rem] uppercase tracking-[0.14em] text-plum-800">{label}</span>
        {hint && <span className="text-[0.76rem] text-muted">{hint}</span>}
      </label>
      {children}
    </div>
  )
}

function Chip({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick}
      className={`rounded-full border px-4 py-2 text-[0.82rem] transition ${
        active ? 'border-gold-500 bg-plum-800 text-cream' : 'border-line text-plum-800 hover:border-gold-500/60'}`}>
      {children}
    </button>
  )
}
