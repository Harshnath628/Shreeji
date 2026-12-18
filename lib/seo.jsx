import 'server-only'
import { SITE_URL } from '@/lib/site'

/**
 * The business, described to a search engine.
 *
 * Built from the details the client has actually filled in rather than from
 * constants, so the address and phone number in the markup are the ones on
 * the contact page. A field nobody has filled in is left out: an empty
 * `telephone` is worse than no `telephone`, because it claims the shop has no
 * number.
 *
 * The shop trades as Shri Ji Collection but the domain reads
 * shrijicollections, so searches for either spelling have to land on the same
 * business. The alternateName list is how that is declared; without it the
 * two spellings look like two different shops.
 */
export function storeJsonLd(shop = {}) {
  const node = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': `${SITE_URL}/#store`,
    name: shop['shop.tradingName'] || 'Shri Ji Collection',
    // The shop traded as "Shreeji Collection" until the client settled on
    // her own spelling. The old forms stay so a search for either still
    // resolves to the same business.
    alternateName: [
      'Shriji Collections', 'Shriji Collection', 'Shri Ji Collections',
      'Shreeji Collection', 'Shreeji Collections',
    ],
    url: SITE_URL,
    logo: `${SITE_URL}/images/logo-full.png`,
    image: `${SITE_URL}/opengraph-image`,
    description:
      'Handmade poshak, mukut and shringar accessories for Laddu Gopal.',
    areaServed: { '@type': 'Country', name: 'India' },
    currenciesAccepted: 'INR',
    paymentAccepted: 'Cash on delivery',
  }

  if (shop['shop.legalName']) node.legalName = shop['shop.legalName']
  if (shop['shop.phone']) node.telephone = shop['shop.phone']
  if (shop['shop.email']) node.email = shop['shop.email']
  if (shop['shop.hours']) node.openingHours = shop['shop.hours']
  if (shop['shop.gstin']) node.taxID = shop['shop.gstin']
  if (shop['shop.address']) {
    node.address = {
      '@type': 'PostalAddress',
      streetAddress: shop['shop.address'],
      addressCountry: 'IN',
    }
  }

  const sameAs = [shop['social.instagram'], shop['social.youtube'], shop['social.facebook']]
    .filter(Boolean)
  if (sameAs.length) node.sameAs = sameAs

  return node
}

/** The site itself, so the search box in a result can point at /search. */
export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: 'Shri Ji Collection',
    inLanguage: 'en-IN',
    publisher: { '@id': `${SITE_URL}/#store` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  }
}

/**
 * The trail already drawn above a product, said again in a form a search
 * result can use. Google shows this instead of the raw URL, so the listing
 * reads "Shri Ji Collection › Poshak › Rani Floral" rather than a path.
 */
export function breadcrumbJsonLd(trail) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map(({ name, path }, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name,
      ...(path ? { item: `${SITE_URL}${path}` } : {}),
    })),
  }
}

/** One <script type="application/ld+json">, escaped so it cannot close itself. */
export function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // A title or blurb containing "</script>" would otherwise end the tag
        // and spill the rest of the JSON into the page as markup.
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  )
}
