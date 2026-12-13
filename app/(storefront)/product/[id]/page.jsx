import { notFound } from 'next/navigation'
import ProductPage from '@/views/ProductPage'
import { getProduct, getProductHandles } from '@/lib/products'

// Pre-render every product at build time, and keep serving them from cache
// until something changes. This is what makes product pages fast and
// indexable.
export async function generateStaticParams() {
  const handles = await getProductHandles()
  return handles.map(id => ({ id }))
}

export async function generateMetadata({ params }) {
  const { id } = await params
  const product = await getProduct(id)
  if (!product) return { title: 'Not found' }

  return {
    title: product.name,
    description: product.blurb,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      type: 'website',
      title: product.name,
      description: product.blurb,
      images: product.gallery?.[0] ? [product.gallery[0]] : [],
    },
  }
}

export default async function Page({ params }) {
  const { id } = await params
  const product = await getProduct(id)
  if (!product) notFound()

  // Structured data, so search results can show the price and availability.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.blurb,
    image: product.gallery,
    brand: { '@type': 'Brand', name: 'Shreeji Collection' },
    offers: {
      '@type': 'Offer',
      price: product.price.toFixed(2),
      priceCurrency: 'INR',
      availability: product.stock > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductPage />
    </>
  )
}
