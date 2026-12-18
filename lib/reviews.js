import 'server-only'
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'

export const REVIEWS_TAG = 'reviews'

/**
 * Reviews.
 *
 * Only PUBLISHED rows ever leave this module. Everything a visitor can see
 * has been read by the client first, because a review form on a public shop
 * is found by spambots within a week, and because a star rating is a claim
 * the shop is making to every future buyer.
 */

const publicFields = {
  id: true,
  authorName: true,
  rating: true,
  title: true,
  body: true,
  verified: true,
  reply: true,
  repliedAt: true,
  publishedAt: true,
  createdAt: true,
}

/** Every published review for one product, newest first. */
export const getProductReviews = unstable_cache(
  async productId => prisma.review.findMany({
    where: { productId, status: 'PUBLISHED' },
    select: publicFields,
    orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
    take: 50,
  }),
  ['product-reviews'],
  { tags: [REVIEWS_TAG], revalidate: 300 },
)

/**
 * The rating summary for every product that has one, keyed by product id.
 *
 * One query for the whole catalogue rather than one per card: the shop grid
 * shows thirty cards, and thirty round trips to count stars is thirty round
 * trips too many.
 */
export const getRatingIndex = unstable_cache(
  async () => {
    const rows = await prisma.review.groupBy({
      by: ['productId'],
      where: { status: 'PUBLISHED' },
      _avg: { rating: true },
      _count: { _all: true },
    })
    return Object.fromEntries(rows.map(r => [
      r.productId,
      { average: Math.round((r._avg.rating ?? 0) * 10) / 10, count: r._count._all },
    ]))
  },
  ['rating-index'],
  { tags: [REVIEWS_TAG], revalidate: 300 },
)

/** The best of what has been published, for the homepage. */
export const getFeaturedReviews = unstable_cache(
  async (limit = 3) => prisma.review.findMany({
    where: { status: 'PUBLISHED', rating: { gte: 4 } },
    select: { ...publicFields, product: { select: { title: true, handle: true } } },
    orderBy: [{ publishedAt: 'desc' }],
    take: limit,
  }),
  ['featured-reviews'],
  { tags: [REVIEWS_TAG], revalidate: 300 },
)

/** The shop-wide figure, for the badge near the top of the homepage. */
export const getShopRating = unstable_cache(
  async () => {
    const agg = await prisma.review.aggregate({
      where: { status: 'PUBLISHED' },
      _avg: { rating: true },
      _count: { _all: true },
    })
    const count = agg._count._all
    if (!count) return null
    return { average: Math.round((agg._avg.rating ?? 0) * 10) / 10, count }
  },
  ['shop-rating'],
  { tags: [REVIEWS_TAG], revalidate: 300 },
)

/**
 * Has this person actually bought the thing they are reviewing?
 *
 * Matched on the phone number, which is what the order is keyed on and what
 * the courier used. A match sets the "verified buyer" mark; it is never a
 * condition of leaving a review, only of that mark appearing.
 */
export async function hasBought({ phone, customerId, productHandle }) {
  if (!phone && !customerId) return false
  const found = await prisma.order.findFirst({
    where: {
      status: { notIn: ['CANCELLED'] },
      ...(customerId ? { customerId } : { phone: String(phone).replace(/\D/g, '').slice(-10) }),
      items: { some: { productHandle } },
    },
    select: { id: true },
  })
  return Boolean(found)
}
