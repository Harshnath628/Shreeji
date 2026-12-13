import ProductPage from '@/views/ProductPage'
import { PRODUCTS } from '@/data/catalog'

// Next 15 hands `params` over as a promise.
export async function generateMetadata({ params }) {
  const { id } = await params
  const product = PRODUCTS.find(p => p.id === id)
  if (!product) return { title: 'Not found' }
  return {
    title: product.name,
    description: product.blurb,
    openGraph: {
      title: product.name,
      description: product.blurb,
      images: product.gallery?.[0] ? [product.gallery[0]] : [],
    },
  }
}

export default function Page() {
  return <ProductPage />
}
