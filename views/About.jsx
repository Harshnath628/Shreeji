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
            It began with one{' '}<br /><span className="shimmer-gold">Laddu Gopal</span> at home.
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
                <Photo src="/images/products/mukut-yellow.webp" alt=""
                  sizes="(min-width: 1024px) 28rem, 90vw" className="object-cover" />
              </div>
            </div>
          </Reveal>

          <Reveal delay={130} className="space-y-5 text-[1rem] leading-relaxed text-ink/80">
            <SectionHead align="left" title="Made by hand, chosen with shraddha" />
            <p>
              We started stitching poshak for our own Thakur Ji. Friends asked where it came from.
              Then their friends asked. The worktable grew, but the way we work did not.
            </p>
            <p>
              Velvet is cut so it falls softly at the shoulder rather than standing stiff. Pearls are
              knotted rather than glued. Bel is drawn by hand before a single stone is set, which is
              why two pieces of the same design are never quite twins.
            </p>
            <p>
              We photograph each piece ourselves, in daylight, with no colour pushed. What arrives
              should be what you saw.
            </p>
            <LotusRule className="w-44 opacity-80" />
            <Button href="/shop">See what we are making now</Button>
          </Reveal>
        </div>
      </section>

      <section className="field-cream border-y border-gold-500/20">
        <div className="mx-auto max-w-[88rem] px-5 py-20 lg:px-10">
          <SectionHead eyebrow="What we hold to" title="Four small promises" />
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ['Nothing we would not use', 'If it would not go on our own Thakur Ji, it does not ship.'],
              ['Honest photographs', 'Shot in daylight. No colour correction to flatter the fabric.'],
              ['Fair to the hands', 'The artisans who make these are paid per piece, properly.'],
              ['Answer every message', 'A real person replies on WhatsApp, usually within the hour.'],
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
