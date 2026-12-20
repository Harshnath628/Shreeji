'use client'

import Link from 'next/link'
import { SectionHead } from '@/components/ui'
import { CATEGORIES, OCCASIONS } from '@/data/catalog'
import { useStore } from '@/store/StoreContext'
import { Bokeh, Petals, Scallop } from '@/components/Motifs'
import Reveal from '@/components/Reveal'
import Photo from '@/components/Photo'

const art = {
  poshak: '/images/products/poshak-rani.webp',
  mukut: '/images/products/mukut-yellow.webp',
  jewellery: '/images/products/jewellery-sets.webp',
  bedding: '/images/products/poshak-motikali-seagreen.webp',
  essentials: '/images/products/mukut-yellow.webp',
  gifting: '/images/products/poshak-phoolbel-rani.webp',
}

export default function Collections() {
  const { products } = useStore()
  return (
    <>
      <header className="field-lilac relative overflow-hidden border-b border-gold-500/20">
        <Bokeh count={9} />
        <Petals count={8} />
        <div className="relative mx-auto max-w-[88rem] px-5 py-20 lg:px-10">
          <p className="eyebrow text-gold-700">Collections</p>
          <h1 className="mt-3 font-display text-[2.6rem] text-plum-800 sm:text-[3.2rem]">Everything His seva asks for</h1>
          <p className="mt-4 max-w-xl text-[1rem] text-ink/75">
            Browse by what you are dressing, or by the day you are dressing Him for.
          </p>
        </div>
        <Scallop className="relative -mb-px block h-6 w-full" fill="#fffaf5" />
      </header>

      <section className="mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((c, i) => {
            const inCat = products.filter(p => p.category === c.slug)
            const n = inCat.length
            const img = inCat[0]?.image || art[c.slug]
            return (
              <Reveal key={c.slug} delay={(n % 3) * 90}>
              <Link href={`/shop?category=${c.slug}`} className="card-lift group block overflow-hidden rounded-[1.8rem] border border-line bg-cream">
                <div className="relative aspect-[5/4] overflow-hidden">
                  <Photo src={img} alt={c.name} priority={i < 2}
                    sizes="(min-width: 1024px) 28rem, (min-width: 640px) 45vw, 92vw"
                    className="object-cover transition-transform duration-[900ms] group-hover:scale-105" />
                </div>
                <div className="p-7">
                  <div className="flex items-baseline justify-between">
                    <h2 className="font-display text-[1.4rem] text-plum-800">{c.name}</h2>
                    <span className="text-[0.76rem] text-muted">{n} {n === 1 ? 'piece' : 'pieces'}</span>
                  </div>
                  <p className="mt-2 text-[0.9rem] leading-relaxed text-muted">{c.blurb}</p>
                </div>
              </Link>
              </Reveal>
            )
          })}
        </div>
      </section>

      <section className="field-cream border-y border-gold-500/20">
        <div className="mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
          <SectionHead align="left" eyebrow="By occasion" title="For the days you keep" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {OCCASIONS.map(o => (
              <Link key={o.slug} href={`/shop?occasion=${o.slug}`}
                className="group flex items-center justify-between rounded-2xl border border-gold-500/30 bg-shell px-7 py-6 transition hover:border-gold-500/70">
                <div>
                  <h3 className="font-display text-[1.2rem] text-plum-800">{o.name}</h3>
                  <p className="mt-1 text-[0.84rem] text-muted">{o.note}</p>
                </div>
                <span className="text-gold-600 transition-transform group-hover:translate-x-1">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
