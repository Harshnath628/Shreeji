import { Suspense } from 'react'
import Shop from '@/views/Shop'
import { CATEGORIES } from '@/data/catalog'

/**
 * A filtered shop is a page of its own as far as a search engine is
 * concerned, and every one of them used to carry the same title, the same
 * description and a canonical pointing at the unfiltered shop -- which told
 * Google that the mukut page and the bansuri page were both just /shop, and
 * neither was worth indexing on its own.
 *
 * Each category now names itself, describes itself in the client's own words
 * and is its own canonical. The other filters -- size, colour, occasion,
 * availability, sort -- deliberately do not: they are ways of looking at a
 * category, not pages, and giving each combination its own address is how a
 * small shop ends up with four thousand near-identical URLs.
 */
export async function generateMetadata({ searchParams }) {
  const { category } = await searchParams
  const cat = CATEGORIES.find(c => c.slug === category)

  if (!cat) {
    return {
      title: 'Shop Laddu Gopal poshak, mukut and shringar',
      description:
        'Poshak, mukut, shringar jewellery, bedding and puja essentials for '
        + 'Laddu Gopal, in every size from No. 0 to No. 7.',
      alternates: { canonical: '/shop' },
    }
  }

  return {
    title: `${cat.name} for Laddu Gopal`,
    description: cat.blurb,
    alternates: { canonical: `/shop?category=${cat.slug}` },
    openGraph: { title: `${cat.name} for Laddu Gopal`, description: cat.blurb },
  }
}

/**
 * Rendered per request, on purpose.
 *
 * Shop reads its filters from the query string with useSearchParams. On a
 * statically prerendered route that cannot be known ahead of time, so Next
 * skips the whole subtree on the server and renders it in the browser
 * instead -- which shipped an empty div to crawlers on the one page most
 * likely to be found in search. Rendering per request makes the query string
 * available on the server, so the grid comes back in the HTML.
 */
export const dynamic = 'force-dynamic'

export default function Page() {
  // Shop reads its filters from the query string, so it needs a boundary.
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Shop />
    </Suspense>
  )
}
