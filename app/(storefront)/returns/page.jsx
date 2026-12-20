import Link from 'next/link'
import { PolicyPage, H, P, UL, LI, OL, Pending } from '@/components/policy/Prose'
import { getShop } from '@/lib/shop'

export const metadata = {
  title: 'Refund policy',
  description: 'When Shri Ji Collection refunds an order, the opening video we need as proof, and how to raise a claim.',
  alternates: { canonical: '/returns' },
}

export default async function Page() {
  const shop = await getShop()

  return (
    <PolicyPage
      here="/returns"
      title="Refund policy"
      lede="We take care that every order reaches you in the best possible condition. If something arrives defective, here is how we put it right.">
      <H>What this policy covers</H>
      <P>
        Refunds are considered where the product delivered to you is defective or damaged. If what
        arrived is simply the wrong item — a different colour, size or design from the one you
        ordered — that is an exchange rather than a refund, and our{' '}
        <Link href="/exchange" className="text-plum-700 underline">exchange policy</Link> covers it.
      </P>

      <H>When to tell us</H>
      <P>
        Please raise a refund request within <strong className="font-medium text-plum-800">7 days
        of delivery</strong>. After that we may not be able to take the claim up with the courier
        on your behalf, though your statutory rights are unaffected.
      </P>

      <H>Conditions for a refund</H>
      <P>A refund request will be considered when all of the following are true:</P>
      <OL>
        <LI>The product received is defective or damaged.</LI>
        <LI>A complete, uninterrupted parcel-opening video is provided as proof.</LI>
        <LI>The defective part of the product is clearly visible in that video.</LI>
        <LI>The original product and its packaging have been kept for verification.</LI>
      </OL>

      <H>About the opening video</H>
      <P>
        This is the part customers most often miss, so please read it before you open your parcel.
      </P>
      <UL>
        <LI>Start filming <strong className="font-medium text-plum-800">before</strong> the parcel is opened — the sealed packet should be visible at the start.</LI>
        <LI>Film the whole opening in one take, without pausing or cutting.</LI>
        <LI>Show the packaging, the opening itself, and then the defect clearly and close up.</LI>
        <LI>A request without this video may not be eligible for a refund.</LI>
      </UL>
      <P>
        We ask for this because once a parcel has been opened off-camera there is no way for us or
        the courier to tell where the damage happened. The video protects you as much as it does us.
      </P>

      <H>What to send us</H>
      <UL>
        <LI>Your order ID.</LI>
        <LI>The parcel-opening video.</LI>
        <LI>A short note saying what is wrong.</LI>
      </UL>

      <H>How a claim is handled</H>
      <P>
        Every claim is reviewed and verified by us personally. Once the complaint and the video have
        been reviewed and approved, we will contact you about the refund method and tell you how
        long it will take to reach you.
      </P>

      <H>What is not covered</H>
      <P>
        Refunds are not offered for a change of mind or personal preference. Slight variation in
        colour between the photograph and the piece in your hands is normal — fabric, lighting and
        screens all differ — and is not a defect on its own.
      </P>

      <H>Raising a claim</H>
      <P>
        {shop['shop.email'] || shop['shop.phone']
          ? <>Contact us on {[shop['shop.phone'], shop['shop.email']].filter(Boolean).join(' or ')} within 7 days of delivery.</>
          : <>Use the <Link href="/contact" className="text-plum-700 underline">contact page</Link> within 7 days of delivery. <Pending what="A direct WhatsApp number and email" /></>}
      </P>

      <P>
        All of this is subject to applicable consumer protection law, and nothing here takes away
        your statutory rights.
      </P>
    </PolicyPage>
  )
}
