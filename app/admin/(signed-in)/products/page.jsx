import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { formatINR } from '@/lib/money'
import { setStatusAction } from '@/app/admin/actions'

export const dynamic = 'force-dynamic'

const LABEL = { ACTIVE: 'On sale', DRAFT: 'Draft', ARCHIVED: 'Archived' }

export default async function ProductsPage({ searchParams }) {
  const { status, saved } = await searchParams
  const products = await prisma.product.findMany({
    where: status ? { status } : undefined,
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    include: {
      category: true,
      variants: { orderBy: { pricePaise: 'asc' } },
      images: { orderBy: { position: 'asc' }, take: 1 },
    },
  })

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="font-display text-[2rem] text-plum-800">Items</h1>
        <Link href="/admin/products/new"
          className="btn-gold ml-auto rounded-full px-6 py-2.5 text-[0.75rem] uppercase tracking-[0.16em] text-white">
          Add an item
        </Link>
      </div>

      {saved && (
        <p className="mt-5 rounded-2xl border border-gold-500/40 bg-gold-100/50 px-5 py-3 text-[0.9rem] text-plum-800">
          Saved.
        </p>
      )}

      <div className="mt-5 flex gap-2">
        {[['', 'All'], ['ACTIVE', 'On sale'], ['DRAFT', 'Drafts'], ['ARCHIVED', 'Archived']].map(([v, l]) => (
          <Link key={l} href={v ? `/admin/products?status=${v}` : '/admin/products'}
            className={`rounded-full border px-4 py-1.5 text-[0.82rem] transition ${
              (status || '') === v
                ? 'border-gold-500 bg-plum-800 text-cream'
                : 'border-line text-plum-800 hover:border-gold-500/60'}`}>
            {l}
          </Link>
        ))}
      </div>

      <div className="mt-6 overflow-hidden rounded-[1.4rem] border border-line bg-shell">
        {products.length === 0 && (
          <p className="px-6 py-10 text-center text-[0.95rem] text-muted">Nothing here yet.</p>
        )}
        {products.map(p => {
          const cheapest = p.variants[0]
          const stock = p.variants.reduce((n, v) => n + v.stock, 0)
          return (
            <div key={p.id} className="flex flex-wrap items-center gap-4 border-b border-line/70 px-5 py-4 last:border-0">
              <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-cream-2">
                {p.images[0] && <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />}
              </div>

              <div className="min-w-[12rem] flex-1">
                <Link href={`/admin/products/${p.id}`} className="font-display text-[1.05rem] text-plum-800 hover:text-plum-600">
                  {p.title}
                </Link>
                <p className="text-[0.8rem] text-muted">
                  {p.category?.name ?? 'No category'} · {p.variants.length} variant{p.variants.length === 1 ? '' : 's'} · /{p.handle}
                </p>
              </div>

              <p className="w-24 text-[0.95rem] text-plum-800">
                {cheapest ? formatINR(cheapest.pricePaise) : '—'}
              </p>

              <p className={`w-24 text-[0.9rem] ${stock === 0 ? 'text-plum-600' : 'text-muted'}`}>
                {stock} in stock
              </p>

              <form action={setStatusAction} className="w-28">
                <input type="hidden" name="id" value={p.id} />
                <select name="status" defaultValue={p.status}
                  onChange={undefined}
                  className="w-full rounded-full border border-line bg-cream px-3 py-1.5 text-[0.8rem] text-plum-800">
                  {Object.entries(LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
                <button className="mt-1 w-full text-[0.72rem] text-muted underline hover:text-plum-700">
                  update
                </button>
              </form>

              <Link href={`/admin/products/${p.id}`}
                className="rounded-full border border-line px-4 py-1.5 text-[0.8rem] text-plum-800 transition hover:border-gold-500/60">
                Edit
              </Link>
            </div>
          )
        })}
      </div>
    </>
  )
}
