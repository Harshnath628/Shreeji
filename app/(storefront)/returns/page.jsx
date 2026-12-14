import { PolicyPage, H, P, UL, LI, OL, Pending } from '@/components/policy/Prose'
import { getShop } from '@/lib/shop'

export const metadata = {
  title: 'Returns and exchange',
  description: 'When Shreeji Collection will replace or refund an order, and how to arrange it.',
  alternates: { canonical: '/returns' },
}

export default async function Page() {
  const shop = await getShop()
  const reach = [shop['shop.whatsapp'], shop['shop.email']].filter(Boolean).join(' or ')

  return (
    <PolicyPage
      title="Returns and exchange"
      lede="Every piece is checked before it is packed. If something is not right, we would much rather fix it than argue about it.">
      <H>Tell us within 48 hours</H>
      <P>
        If something is wrong with your order, tell us within 48 hours of delivery and send
        photographs{reach ? <> to {reach}</> : <> through the contact page</>}. Photographs settle
        almost every question immediately, so please send them with your first message.
      </P>

      <H>We will replace or refund</H>
      <UL>
        <LI>An item that arrived damaged, or with a fault in the making</LI>
        <LI>The wrong item, or the wrong size, sent by us</LI>
        <LI>An item missing from the parcel</LI>
      </UL>

      <H>We cannot take back</H>
      <UL>
        <LI>An item that has been used, or whose packing has been opened, where there is nothing wrong with it</LI>
        <LI>A size chosen incorrectly, where the size we sent is the size you ordered — please measure and check the size guide first</LI>
        <LI>Small differences in colour between the photograph and the item. Screens vary, and cloth dyed in different lots varies a little</LI>
        <LI>Made-to-order and customised pieces</LI>
        <LI>Anything raised more than 7 days after delivery</LI>
      </UL>

      <H>How a return works</H>
      <OL>
        <li className="text-[0.97rem] leading-[1.7] text-ink/80">Message us with your order number and photographs.</li>
        <li className="text-[0.97rem] leading-[1.7] text-ink/80">We reply within 24 hours and either arrange a pickup or ask you to post it back.</li>
        <li className="text-[0.97rem] leading-[1.7] text-ink/80">Send the item unused, in its original packing, with every part included.</li>
        <li className="text-[0.97rem] leading-[1.7] text-ink/80">Once it reaches us and has been checked, we refund you or send the replacement.</li>
      </OL>

      <H>Refunds</H>
      <P>
        Refunds are made within 5 to 7 working days of the item reaching us. For an order paid by
        cash on delivery we refund by UPI or bank transfer to an account you give us. Delivery
        charges are refunded only where the fault was ours.
      </P>

      <H>Cancelling an order</H>
      <P>
        You can cancel at no cost any time before the order is dispatched — tell us as soon as you
        can. Once it has been dispatched it cannot be cancelled, and the returns process above
        applies instead.
      </P>

      <H>A request</H>
      <P>
        These are pieces for seva, and we pack them as carefully as we would pack our own. If
        something has gone wrong, please talk to us before anything else. We have never wanted a
        customer to feel they were fighting a rule.
      </P>
      {!reach && <P><Pending what="A direct WhatsApp number and email for returns" /></P>}
    </PolicyPage>
  )
}
