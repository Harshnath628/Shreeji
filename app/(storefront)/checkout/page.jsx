import CheckoutForm from '@/components/CheckoutForm'
import { getSettings } from '@/lib/checkout'
import { onlineEnabled } from '@/lib/payments'

export const metadata = {
  title: 'Checkout',
  robots: { index: false, follow: false },
}

// What the shop can take money by is decided on the server: the browser is
// told which options exist, never asked.
export const dynamic = 'force-dynamic'

export default async function Page() {
  const settings = await getSettings()

  return (
    <CheckoutForm
      online={onlineEnabled()}
      cod={settings['cod.enabled'] !== false}
      codFeePaise={settings['cod.feePaise'] ?? 0}
    />
  )
}
