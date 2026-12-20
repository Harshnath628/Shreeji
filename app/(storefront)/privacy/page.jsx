import { PolicyPage, H, P, UL, LI, Pending } from '@/components/policy/Prose'
import { getShop } from '@/lib/shop'

export const metadata = {
  title: 'Privacy policy',
  description: 'What Shri Ji Collection collects about you, who sees it, and how to have it removed.',
  alternates: { canonical: '/privacy' },
}

export default async function Page() {
  const shop = await getShop()
  const name = shop['shop.legalName'] || shop['shop.tradingName']
  const email = shop['shop.email']

  return (
    <PolicyPage
      here="/privacy"
      title="Privacy policy"
      lede="What we ask you for, why we need it, and what we will never do with it.">
      <H>What we collect</H>
      <P>
        Your name, delivery address, phone number and, if you give one, your email address. We ask
        for these so we can send you your order and talk to you about it. Nothing on this site asks
        you for anything we do not need for that.
      </P>
      <P>
        Your basket is kept in your own browser, not on our server, until you place an order.
      </P>

      <H>Payments</H>
      <P>
        We never see or store card, UPI or bank details. Orders on this site are paid in cash to the
        courier on delivery. If online payment is added later, it will be handled by a certified
        payment provider whose own privacy policy covers that part of the transaction, and this page
        will be updated before it goes live.
      </P>

      <H>Who else sees your details</H>
      <UL>
        <LI>The courier who brings you the parcel — your name, address and phone number, because they cannot deliver without them</LI>
        <LI>Our hosting and database providers, who run this website and store its data on our behalf</LI>
      </UL>
      <P>
        Nobody else. We do not sell, rent, trade or share your details with anyone for marketing,
        and we never will.
      </P>

      <H>Messages from us</H>
      <P>
        Messages about an order you placed — confirmation, dispatch, a question about your size —
        are part of the order itself. Messages about new collections go only to people who asked for
        them, and you can stop them at any time by replying or by writing to us.
      </P>

      <H>Cookies</H>
      <P>
        This site uses only what it needs to work: your basket and, in the shop manager, a sign-in
        session. We do not use advertising cookies and we do not track you across other websites.
      </P>

      <H>How long we keep it</H>
      <P>
        Order records are kept for 8 years, because tax rules require it. Anything else is deleted
        when you ask us to delete it.
      </P>

      <H>Your choices</H>
      <P>
        You can ask to see what we hold about you, to correct it, or to have it deleted.{' '}
        {email
          ? <>Write to {email} and we will reply within 30 days.</>
          : <>Use the contact page and we will reply within 30 days. <Pending what="A direct email for privacy requests" /></>}
      </P>

      <H>Who we are</H>
      <P>
        {name}
        {shop['shop.address'] ? <>, {shop['shop.address']}</> : null}
        {!shop['shop.legalName'] && <> — <Pending what="Full legal name and registered address" /></>}
      </P>
    </PolicyPage>
  )
}
