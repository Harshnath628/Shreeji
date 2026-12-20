import { PolicyPage, H, P, UL, LI, OL, Table, Pending } from '@/components/policy/Prose'
import { getSettings } from '@/lib/checkout'
import { getShop } from '@/lib/shop'
import { formatINR } from '@/lib/money'

export const metadata = {
  title: 'Shipping and delivery',
  description: 'Free shipping on every order, dispatched within 24 hours and delivered across India within 7 days.',
  alternates: { canonical: '/shipping' },
}

export default async function Page() {
  const [s, shop] = await Promise.all([getSettings(), getShop()])
  const free = s['shipping.flatRatePaise'] === 0 && s['shipping.freeAbovePaise'] === 0

  return (
    <PolicyPage
      here="/shipping"
      title="Shipping and delivery"
      lede="Your chosen shringar should reach you with care. What happens between you placing an order and the parcel arriving.">
      <H>Order processing and dispatch</H>
      <P>
        Every confirmed order is processed for dispatch within 24 hours of being placed. Orders are
        checked and packed by hand before they leave us. Once an order is dispatched you will receive
        a shipping update, with tracking details where the courier provides them.
      </P>

      <H>Delivery timeline</H>
      <P>
        Orders are expected to reach you within 7 days of dispatch. How long it actually takes
        depends on where you are and which courier serves your area, so treat this as the usual
        case rather than a guarantee. Please give a complete, accurate delivery address and a phone
        number that is reachable — couriers almost always call before delivering.
      </P>

      <H>Shipping charges</H>
      {free ? (
        <P>
          <strong className="font-medium text-plum-800">Shipping is free on every order.</strong>{' '}
          There is no delivery charge at checkout, no minimum order value, and nothing added after
          you have placed the order. The total you see before confirming is the total you pay.
        </P>
      ) : (
        <P>
          Delivery is free on orders above {formatINR(s['shipping.freeAbovePaise'])}. Below that a
          flat {formatINR(s['shipping.flatRatePaise'])} is added. The exact figure is always shown
          at checkout before you place the order.
        </P>
      )}

      <H>Payment options</H>
      <UL>
        <LI>Cash on delivery{s['cod.enabled'] && s['cod.feePaise'] > 0 && <> — {formatINR(s['cod.feePaise'])} is added to the order</>}</LI>
        <LI>Online payment, where available</LI>
      </UL>

      <H>How long delivery usually takes</H>
      <P>
        These are the courier's own estimates, counted from the day we dispatch, and are not
        guarantees:
      </P>
      <Table
        head={['Where', 'Usually takes']}
        rows={[
          ['Within the same state', '2 to 4 days'],
          ['Metro cities', '3 to 5 days'],
          ['Rest of India', '5 to 7 days'],
        ]}
      />

      <H>Where we deliver</H>
      <P>We deliver across India. We do not deliver outside India at present.</P>

      <H>Tracking your parcel</H>
      <P>
        Keep the order number from your confirmation page. You can see where your order stands at
        any time on our <a href="/track" className="text-plum-700 underline">order tracking page</a>,
        using that number and the phone number you ordered with.
      </P>

      <H>Receiving your parcel</H>
      <OL>
        <LI>Please make sure somebody is available at the delivery address to receive it.</LI>
        <LI>If you intend to claim for a damaged or defective item, film the parcel being opened before you open it — our <a href="/returns" className="text-plum-700 underline">refund policy</a> explains why this matters.</LI>
        <LI>Report any delivery problem or delay to us and we will chase the courier.</LI>
      </OL>

      <H>If delivery fails</H>
      <P>
        Couriers usually attempt delivery three times. If nobody is available the parcel comes back
        to us and we will contact you to send it again.
      </P>

      <H>Questions about a delivery</H>
      <P>
        {shop['shop.email'] || shop['shop.phone']
          ? <>Reach us on {[shop['shop.phone'], shop['shop.email']].filter(Boolean).join(' or ')}, or through the contact page.</>
          : <>Use the contact page and we will reply. <Pending what="A direct phone number and email" /></>}
      </P>
    </PolicyPage>
  )
}
