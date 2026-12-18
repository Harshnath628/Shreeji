import { SITE_URL } from '@/lib/site'
import { prisma } from '@/lib/prisma'

export default async function sitemap() {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { handle: true, updatedAt: true },
    orderBy: { updatedAt: 'desc' },
  })

  // The newest product edit stands in for the shop's own pages: the home page
  // and the shop both list the catalogue, so when an item changes, they have
  // changed too. Without any lastModified a crawler has nothing to go on and
  // re-reads everything, or nothing, on its own schedule.
  const catalogueChanged = products[0]?.updatedAt ?? new Date()

  // The policy pages belong here too: a payment provider and a shopper both
  // look for them, and they are what a search engine shows when someone asks
  // whether this shop takes returns.
  const pages = [
    ['', 1, 'weekly', catalogueChanged],
    ['/shop', 0.9, 'weekly', catalogueChanged],
    ['/collections', 0.8, 'weekly', catalogueChanged],
    ['/about', 0.6, 'monthly', undefined],
    ['/contact', 0.6, 'monthly', undefined],
    ['/size-guide', 0.6, 'monthly', undefined],
    ['/shipping', 0.5, 'monthly', undefined],
    ['/returns', 0.5, 'monthly', undefined],
    ['/exchange', 0.5, 'monthly', undefined],
    ['/privacy', 0.3, 'yearly', undefined],
    ['/terms', 0.3, 'yearly', undefined],
  ].map(([path, priority, changeFrequency, lastModified]) => ({
    url: `${SITE_URL}${path}`,
    priority,
    changeFrequency,
    ...(lastModified ? { lastModified } : {}),
  }))

  return [
    ...pages,
    ...products.map(p => ({
      url: `${SITE_URL}/product/${p.handle}`,
      lastModified: p.updatedAt,
      changeFrequency: 'weekly',
      priority: 0.7,
    })),
  ]
}
