import { Suspense } from 'react'
import Shop from '@/views/Shop'

export const metadata = {
  title: 'Shop',
  description:
    'Poshak, mukut, shringar jewellery, bedding and puja essentials for '
    + 'Laddu Gopal, in every size from No. 0 to No. 7.',
  alternates: { canonical: '/shop' },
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
