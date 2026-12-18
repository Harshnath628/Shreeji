'use client'

import { Button, SectionHead } from '@/components/ui'
import { ArchFrame, Bokeh, Halo, LotusRule, Petals, Scallop } from '@/components/Motifs'
import Reveal from '@/components/Reveal'
import Photo from '@/components/Photo'

export default function About() {
  return (
    <>
      <section className="field-lilac relative overflow-hidden border-b border-gold-500/20">
        <Bokeh />
        <Petals count={9} />
        <div className="relative mx-auto max-w-3xl px-5 py-28 text-center">
          <p className="eyebrow text-gold-700">Our story</p>
          <h1 className="mt-5 font-display text-[2.7rem] leading-tight text-plum-800 sm:text-[3.4rem]">
            A journey written by{' '}<br />
            <span className="shimmer-gold">Shri Radha Rani&rsquo;s</span> grace
          </h1>
          <p className="mt-7 font-accent text-[1.45rem] italic text-plum-700">
            Seva bhi, Shraddha bhi, Sundar Shringar bhi.
          </p>
        </div>
        <Scallop className="relative -mb-px block h-7 w-full" fill="#fffaf5" />
      </section>

      <section className="mx-auto max-w-[88rem] px-5 py-20 lg:px-10">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative mx-auto w-full max-w-md">
            <ArchFrame className="absolute inset-x-0 -top-5 mx-auto h-[112%] w-[96%] opacity-80" />
            <div className="relative mx-auto aspect-square w-[80%]">
              <Halo className="pointer-events-none absolute left-1/2 top-1/2 h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2 opacity-60" />
              <div className="levitate relative h-full w-full overflow-hidden rounded-full border-[6px] border-shell shadow-[0_40px_80px_-45px_rgba(67,6,47,.6)]">
                <Photo src="/images/products/poshak-phoolbel-rani.webp" alt=""
                  sizes="(min-width: 1024px) 28rem, 90vw" className="object-contain p-6" />
              </div>
            </div>
          </Reveal>

          <Reveal delay={130} className="space-y-5 text-[1rem] leading-relaxed text-ink/80">
            <SectionHead align="left" title="Some dreams begin quietly" />
            <p>
              Long before they find their way into the world, some dreams sit in a corner of the
              heart. Shri Ji Collection was one of those. It first took shape in mine three years
              ago.
            </p>
            <p>
              My love for Laddu Gopal Ji, dressing the Yugal Jodi in beautiful poshak and putting
              together new shringar combinations, has always been close to me. What began as a
              personal passion slowly grew into something I wanted to share. A dream that today
              has a name.
            </p>
            <p>
              Through all of it, one belief has not changed. Every new beginning, every small
              achievement and every step forward has come through the blessings of my beloved
              Shri Radha Rani.
            </p>
            <blockquote className="border-l-2 border-gold-500/60 pl-5 font-accent text-[1.2rem] italic leading-relaxed text-plum-700">
              This is Shri Ji&rsquo;s own business. I am simply an instrument, and it is Her grace
              that makes everything possible.
            </blockquote>
            <p>
              Every product we bring to you, every design we choose and every effort we make is
              guided by that same love and devotion. The journey is still growing, and I hope to
              make it more beautiful with each passing day.
            </p>
            <p className="text-plum-700">
              Thank you for being a part of this little dream.
              <span className="mt-2 block font-accent text-[1.15rem] italic">
                With love and devotion &mdash; Shri Ji Collection. Radhe Radhe!
              </span>
            </p>
            <LotusRule className="w-44 opacity-80" />
            <Button href="/shop">Explore the collection</Button>
          </Reveal>
        </div>
      </section>

      <section className="field-cream border-y border-gold-500/20">
        <div className="mx-auto max-w-[88rem] px-5 py-20 lg:px-10">
          <SectionHead eyebrow="What we hold to" title="Our promise" />
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Carefully selected designs', 'Nothing reaches the shop that we would not place on our own Thakur Ji.'],
              ['Attention to detail', 'Every piece is checked by hand before it is packed and sent to you.'],
              ['Traditional beauty', 'Classic shringar, finished gracefully, without losing what makes it traditional.'],
              ['Chosen with devotion', 'Each product is picked with love, because this is seva before it is business.'],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 100} className="border-t border-gold-500/40 pt-6">
                <h3 className="font-display text-[1.15rem] text-plum-800">{t}</h3>
                <p className="mt-2 text-[0.9rem] leading-relaxed text-muted">{d}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
