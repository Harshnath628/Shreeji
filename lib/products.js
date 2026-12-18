import 'server-only'
import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getRatingIndex } from '@/lib/reviews'

/**
 * The database is normalised; the views were written against the flat shape
 * the prototype used. This maps one to the other, so the storefront could be
 * moved onto Postgres without rewriting the UI.
 *
 * Prices are paise in the database and rupees here, because that is what the
 * views format.
 */
function toView(p) {
  const variants = p.variants ?? []
  const live = variants.length ? variants : [{ pricePaise: 0, compareAtPaise: null, stock: 0 }]
  const cheapest = live.reduce((a, b) => (a.pricePaise <= b.pricePaise ? a : b))

  const colours = [...new Set(variants.map(v => v.colourSlug).filter(Boolean))]
  const sizes = [...new Set(variants.map(v => v.sizeSlug).filter(Boolean))]

  const byColour = {}
  for (const img of p.images ?? []) {
    if (img.colourSlug && !byColour[img.colourSlug]) byColour[img.colourSlug] = img.url
  }

  return {
    id: p.handle,
    /**
     * The row's own id, kept apart from the handle.
     *
     * `id` above is the handle, because that is what the URL and the cart
     * use. A review belongs to the row, not to the name in the address bar,
     * and a handle the client renames must not orphan the reviews written
     * under it.
     */
    dbId: p.id,
    name: p.title,
    blurb: p.blurb ?? '',
    detail: p.detail ?? '',
    fabric: p.fabric ?? '',
    work: p.work ?? '',
    care: p.care ?? '',
    includes: p.includes ?? [],
    category: p.categorySlug ?? '',
    occasion: p.occasions ?? [],
    tag: p.tags?.[0] ?? '',
    featured: p.featured,
    price: cheapest.pricePaise / 100,
    mrp: cheapest.compareAtPaise ? cheapest.compareAtPaise / 100 : null,
    colours,
    sizes,
    // The card and the gallery read different fields. `image` is the one the
    // cards use, and leaving it out renders every card with no photo at all.
    image: p.images?.[0]?.url ?? '',
    gallery: (p.images ?? []).map(i => i.url),
    byColour,
    stock: variants.reduce((n, v) => n + v.stock, 0),
  }
}

/** Cleared whenever the client saves, deletes or hides an item. */
export const PRODUCTS_TAG = 'products'

const include = {
  images: { orderBy: { position: 'asc' } },
  variants: { orderBy: { position: 'asc' } },
}

/**
 * Everything on sale, in the order the client arranged it.
 *
 * Cached, because the shop is rendered per request and the database is in
 * Mumbai while the functions are not. Without this every visitor waited on a
 * round trip to Postgres and the page took 2.4 seconds to start arriving.
 * The catalogue changes when the client saves an item, and the admin clears
 * this tag when they do, so the shop is still immediate after an edit.
 */
export const getStorefrontProducts = unstable_cache(
  async () => {
    const rows = await prisma.product.findMany({
      where: { status: 'ACTIVE' },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      include,
    })

    // Ratings come from one grouped query rather than one per row, and are
    // folded in here so a card can show stars without the grid making thirty
    // trips to Mumbai.
    const ratings = await getRatingIndex()
    return rows.map(r => ({ ...toView(r), rating: ratings[r.id] ?? null }))
  },
  ['storefront-products'],
  { tags: [PRODUCTS_TAG], revalidate: 300 },
)

/**
 * One product, by the handle used in its URL.
 *
 * Wrapped in cache() because every product page asks for it twice -- once to
 * build the title and the share tags, once to render -- and without this that
 * is two round trips to Mumbai for the same row. Across a build of the whole
 * catalogue it is also twice the connections, which is what used to exhaust
 * the pooler part-way through prerendering.
 */
export const getProduct = cache(async handle => {
  const row = await prisma.product.findFirst({
    where: { handle, status: 'ACTIVE' },
    include,
  })
  if (!row) return null
  const ratings = await getRatingIndex()
  return { ...toView(row), rating: ratings[row.id] ?? null }
})

/** Handles of everything on sale, for generateStaticParams and the sitemap. */
export async function getProductHandles() {
  const rows = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { handle: true },
  })
  return rows.map(r => r.handle)
}
