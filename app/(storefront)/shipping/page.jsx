import { PolicyPage, H, P, UL, LI, Table, Pending } from '@/components/policy/Prose'
import { getSettings } from '@/lib/checkout'
import { getShop } from '@/lib/shop'
import { formatINR } from '@/lib/money'

export const metadata = {
  title: 'Shipping and delivery',
  description: 'How and when Shreeji Collection dispatches and delivers your order across India.',
  alternates: { canonical: '/shipping' },
}

export default async function Page() {
  const [s, shop] = await Promise.all([getSettings(), getShop()])
  const days = s['dispatch.workingDays']

  return (
    <PolicyPage
      title="Shipping and delivery"
      lede="What happens between you placing an order and the parcel reaching your door.">
      <H>Where we deliver</H>
      <P>We deliver across India. We do not deliver outside India at present.</P>

      <H>Dispatch</H>
      <P>
        Orders are packed and dispatched within {days} working {days === 1 ? 'day' : 'days'}. An order
        placed on a Sunday or a public holiday is dispatched the next working day. During festival
        weeks dispatch can take a day or two longer, and we will tell you if your order is affected.
      </P>

      <H>Delivery charges</H>
      <P>
        Delivery is free on orders above {formatINR(s['shipping.freeAbovePaise'])}. Below that a flat{' '}
        {formatINR(s['shipping.flatRatePaise'])} is added.
        {s['cod.enabled'] && <> Cash on delivery adds {formatINR(s['cod.feePaise'])} to the order.</>}
        {' '}The exact figure is always shown on the checkout page before you place the order, and
        nothing is added afterwards.
      </P>

      <H>How long delivery takes</H>
      <P>
        These are the courier's own estimates, counted from the day we dispatch, and are not
        guarantees:
      </P>
      <Table
        head={['Where', 'Usually takes']}
        rows={[
          ['Within the same state', '2 to 4 working days'],
          ['Metro cities', '3 to 5 working days'],
          ['Rest of India', '5 to 8 working days'],
        ]}
      />

      <H>Tracking your parcel</H>
      <P>
        Keep the order number from your confirmation page. You can see where your order stands at any
        time on our <a href="/track" className="text-plum-700 underline">order tracking page</a>,
        using that number and the phone number you ordered with. We also contact you on that number
        once the parcel is on its way.
      </P>

      <H>If delivery fails</H>
      <P>
        Couriers usually attempt delivery three times. If nobody is available the parcel comes back
        to us, and we will contact you to send it again. A second dispatch carries the delivery
        charge again.
      </P>

      <H>Before you order</H>
      <UL>
        <LI>Check the size against the size guide — measure from the seat to the top of the head, without the mukut.</LI>
        <LI>Give a phone number that is reachable. Couriers call before delivering.</LI>
        <LI>Give a landmark if your address is hard to find. It genuinely helps.</LI>
      </UL>

      <H>Questions about a delivery</H>
      <P>
        {shop['shop.email'] || shop['shop.phone']
          ? <>Reach us on {[shop['shop.phone'], shop['shop.email']].filter(Boolean).join(' or ')}, or through the contact page.</>
          : <>Use the contact page and we will reply. <Pending what="A direct phone number and email" /></>}
      </P>
    </PolicyPage>
  )
}
