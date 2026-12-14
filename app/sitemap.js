import { SITE_URL } from '@/lib/site'
import { prisma } from '@/lib/prisma'

export default async function sitemap() {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { handle: true, updatedAt: true },
  })

  // The policy pages belong here too: a payment provider and a shopper both
  // look for them, and they are what a search engine shows when someone asks
  // whether this shop takes returns.
  const pages = [
    '', '/shop', '/collections', '/about', '/contact',
    '/size-guide', '/shipping', '/returns', '/privacy', '/terms',
  ].map(path => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === '' || path === '/shop' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : path === '/shop' ? 0.9 : 0.6,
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
