import CheckoutForm from '@/components/CheckoutForm'
import { getSettings } from '@/lib/checkout'
import { getCustomer } from '@/lib/customer'
import { onlineEnabled } from '@/lib/payments'
import { prisma } from '@/lib/prisma'

export const metadata = {
  title: 'Checkout',
  robots: { index: false, follow: false },
}

// What the shop can take money by is decided on the server: the browser is
// told which options exist, never asked.
export const dynamic = 'force-dynamic'

export default async function Page() {
  const [settings, customer] = await Promise.all([getSettings(), getCustomer()])

  /**
   * The default saved address, for someone who is signed in.
   *
   * Only ever a starting point. The values are copied into the form, and the
   * order is written from what the form says when it is sent — so editing an
   * address here changes this parcel and nothing that has already gone out.
   */
  let prefill = null
  if (customer) {
    const address = await prisma.address.findFirst({
      where: { customerId: customer.id },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
    })
    prefill = {
      customerName: address?.fullName ?? customer.name,
      phone: address?.phone ?? customer.phone,
      email: customer.email ?? '',
      addressLine1: address?.addressLine1 ?? '',
      addressLine2: address?.addressLine2 ?? '',
      landmark: address?.landmark ?? '',
      pincode: address?.pincode ?? '',
      city: address?.city ?? '',
      state: address?.state ?? '',
    }
  }

  return (
    <CheckoutForm
      online={onlineEnabled()}
      cod={settings['cod.enabled'] !== false}
      codFeePaise={settings['cod.feePaise'] ?? 0}
      prefill={prefill}
    />
  )
}
