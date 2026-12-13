import { Suspense } from 'react'
import Shop from '@/views/Shop'

export const metadata = {
  title: 'Shop',
  description:
    'Poshak, mukut, shringar jewellery, bedding and puja essentials for '
    + 'Laddu Gopal, in every size from No. 0 to No. 7.',
}

export default function Page() {
  // Shop reads its filters from the query string, so it needs a boundary.
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <Shop />
    </Suspense>
  )
}
