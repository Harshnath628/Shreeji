import Link from 'next/link'
import ProductCard from '@/components/ProductCard'
import SearchBox from '@/components/SearchBox'
import { getStorefrontProducts } from '@/lib/products'
import { CATEGORIES, COLOURS } from '@/data/catalog'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Search',
  description: 'Search the Shri Ji Collection catalogue of poshak, mukut and shringar.',
  robots: { index: false, follow: true },
}

/**
 * Scores a product against the words typed. A word matching the title counts
 * for more than the same word buried in the care instructions, so "rani
 * poshak" puts the rani pink poshak first rather than everything pink.
 */
function score(product, words) {
  const fields = [
    [product.name, 10],
    [product.tag, 6],
    [CATEGORIES.find(c => c.slug === product.category)?.name ?? product.category, 5],
    [product.colours?.map(c => COLOURS[c]?.label ?? c).join(' '), 5],
    [product.occasion?.join(' '), 4],
    [product.blurb, 3],
    [product.includes?.join(' '), 2],
    [product.detail, 1],
    [product.care, 1],
  ]

  let total = 0
  for (const word of words) {
    let best = 0
    for (const [text, weight] of fields) {
      if (text && String(text).toLowerCase().includes(word)) best = Math.max(best, weight)
    }
    if (best === 0) return 0        // every word has to land somewhere
    total += best
  }
  return total
}

export default async function Page({ searchParams }) {
  const { q = '' } = await searchParams
  const query = String(q).trim()
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)

  const all = await getStorefrontProducts()
  const results = words.length
    ? all.map(p => ({ p, s: score(p, words) }))
         .filter(x => x.s > 0)
         .sort((a, b) => b.s - a.s)
         .map(x => x.p)
    : []

  return (
    <div className="mx-auto max-w-[88rem] px-5 py-14 lg:px-10">
      <h1 className="font-display text-[2.2rem] text-plum-800">Search</h1>

      <div className="mt-6 max-w-xl">
        <SearchBox initial={query} autoFocus />
      </div>

      {!words.length && (
        <div className="mt-10">
          <p className="text-[0.95rem] text-muted">
            Search by colour, size, occasion or what it is — try “rani poshak”, “mukut”, or “janmashtami”.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {['poshak', 'mukut', 'rani pink', 'janmashtami', 'bansuri', 'jhula'].map(t => (
              <Link key={t} href={`/search?q=${encodeURIComponent(t)}`}
                className="rounded-full border border-line bg-shell px-4 py-2 text-[0.82rem] text-plum-800 transition hover:border-gold-500/60">
                {t}
              </Link>
            ))}
          </div>
        </div>
      )}

      {words.length > 0 && (
        <>
          <p className="mt-6 text-[0.9rem] text-muted">
            {results.length === 0
              ? <>Nothing matched “{query}”.</>
              : <>{results.length} {results.length === 1 ? 'piece' : 'pieces'} for “{query}”.</>}
          </p>

          {results.length === 0 ? (
            <div className="mt-8 rounded-[1.3rem] border border-line bg-shell p-8">
              <p className="text-[0.95rem] leading-relaxed text-ink/80">
                Try a shorter search, or a colour on its own. If you are looking for something we do
                not list, <Link href="/contact" className="text-plum-700 underline">ask us</Link> —
                much of what we stock never reaches the website.
              </p>
              <Link href="/shop"
                className="mt-6 inline-block rounded-full border border-gold-500/60 bg-shell px-7 py-3 text-[0.76rem] uppercase tracking-[0.16em] text-plum-800 hover:bg-cream">
                Browse everything
              </Link>
            </div>
          ) : (
            <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((p, i) => <ProductCard key={p.id} product={p} priority={i < 2} />)}
            </div>
          )}
        </>
      )}
    </div>
  )
}
