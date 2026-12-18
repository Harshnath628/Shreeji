import { redirect } from 'next/navigation'
import AuthFrame from '@/components/account/AuthFrame'
import { SignInForm } from '@/components/account/AuthForms'
import { getCustomer } from '@/lib/customer'

export const metadata = {
  title: 'Sign in',
  description: 'Sign in to see your orders and saved addresses.',
  // A sign-in page has nothing for a search engine and should not compete
  // with the pages that do.
  robots: { index: false, follow: true },
}

export default async function Page({ searchParams }) {
  const sp = await searchParams
  const next = typeof sp?.next === 'string' ? sp.next : '/account'
  if (await getCustomer()) redirect(next)

  return (
    <AuthFrame title="Welcome back"
      lede="Your orders, your addresses, and nothing to type twice.">
      <SignInForm next={next} />
    </AuthFrame>
  )
}
