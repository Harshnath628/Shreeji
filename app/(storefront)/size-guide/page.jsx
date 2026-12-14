import Link from 'next/link'
import { PolicyPage, H, P, UL, LI, Table } from '@/components/policy/Prose'
import { SIZES } from '@/data/catalog'

export const metadata = {
  title: 'Size guide',
  description: 'How to measure your Laddu Gopal and choose the right poshak size.',
  alternates: { canonical: '/size-guide' },
}

export default function Page() {
  return (
    <PolicyPage
      title="Finding the right size"
      lede="Poshak sizes follow the murti's height, not a chest measurement. Measure once and you will know your number for good.">
      <H>How to measure</H>
      <P>
        Stand your Laddu Gopal on a flat surface and measure from the base He sits on to the top of
        His head. Do not include the mukut, and do not include the singhasan or jhula He may be
        sitting in. That height, in inches, is what the size number follows.
      </P>

      <H>The sizes</H>
      <Table
        head={['Size', 'Height of the murti']}
        rows={SIZES.map(s => [s.label, s.inches])}
      />

      <H>If you fall between two sizes</H>
      <P>
        Choose the larger one. A poshak slightly loose can be tied to fit; one that is slightly
        small cannot be let out, and forcing it strains the stitching.
      </P>

      <H>Things that change the size you need</H>
      <UL>
        <LI>A heavily carved or wide singhasan can mean a fuller cut suits better than the number alone suggests</LI>
        <LI>Marble and brass murtis of the same height are often broader than resin ones — if yours is marble or brass and you are between sizes, go up</LI>
        <LI>Mukut are sized separately and are listed on their own product pages</LI>
      </UL>

      <H>Still unsure?</H>
      <P>
        Send us a photograph of your Laddu Gopal standing beside a ruler or a scale and we will tell
        you the size. This is the quickest way, and we would far rather answer first than exchange
        later. <Link href="/contact" className="text-plum-700 underline">Send us a photo</Link>.
      </P>

      <H>If the size is wrong when it arrives</H>
      <P>
        If we sent a different size from the one you ordered, that is our mistake and we replace it.
        If the size ordered was not the right one for your murti, our{' '}
        <Link href="/returns" className="text-plum-700 underline">returns policy</Link> explains
        where we stand — which is why this page exists.
      </P>
    </PolicyPage>
  )
}
