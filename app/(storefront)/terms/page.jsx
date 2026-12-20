import { PolicyPage, H, P } from '@/components/policy/Prose'

export const metadata = {
  title: 'Terms & Conditions',
  description: 'The terms you agree to when you place an order with Shri Ji Collection.',
  alternates: { canonical: '/terms' },
}

/**
 * The client's own terms, and only those.
 *
 * This page used to carry eleven sections. Six of them -- who we are, stock,
 * handmade pieces, photographs and content, our responsibility, and a
 * governing-law clause -- were written here before she sent her copy, and
 * two more said considerably more than hers do: a limitation of liability
 * and a jurisdiction clause are not boilerplate, they are terms, and terms
 * are the shop's to set, not ours to draft. Her five sections are below, in
 * her order and in her words.
 *
 * Nothing here is generated from the shop settings any more either, so there
 * is no "to be published" placeholder on a page a customer is agreeing to.
 */
export default function Page() {
  return (
    <PolicyPage
      here="/terms"
      title="Terms & Conditions"
      lede="Please read these carefully before placing an order.">
      <H>Terms of Service</H>
      <P>
        Welcome to Shri Ji Collection. By accessing or purchasing from our website, you agree to the
        terms and conditions mentioned below. Please read them carefully before placing an order.
      </P>

      <H>Product Information</H>
      <P>
        We make every effort to display product photographs, colours, designs and descriptions as
        accurately as possible. However, slight variations in colour may occur due to lighting,
        photography or individual screen settings.
      </P>

      <H>Product Availability</H>
      <P>
        All products are subject to availability. In case an ordered product becomes unavailable,
        our team will contact the customer regarding the next steps.
      </P>

      <H>Pricing and Orders</H>
      <P>
        All product prices are displayed on the website. Orders are considered confirmed once the
        applicable order confirmation is received.
      </P>

      <H>Customer Responsibility</H>
      <P>
        Customers are requested to carefully check the product description, colour, size and other
        specifications before placing an order.
      </P>

      <H>Policy Agreement</H>
      <P>
        By placing an order, customers acknowledge that they have read and agreed to our{' '}
        <a href="/shipping" className="text-plum-700 underline">shipping</a>,{' '}
        <a href="/exchange" className="text-plum-700 underline">exchange</a> and{' '}
        <a href="/returns" className="text-plum-700 underline">refund</a> policies.
      </P>
    </PolicyPage>
  )
}
