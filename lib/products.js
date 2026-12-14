import 'server-only'
import { prisma } from '@/lib/prisma'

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
    name: p.title,
    blurb: p.blurb ?? '',
    detail: p.detail ?? '',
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

const include = {
  images: { orderBy: { position: 'asc' } },
  variants: { orderBy: { position: 'asc' } },
}

/** Everything on sale, in the order the client arranged it. */
export async function getStorefrontProducts() {
  const rows = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    include,
  })
  return rows.map(toView)
}

/** One product, by the handle used in its URL. */
export async function getProduct(handle) {
  const row = await prisma.product.findFirst({
    where: { handle, status: 'ACTIVE' },
    include,
  })
  return row ? toView(row) : null
}

/** Handles of everything on sale, for generateStaticParams and the sitemap. */
export async function getProductHandles() {
  const rows = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { handle: true },
  })
  return rows.map(r => r.handle)
}
