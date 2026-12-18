import { redirect } from 'next/navigation'
import AuthFrame from '@/components/account/AuthFrame'
import { RegisterForm } from '@/components/account/AuthForms'
import { getCustomer } from '@/lib/customer'

export const metadata = {
  title: 'Create an account',
  description: 'Keep your orders and addresses in one place.',
  robots: { index: false, follow: true },
}

export default async function Page({ searchParams }) {
  const sp = await searchParams
  const next = typeof sp?.next === 'string' ? sp.next : '/account'
  if (await getCustomer()) redirect(next)

  return (
    <AuthFrame title="Make an account"
      lede="So your orders and your address are waiting for you next time.">
      <RegisterForm next={next} />
    </AuthFrame>
  )
}
