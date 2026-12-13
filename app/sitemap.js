import { SITE_URL } from '@/lib/site'
import { prisma } from '@/lib/prisma'

export default async function sitemap() {
  const products = await prisma.product.findMany({
    where: { status: 'ACTIVE' },
    select: { handle: true, updatedAt: true },
  })

  const pages = ['', '/shop', '/collections', '/about', '/contact'].map(path => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: path === '' || path === '/shop' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : 0.8,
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
