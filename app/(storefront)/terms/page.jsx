import { PolicyPage, H, P, Pending } from '@/components/policy/Prose'
import { getShop } from '@/lib/shop'

export const metadata = {
  title: 'Terms of service',
  description: 'The terms you agree to when you place an order with Shri Ji Collection.',
  alternates: { canonical: '/terms' },
}

export default async function Page() {
  const shop = await getShop()
  const name = shop['shop.legalName'] || shop['shop.tradingName']

  return (
    <PolicyPage
      title="Terms of service"
      lede="The terms your order is placed under. We have tried to write them in plain words.">
      <H>Who we are</H>
      <P>
        This website is run by {name}
        {shop['shop.address'] ? <>, {shop['shop.address']}</> : null}
        {shop['shop.gstin'] ? <>, GSTIN {shop['shop.gstin']}</> : null}.
        {' '}By placing an order you agree to these terms.
        {!shop['shop.legalName'] && <> <Pending what="Full legal name, registered address and GSTIN" /></>}
      </P>

      <H>Product information</H>
      <P>
        We make every effort to show photographs, colours, designs and descriptions as accurately as
        we can. Slight variation in colour can still happen — fabric takes light differently, and no
        two screens render a shade the same way. A small difference of that kind is not a fault.
      </P>

      <H>Prices</H>
      <P>
        All prices are in Indian Rupees and include GST where it applies. We may change a price at
        any time, but never after you have placed an order. The total shown at checkout — items,
        delivery and any cash on delivery fee — is the whole amount you pay.
      </P>

      <H>Orders</H>
      <P>
        Your order is an offer to buy, and it is accepted when we confirm dispatch. We may decline
        an order if an item is out of stock, if a price or description was wrong, or if we cannot
        deliver to your address. If that happens you are told at once and you pay nothing.
      </P>

      <H>Stock</H>
      <P>
        Many pieces are made by hand in small numbers. Occasionally an item sells out between your
        order and our packing it. We will tell you immediately and offer a replacement or cancel the
        order in full.
      </P>

      <H>Handmade pieces</H>
      <P>
        Items are made by hand. Small differences in stitching, bead placement and shade are normal
        and are not faults. Where a difference is more than small, our <a href="/returns" className="text-plum-700 underline">refund policy</a> applies.
      </P>

      <H>Photographs and content</H>
      <P>
        The photographs, words and designs on this website belong to {name} and may not be copied or
        used elsewhere without written permission.
      </P>

      <H>Your part</H>
      <P>
        Please check the description, colour, size and other details of a piece before you place the
        order. Sizes in particular are worth a second look — the{' '}
        <a href="/size-guide" className="text-plum-700 underline">size guide</a> explains how to
        measure your Laddu Gopal Ji.
      </P>

      <H>The other policies</H>
      <P>
        Placing an order means you have read and agreed to our{' '}
        <a href="/shipping" className="text-plum-700 underline">shipping</a>,{' '}
        <a href="/exchange" className="text-plum-700 underline">exchange</a> and{' '}
        <a href="/returns" className="text-plum-700 underline">refund</a> policies. They sit
        alongside these terms rather than replacing them.
      </P>

      <H>Our responsibility</H>
      <P>
        Our responsibility for any order is limited to the amount you paid for it.
      </P>

      <H>Disputes</H>
      <P>
        These terms are governed by Indian law
        {shop['shop.jurisdiction']
          ? <>, and disputes come under the courts of {shop['shop.jurisdiction']}</>
          : null}.
        {!shop['shop.jurisdiction'] && <> <Pending what="The city whose courts have jurisdiction" /></>}
      </P>
    </PolicyPage>
  )
}
