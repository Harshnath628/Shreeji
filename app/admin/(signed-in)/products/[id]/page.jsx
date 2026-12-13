import { notFound } from 'next/navigation'
import ProductForm from '@/components/admin/ProductForm'
import { prisma } from '@/lib/prisma'
import { toRupees } from '@/lib/money'

export const dynamic = 'force-dynamic'

export default async function EditProduct({ params }) {
  const { id } = await params
  const isNew = id === 'new'

  const [product, categories, colours, sizes] = await Promise.all([
    isNew ? null : prisma.product.findUnique({
      where: { id },
      include: {
        images: { orderBy: { position: 'asc' } },
        variants: { orderBy: { position: 'asc' } },
      },
    }),
    prisma.category.findMany({ orderBy: { position: 'asc' } }),
    prisma.colour.findMany({ orderBy: { position: 'asc' } }),
    prisma.size.findMany({ orderBy: { position: 'asc' } }),
  ])

  if (!isNew && !product) notFound()

  // Paise to rupees at the boundary, so the form shows what the client types.
  const initial = product && {
    ...product,
    variants: product.variants.map(v => ({
      sizeSlug: v.sizeSlug, colourSlug: v.colourSlug, sku: v.sku ?? '',
      price: toRupees(v.pricePaise),
      compareAt: v.compareAtPaise ? toRupees(v.compareAtPaise) : '',
      stock: v.stock, weightGrams: v.weightGrams ?? '',
    })),
    images: product.images.map(i => ({ url: i.url, alt: i.alt ?? '', colourSlug: i.colourSlug })),
  }

  return (
    <ProductForm
      product={initial}
      categories={categories}
      colours={colours}
      sizes={sizes}
    />
  )
}
