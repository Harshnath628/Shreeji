import AccountShell from '@/components/account/AccountShell'
import AddressBook from '@/components/account/AddressBook'
import { prisma } from '@/lib/prisma'
import { requireCustomer } from '@/lib/customer'

export const metadata = { title: 'Your addresses', robots: { index: false, follow: false } }

export default async function Page() {
  const customer = await requireCustomer('/account/addresses')

  const addresses = await prisma.address.findMany({
    where: { customerId: customer.id },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
  })

  return (
    <AccountShell customer={customer} current="/account/addresses" title="Your addresses"
      intro="Saved here, filled in at the checkout. Changing one never changes where a past parcel went.">
      <AddressBook addresses={addresses} />
    </AccountShell>
  )
}
