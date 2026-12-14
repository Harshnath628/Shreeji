import { notFound } from 'next/navigation'
import ProductPage from '@/views/ProductPage'
import { getProduct, getProductHandles } from '@/lib/products'
import { getSettings } from '@/lib/checkout'
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'
import { CATEGORIES } from '@/data/catalog'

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
  if (!product) return { title: 'Not found', robots: { index: false } }

  const image = product.gallery?.[0]

  return {
    title: product.name,
    description: product.blurb,
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      type: 'website',
      title: product.name,
      description: product.blurb,
      // An absolute address, because a share is read by someone else's
      // server, which has no idea what this site's root is.
      images: image ? [{ url: `${SITE_URL}${image}`, width: 900, height: 900, alt: product.name }] : [],
    },
  }
}

export default async function Page({ params }) {
  const { id } = await params
  const [product, settings] = await Promise.all([getProduct(id), getSettings()])
  if (!product) notFound()

  const category = CATEGORIES.find(c => c.slug === product.category)
  const url = `${SITE_URL}/product/${product.id}`

  /**
   * Structured data, so a search result can carry the price, the stock and
   * the delivery terms rather than a line of description.
   *
   * Google has required the return and shipping terms for a product result
   * for some time now; an offer without them is read but shown plainly. Both
   * are taken from the published policies rather than written here twice, so
   * the markup cannot drift away from what the pages say.
   *
   * There is deliberately no aggregateRating. The reviews on the site are
   * illustrative copy, not collected from customers, and claiming a star
   * rating a shop has not earned is exactly what a manual penalty is for.
   */
  const freeAbove = (settings['shipping.freeAbovePaise'] ?? 0) / 100
  const flatRate = (settings['shipping.flatRatePaise'] ?? 0) / 100

  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: product.blurb,
    image: product.gallery.map(g => `${SITE_URL}${g}`),
    sku: product.id,
    url,
    ...(category ? { category: category.name } : {}),
    brand: { '@type': 'Brand', name: 'Shreeji Collection' },
    offers: {
      '@type': 'Offer',
      url,
      price: product.price.toFixed(2),
      priceCurrency: 'INR',
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.stock > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: { '@id': `${SITE_URL}/#store` },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IN',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        // The returns page asks for a problem to be reported within 48 hours
        // of delivery.
        merchantReturnDays: 2,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
        shippingRate: {
          '@type': 'MonetaryAmount',
          value: flatRate.toFixed(2),
          currency: 'INR',
        },
        ...(freeAbove > 0 ? {
          freeShippingThreshold: {
            '@type': 'DeliveryChargeSpecification',
            eligibleTransactionVolume: {
              '@type': 'PriceSpecification',
              minPrice: freeAbove,
              priceCurrency: 'INR',
            },
          },
        } : {}),
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 1,
            maxValue: settings['dispatch.workingDays'] ?? 2,
            unitCode: 'DAY',
          },
          // The courier estimates the shipping page publishes: 2 working
          // days within the same state, up to 8 for the rest of India.
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 2, maxValue: 8, unitCode: 'DAY',
          },
        },
      },
    },
  }

  const trail = [
    { name: 'Home', path: '/' },
    ...(category ? [{ name: category.name, path: `/shop?category=${category.slug}` }] : []),
    { name: product.name, path: `/product/${product.id}` },
  ]

  return (
    <>
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <ProductPage product={product} />
    </>
  )
}
