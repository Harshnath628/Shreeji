import Link from 'next/link'
import { PolicyPage, H, P, UL, LI, OL, Pending } from '@/components/policy/Prose'
import { getShop } from '@/lib/shop'

export const metadata = {
  title: 'Exchange and replacement policy',
  description: 'If the colour, size or design delivered differs from the one you ordered, how to arrange an exchange within 7 days.',
  alternates: { canonical: '/exchange' },
}

export default async function Page() {
  const shop = await getShop()

  return (
    <PolicyPage
      here="/exchange"
      title="Exchange and replacement"
      lede="We want every customer to receive exactly what they selected. If the parcel does not match your order, we will put it right.">
      <H>When an exchange applies</H>
      <P>
        An exchange request can be raised when the product delivered is not the product confirmed in
        your order. In practice that means one of these:
      </P>
      <OL>
        <LI>The colour delivered is different from the colour ordered.</LI>
        <LI>The size delivered is different from the size ordered.</LI>
        <LI>The design or pattern delivered is different from the one selected.</LI>
      </OL>
      <P>
        If the right item arrived but it is defective or damaged, that is a refund claim instead —
        see the <Link href="/returns" className="text-plum-700 underline">refund policy</Link>.
      </P>

      <H>Time limit</H>
      <P>
        Exchange requests must be raised within <strong className="font-medium text-plum-800">7
        days of delivery</strong>. Requests after that may not be accepted, subject to your
        statutory rights.
      </P>

      <H>What we need</H>
      <UL>
        <LI>The product unused, and kept in its original packaging.</LI>
        <LI>Your order ID.</LI>
        <LI>Clear photographs or a video showing the difference between what you ordered and what arrived.</LI>
      </UL>
      <P>All requests are checked and verified before an exchange is approved.</P>

      <H>How to request one</H>
      <P>
        {shop['shop.email'] || shop['shop.phone']
          ? <>Contact us on {[shop['shop.phone'], shop['shop.email']].filter(Boolean).join(' or ')} within 7 days of receiving your order, with your order details and the supporting photographs.</>
          : <>Use the <Link href="/contact" className="text-plum-700 underline">contact page</Link> within 7 days of receiving your order, with your order details and the supporting photographs. <Pending what="A direct WhatsApp number and email" /></>}
      </P>
      <P>We will review the request and guide you through the replacement from there.</P>

      <H>What is not covered</H>
      <P>
        An exchange is meant to correct an incorrect delivery. It does not cover a change of mind
        after the correctly ordered product has arrived, and it does not cover slight variation in
        colour caused by photography, lighting or your screen.
      </P>

      <P>
        All of this is subject to applicable consumer protection law, and nothing here takes away
        your statutory rights.
      </P>
    </PolicyPage>
  )
}
