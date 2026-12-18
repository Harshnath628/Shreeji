import { notFound } from 'next/navigation'
import ProductPage from '@/views/ProductPage'
import ReviewSection from '@/components/reviews/ReviewSection'
import { getProduct, getProductHandles } from '@/lib/products'
import { getSettings } from '@/lib/checkout'
import { JsonLd, breadcrumbJsonLd } from '@/lib/seo'
import { SITE_URL } from '@/lib/site'
import { CATEGORIES, COLOURS } from '@/data/catalog'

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

  const bits = [product.blurb, product.fabric, product.work].filter(Boolean)
  const description = bits.join(' ').slice(0, 300)

  return {
    title: product.name,
    description,
    keywords: [
      product.name,
      'Laddu Gopal ' + (product.category || 'shringar').replace(/-/g, ' '),
      ...(product.colours ?? []).map(c => `${c} Laddu Gopal poshak`),
      'Laddu Gopal dress online',
      'Shri Ji Collection',
    ],
    alternates: { canonical: `/product/${product.id}` },
    openGraph: {
      title: product.name,
      description,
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
   * aggregateRating is written only when real, published reviews exist. The
   * figure comes from the reviews table, never from a number typed in by
   * hand: a star rating a shop has not earned is exactly what a manual
   * penalty is for.
   */
  const freeAbove = (settings['shipping.freeAbovePaise'] ?? 0) / 100
  const flatRate = (settings['shipping.flatRatePaise'] ?? 0) / 100

  // The colours this piece is actually made in, in words rather than slugs.
  const colourNames = (product.colours ?? [])
    .map(c => COLOURS[c]?.label)
    .filter(Boolean)

  /**
   * Google drops the price from a result once priceValidUntil has passed,
   * so a fixed date would quietly stop the rich result a year from now.
   * This rolls forward with the page, which is re-rendered on a timer.
   */
  const priceValidUntil = new Date(Date.now() + 365 * 864e5)
    .toISOString()
    .slice(0, 10)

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
    brand: { '@type': 'Brand', name: 'Shri Ji Collection' },
    ...(colourNames.length ? { color: colourNames.join(', ') } : {}),
    // What it is made of and the work on it, the two things a shopping
    // result can show beside the price.
    ...(product.fabric ? { material: product.fabric } : {}),
    ...(product.sizes?.length ? { size: product.sizes.map(s => `No. ${s}`).join(', ') } : {}),
    ...(product.rating?.count
      ? {
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: product.rating.average,
          reviewCount: product.rating.count,
          bestRating: 5,
          worstRating: 1,
        },
      }
      : {}),
    offers: {
      '@type': 'Offer',
      url,
      price: product.price.toFixed(2),
      priceCurrency: 'INR',
      priceValidUntil,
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
      {/*
        Open Graph calls this a product, not a page about one, so a share in
        WhatsApp or Messenger draws a product card. It is written here rather
        than in generateMetadata because Next's metadata API only accepts its
        own list of og:type values and refuses this one.
      */}
      <meta property="og:type" content="product" />
      <meta property="product:price:amount" content={product.price.toFixed(2)} />
      <meta property="product:price:currency" content="INR" />
      <meta
        property="product:availability"
        content={product.stock > 0 ? 'in stock' : 'out of stock'}
      />
      <JsonLd data={productJsonLd} />
      <JsonLd data={breadcrumbJsonLd(trail)} />
      <ProductPage product={product}
        reviews={<ReviewSection productId={product.dbId} productHandle={product.id} />} />
    </>
  )
}
