'use client'

import Link from 'next/link'
import { Button, Eyebrow, SectionHead } from '@/components/ui'
import {
  Bokeh, Crescent, Feather, FiligreeCorner, Halo,
  Lotus, LotusMark, LotusRule, Petals, Scallop, Stars,
} from '@/components/Motifs'
import Reveal, { useParallax } from '@/components/Reveal'
import ProductCard from '@/components/ProductCard'
import { CATEGORIES, COLOURS, OCCASIONS, SIZES } from '@/data/catalog'
import { useStore } from '@/store/StoreContext'
import Photo from '@/components/Photo'
import RatingStars from '@/components/reviews/Stars'

/**
 * `reviews` and `rating` come from the server, because they live in the
 * database and this view runs in the browser. Both are empty until real
 * customers have written something and the client has published it; the
 * sections that show them simply do not render until then.
 */
export default function Home({ reviews = [], rating = null }) {
  const { products } = useStore()
  const featured = products.slice(0, 4)
  const poshak = products.filter(p => p.category === 'poshak').slice(0, 4)

  return (
    <>
      <Hero />
      <Ribbon />
      <CategoryStrip rating={rating} products={products} />
      <Assurance />
      <ShopBySize />
      <Featured products={featured} />
      <SizeChartBanner />
      {poshak.length > 0 && (
        <Shelf
          eyebrow="Her own work"
          title="Laddu Gopal Poshak"
          intro="Velvet, mirror work and moti, in her full range of colours and in every size from 0 upward."
          href="/shop?category=poshak"
          products={poshak} />
      )}
      <ColourStory />
      <Celestial />
      <Occasions />
      <Story />
      <Reviews reviews={reviews} rating={rating} />
      <Packing />
    </>
  )
}

/* -------------------------------------------------------- category strip */
/**
 * The categories, as the first thing after the hero.
 *
 * Every one of them used to be behind a single "Shop" link, which meant a
 * visitor had to already know what the shop sold before they could find it.
 * This is the one piece of a shop's front page that reliably does work.
 */
function CategoryStrip({ rating, products }) {
  /**
   * Each tile shows the first piece actually in that category, rather than a
   * photograph chosen by hand. A hand-picked list goes stale the moment the
   * client adds a category or renames one, and a tile showing a haar above
   * the word "Bansuri" is worse than a tile showing no photograph at all.
   */
  const art = {}
  for (const p of products) {
    if (p.category && !art[p.category] && p.image) art[p.category] = p.image
  }

  return (
    <section className="field-deep grain relative border-b border-gold-500/25">
      <div className="relative mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-gold-400">Browse</p>
            <h2 className="mt-2 font-display text-[1.9rem] text-cream sm:text-[2.3rem]">
              What would you like to dress Him in?
            </h2>
          </div>
          {rating?.count > 0 && (
            <div className="shrink-0 sm:text-right">
              <span className="block font-display text-[1.6rem] leading-none text-gold-200">
                {rating.average} / 5
              </span>
              <span className="text-[0.8rem] text-cream/60">
                from {rating.count} {rating.count === 1 ? 'review' : 'reviews'}
              </span>
            </div>
          )}
        </div>

        <div className="no-scrollbar mt-10 flex gap-6 overflow-x-auto pb-2 sm:grid sm:grid-cols-3 sm:gap-7 sm:overflow-visible lg:grid-cols-6">
          {CATEGORIES.map((c, i) => (
            <Reveal key={c.slug} delay={i * 60} className="shrink-0">
              <Link href={`/shop?category=${c.slug}`} className="group block w-28 text-center sm:w-auto">
                <span className="relative mx-auto block aspect-square w-28 overflow-hidden rounded-full border border-gold-400/35 bg-plum-900/50 transition duration-500 group-hover:border-gold-400 group-hover:shadow-[0_0_34px_-6px_rgba(196,154,63,.55)] sm:w-full">
                  {art[c.slug] ? (
                    <Photo src={art[c.slug]} alt="" sizes="(min-width: 640px) 12rem, 7rem"
                      className="object-cover transition-transform duration-[1100ms] group-hover:scale-110" />
                  ) : (
                    /* Nothing in stock under this heading yet. Said plainly,
                       rather than filled with somebody else's photograph. */
                    <span className="grid h-full w-full place-items-center px-3">
                      <span className="block">
                        <LotusMark className="mx-auto h-7 w-7 opacity-40" />
                        <span className="mt-2 block text-[0.62rem] uppercase tracking-[0.14em] text-cream/40">
                          Coming soon
                        </span>
                      </span>
                    </span>
                  )}
                </span>
                <span className="mt-3 block text-[0.84rem] leading-snug text-cream/85 transition group-hover:text-gold-200">
                  {c.name}
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ a shelf */
/**
 * A row of pieces under a heading of its own. The page had exactly one of
 * these; a shop needs several, because "here is everything" is not an
 * invitation to look at anything in particular.
 */
function Shelf({ eyebrow, title, intro, href, products }) {
  return (
    <section className="field-deep grain relative border-y border-gold-500/25">
      <div className="relative mx-auto max-w-[88rem] px-5 py-20 lg:px-10">
        <Reveal>
          <SectionHead tone="dark" align="left" eyebrow={eyebrow} title={title} intro={intro} />
        </Reveal>
        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={i * 85}>
              <ProductCard product={p} onDark />
            </Reveal>
          ))}
        </div>
        <Reveal delay={150} className="mt-12">
          <Button href={href} variant="onDark">See them all</Button>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------ size chart band */
function SizeChartBanner() {
  return (
    <section className="field-abyss grain relative overflow-hidden">
      <Stars />
      <div className="relative mx-auto flex max-w-[88rem] flex-col items-center gap-7 px-5 py-16 text-center lg:flex-row lg:justify-between lg:px-10 lg:text-left">
        <div>
          <p className="eyebrow text-gold-400">Before you order</p>
          <h2 className="mt-3 font-display text-[1.9rem] leading-tight text-cream sm:text-[2.3rem]">
            Not sure of your Laddu Gopal&rsquo;s size?
          </h2>
          <p className="mt-3 max-w-xl text-[0.96rem] leading-relaxed text-cream/70">
            He is measured by number, not by inches alone. Measure Him once, and every poshak,
            mukut and haar on the site will already be the right size.
          </p>
        </div>
        <Button href="/size-guide" className="shrink-0">Open the size chart</Button>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ hero */
function Hero() {
  const [ref, at] = useParallax(1)

  return (
    <section ref={ref} className="field-lilac relative overflow-hidden">
      <Bokeh count={10} />
      <Petals count={10} />

      {/* blossoms crowding in at the corners, as on the banner */}
      <LotusMark aria-hidden className="pointer-events-none absolute -left-6 -top-4 h-20 w-32 rotate-[14deg] opacity-40 sm:h-28 sm:w-44" tone="#c7a5dc" />
      <LotusMark aria-hidden className="pointer-events-none absolute -bottom-8 left-2 hidden h-20 w-32 -rotate-[14deg] opacity-30 sm:block" tone="#d9c0e8" />
      <LotusMark aria-hidden className="pointer-events-none absolute -right-8 top-1/4 hidden h-16 w-28 rotate-[55deg] opacity-25 lg:block" tone="#c7a5dc" />

      <div className="relative mx-auto grid max-w-[88rem] items-center gap-12 px-5 py-16 lg:grid-cols-[1fr_minmax(0,34rem)] lg:gap-8 lg:px-10 lg:py-24">
        <div className="rise max-w-xl" style={at(-6)}>
          {/* ruled on both sides, the way the banner sets it */}
          <p className="eyebrow flex items-center gap-3 text-[0.62rem] text-plum-600 sm:text-[0.72rem]">
            <span className="h-px w-8 bg-gold-500/70 sm:w-12" />
            Welcome to Shri Ji Collection
            <span className="h-px w-8 flex-1 bg-gold-500/70 sm:w-12 sm:flex-none" />
          </p>

          <h1 className="mt-6 max-w-[11ch] text-balance font-display text-[2.9rem] leading-[1.06] text-plum-800 sm:text-[3.6rem] lg:text-[4.2rem]">
            Where Every{' '}
            <span className="relative inline-block whitespace-nowrap pr-12 sm:pr-16">
              <span className="shimmer-gold-deep font-accent italic">Shringar</span>
              <Feather
                aria-hidden
                className="absolute -top-3 right-0 h-14 w-14 rotate-[40deg] sm:-top-5 sm:-right-1 sm:h-[4.6rem] sm:w-[4.6rem]"
              />
            </span>{' '}
            Tells a Story.
          </h1>

          <p className="mt-7 max-w-md text-[1.02rem] leading-relaxed text-ink/80">
            A thoughtfully curated collection of beautiful Laddu Gopal poshak and traditional
            shringar accessories. From intricately designed mukuts to elegant bansuris and
            beautiful swagat haar, every piece is selected with love, devotion and an eye for
            detail.
          </p>

          {/* the tagline, boxed and flanked by lotuses */}
          <p className="mt-7 inline-flex items-center gap-3 rounded-2xl border border-gold-500/40 bg-white/40 px-5 py-2.5 font-accent text-[1.12rem] italic text-plum-700 shadow-[0_10px_30px_-22px_rgba(67,6,47,.55)] backdrop-blur-[2px] sm:gap-4 sm:px-7 sm:text-[1.45rem]">
            <LotusMark aria-hidden className="h-3 w-6 shrink-0 sm:h-4 sm:w-8" tone="#c49a3f" />
            Seva bhi, Shraddha bhi, Sundar Shringar bhi.
            <LotusMark aria-hidden className="h-3 w-6 shrink-0 sm:h-4 sm:w-8" tone="#c49a3f" />
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Button href="/shop">Explore Collection</Button>
            <Button href="/about" variant="outline">Discover Our Story</Button>
          </div>
        </div>

        {/*
          The artwork carries its own arch, bells and flowers, and its edges
          are feathered into transparency, so it needs no frame: anything
          drawn around it would only fight the painting.
        */}
        <div className="relative mx-auto w-full max-w-[21rem] sm:max-w-[26rem] lg:max-w-[34rem]">
          <Halo className="pointer-events-none absolute left-1/2 top-1/2 h-[112%] w-[112%] -translate-x-1/2 -translate-y-1/2 opacity-60" />
          <div className="levitate relative aspect-square w-full" style={at(-10)}>
            <Photo
              src="/images/hero-krishna.webp"
              alt="Laddu Gopal dressed in a lilac flowered poshak with pearl shringar and a peacock feather"
              priority fetchPriority="high"
              sizes="(min-width: 1024px) 34rem, (min-width: 640px) 26rem, 85vw"
              className="object-contain"
            />
          </div>
        </div>
      </div>

      <Scallop className="relative -mb-px block h-8 w-full" fill="#fffaf5" />
    </section>
  )
}

/* ---------------------------------------------------------------- ribbon */
function Ribbon() {
  const line = 'Seva bhi · Shraddha bhi · Sundar Shringar bhi ·'
  return (
    <div className="overflow-hidden border-y border-gold-500/25 bg-plum-900 py-3">
      <div className="marquee-track flex w-max">
        {[0, 1].map(k => (
          <span key={k} className="flex shrink-0">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="whitespace-nowrap px-6 font-accent text-[1.15rem] italic text-gold-200/90">
                {line}
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------- assurance strip */
function Assurance() {
  const items = [
    ['Hand-finished', 'Every bel and bead placed by hand'],
    ['True to size', 'Measured against each Laddu Gopal number'],
    ['Packed with care', 'Wrapped in muslin, boxed rigid'],
    ['Shipped worldwide', 'India and across the seas'],
  ]
  return (
    <section className="bg-shell">
      <div className="mx-auto grid max-w-[88rem] gap-px bg-line/60 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([t, s], i) => (
          <Reveal key={t} delay={i * 80} className="bg-shell px-7 py-9 text-center">
            <p className="font-display text-[1.08rem] text-plum-800">{t}</p>
            <p className="mt-1.5 text-[0.84rem] text-muted">{s}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ by size */
function ShopBySize() {
  return (
    <section className="mx-auto max-w-[88rem] px-5 py-24 lg:px-10">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <Reveal>
          <SectionHead align="left" eyebrow="Start here"
            title="Find His size first"
            intro="Laddu Gopal is measured by number. Pick yours once and every poshak, mukut and haar you see will already fit." />
        </Reveal>
        <Reveal delay={150}>
          <Link href="/contact" className="shrink-0 text-[0.8rem] uppercase tracking-[0.16em] text-plum-700 underline-offset-4 hover:underline">
            How to measure
          </Link>
        </Reveal>
      </div>

      <div className="no-scrollbar mt-12 flex gap-4 overflow-x-auto pb-2">
        {SIZES.map((s, i) => (
          <Reveal key={s.id} delay={i * 70} className="shrink-0">
            <Link href={`/shop?size=${s.id}`}
              className="card-lift group relative block overflow-hidden rounded-2xl border border-line bg-cream px-8 py-7 text-center transition hover:border-gold-500/60 hover:bg-cream-2">
              <FiligreeCorner className="absolute left-1.5 top-1.5 h-5 w-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="grid h-14 w-14 place-items-center rounded-full border border-gold-500/40 font-display text-xl text-plum-800 transition duration-500 group-hover:bg-shell group-hover:shadow-[0_0_22px_-4px_rgba(196,154,63,.6)]">
                {s.id}
              </span>
              <p className="mt-3 text-[0.82rem] tracking-wide text-plum-700">{s.label}</p>
              <p className="text-[0.75rem] text-muted">{s.inches}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- featured */
function Featured({ products }) {
  return (
    <section className="field-cream relative border-y border-gold-500/20">
      <div className="mx-auto max-w-[88rem] px-5 py-24 lg:px-10">
        <Reveal>
          <SectionHead eyebrow="The Shringar Edit" title="Chosen for this fortnight"
            intro="A small, changing selection — what is being dressed most in homes right now." />
        </Reveal>
        <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p, i) => (
            <Reveal key={p.id} delay={i * 90}>
              <ProductCard product={p} />
            </Reveal>
          ))}
        </div>
        <Reveal delay={150} className="mt-14 flex justify-center">
          <Button href="/shop" variant="outline">View the full collection</Button>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------- colour story */
function ColourStory() {
  const keys = ['yellow', 'green', 'sky', 'navy', 'orange', 'rani', 'saffron', 'red']
  return (
    <section className="mx-auto max-w-[88rem] px-5 py-24 lg:px-10">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <Reveal className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-[0_40px_80px_-50px_rgba(67,6,47,.5)]">
            <Photo src="/images/products/jewellery-sets.webp" alt="Beaded haar and bangle sets in eight colours"
              sizes="(min-width: 1024px) 42rem, 92vw" className="object-cover" />
          </div>
          <Lotus className="absolute -bottom-6 -left-5 h-14 w-20 drop-shadow-lg" />
        </Reveal>

        <Reveal delay={130}>
          <SectionHead align="left" eyebrow="One design, eight moods"
            title="Dress Him in the colour of the day"
            intro="Thursday yellow, Tuesday sindoori red, Janmashtami blue. Our haar and bangle sets come in a full colour range so the shringar can follow the week, the festival or simply your mood." />
          <div className="mt-8 flex flex-wrap gap-3">
            {keys.map(k => (
              <Link key={k} href={`/shop?colour=${k}`}
                className="group flex items-center gap-2.5 rounded-full border border-line bg-shell py-2 pl-2 pr-5 transition duration-500 hover:border-gold-500/60 hover:shadow-[0_8px_26px_-14px_rgba(67,6,47,.6)]">
                <span className="h-7 w-7 rounded-full border border-black/10 transition-transform duration-500 group-hover:scale-110"
                  style={{ background: COLOURS[k].hex }} />
                <span className="text-[0.84rem] text-plum-800">{COLOURS[k].label}</span>
              </Link>
            ))}
          </div>
          <Button href="/shop?category=swagat-haar" className="mt-9">Shop shringar jewellery</Button>
        </Reveal>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ celestial */
function Celestial() {
  return (
    <section className="field-night relative overflow-hidden">
      <Scallop className="block h-8 w-full rotate-180" fill="#fffaf5" />
      <Stars />
      <Crescent className="pointer-events-none absolute right-[8%] top-[12%] h-20 w-20 opacity-70 lg:h-28 lg:w-28" />

      <div className="relative mx-auto max-w-3xl px-5 py-24 text-center lg:py-28">
        <Reveal>
          <p className="eyebrow text-gold-400">Between two aartis</p>
          <h2 className="mt-6 font-display text-[2.4rem] leading-[1.15] text-cream sm:text-[3.2rem]">
            He is dressed anew<br />
            <span className="shimmer-gold">every single morning.</span>
          </h2>
          <p className="mx-auto mt-7 max-w-xl text-[1.02rem] leading-relaxed text-lilac-200/80">
            Summer cottons and winter velvets. Yellow on Thursday, red at Diwali, blue at midnight
            on Janmashtami. A whole year of small decisions, each one an act of love.
          </p>
        </Reveal>

        <Reveal delay={180} className="mt-14 flex items-end justify-center gap-10 sm:gap-16">
          {[
            ['#f2cc24', 'Morning'],
            ['#d6176b', 'Festival'],
            ['#35b6d8', 'Midnight'],
          ].map(([tone, label], i) => (
            <div key={label} className="text-center">
              <div className="levitate" style={{ animationDelay: i * 1.4 + 's', animationDuration: 8 + i + 's' }}>
                <Lotus tone={tone} className="mx-auto h-12 w-20 drop-shadow-[0_10px_18px_rgba(0,0,0,.45)] sm:h-16 sm:w-28" />
              </div>
              <p className="mt-5 text-[0.72rem] uppercase tracking-[0.22em] text-gold-200/70">{label}</p>
            </div>
          ))}
        </Reveal>

        <Reveal delay={300}>
          <p className="mt-16 font-accent text-[1.5rem] italic text-gold-200/90">
            श्रृंगार एक प्रार्थना है, जो दिखाई देती है।
          </p>
          <p className="mt-2 text-[0.82rem] tracking-wide text-lilac-200/55">
            Shringar is a prayer you can see.
          </p>
          <Button href="/collections" className="mt-10">Browse the collections</Button>
        </Reveal>
      </div>

      <Scallop className="block h-8 w-full" fill="#fffaf5" />
    </section>
  )
}

/* ---------------------------------------------------------- occasions */
function Occasions() {
  const art = {
    janmashtami: '/images/products/mukut-yellow.webp',
    diwali: '/images/products/set-kundan-red.webp',
    everyday: '/images/products/haar-lotus-baby-pink.webp',
  }
  const show = OCCASIONS.filter(o => art[o.slug])
  return (
    <section className="relative overflow-hidden bg-shell">
      <div className="relative mx-auto max-w-[88rem] px-5 py-24 lg:px-10">
        <Reveal>
          <SectionHead eyebrow="By occasion" title="Dressed for the day that matters"
            intro="Collections put together around the festivals and moments your family keeps." />
        </Reveal>
        <div className="mt-14 grid gap-7 md:grid-cols-3">
          {show.map((o, i) => (
            <Reveal key={o.slug} delay={i * 80}>
              <Link href={`/shop?occasion=${o.slug}`} className="card-lift group relative block overflow-hidden rounded-[1.8rem]">
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Photo src={art[o.slug]} alt={o.name}
                    sizes="(min-width: 768px) 25rem, 92vw"
                    className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.08]" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-plum-900/88 via-plum-900/25 to-transparent opacity-90 transition-opacity duration-700 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 p-7">
                  <p className="eyebrow text-gold-200">{o.note}</p>
                  <h3 className="mt-2 font-display text-2xl text-cream">{o.name}</h3>
                  <span className="mt-3 inline-block translate-y-1 text-[0.78rem] uppercase tracking-[0.16em] text-cream/80 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
                    Browse →
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal delay={150} className="mt-12 flex flex-wrap justify-center gap-3">
          {CATEGORIES.map(c => (
            <Link key={c.slug} href={`/shop?category=${c.slug}`}
              className="rounded-full border border-gold-500/40 bg-cream/70 px-5 py-2.5 text-[0.84rem] text-plum-800 transition duration-500 hover:border-gold-500 hover:bg-shell hover:shadow-[0_10px_26px_-16px_rgba(67,6,47,.7)]">
              {c.name}
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  )
}

/* -------------------------------------------------------------- story */
function Story() {
  return (
    <section className="field-cream border-y border-gold-500/20">
      <div className="mx-auto max-w-[88rem] px-5 py-28 lg:px-10">
        <div className="grid items-center gap-16 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="relative">
            <div className="relative aspect-square overflow-hidden rounded-[2rem] shadow-[0_50px_90px_-55px_rgba(67,6,47,.6)]">
              <Photo src="/images/products/poshak-phoolbel-rani.webp" alt="A Phool Bel poshak in rani pink, mirror flowers worked over velvet"
                sizes="(min-width: 1024px) 34rem, 92vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-7 -right-5 hidden w-52 rounded-2xl border border-gold-500/30 bg-shell p-5 shadow-xl sm:block">
              <p className="font-display text-[2rem] leading-none text-plum-800">3 yrs</p>
              <p className="mt-1 text-[0.82rem] text-muted">since this dream first took shape in the heart</p>
            </div>
          </Reveal>

          <Reveal delay={130}>
            <SectionHead align="left" eyebrow="Our story" title="A journey of faith, love and grace" />
            <div className="mt-6 space-y-4 text-[1rem] leading-relaxed text-ink/80">
              <p>
                What began as a small dream has grown into Shri Ji Collection. A journey inspired by
                devotion, creativity and the blessings of Shri Radha Rani.
              </p>
              <p>
                Dressing Laddu Gopal Ji is not just about adorning Him. It is a beautiful expression
                of love, and every ornament, every design and every little addition makes His
                shringar more special.
              </p>
              <p>
                We bring together traditional beauty and thoughtful designs to make your devotional
                moments even more meaningful. Nothing reaches the shop that we would not place on
                our own Thakur Ji.
              </p>
            </div>
            <LotusRule className="mt-8 w-44 opacity-80" />
            <Button href="/about" variant="outline" className="mt-8">Read our story</Button>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ reviews */
/**
 * Kind words, from people who actually wrote them.
 *
 * This section used to show three testimonials written as copy: invented
 * names, invented cities, invented purchases. They have been taken out. What
 * stands here now is whatever real customers have written and the client has
 * published, and when that is nothing, the section does not appear at all.
 * An empty space is honest; a fabricated one is not.
 */
function Reviews({ reviews, rating }) {
  if (!reviews?.length) return null

  return (
    <section className="field-deep grain relative overflow-hidden">
      <div className="relative mx-auto max-w-[88rem] px-5 py-24 lg:px-10">
        <Reveal>
          <SectionHead tone="dark" eyebrow="From our families" title="Kind words we keep"
            intro={rating?.count
              ? `${rating.average} out of 5, across ${rating.count} ${rating.count === 1 ? 'review' : 'reviews'}.`
              : undefined} />
        </Reveal>
        <div className="mt-14 grid gap-7 md:grid-cols-3">
          {reviews.map((r, i) => (
            <Reveal key={r.id} delay={i * 80}>
              <figure className="card-on-dark relative h-full overflow-hidden rounded-[1.5rem] p-8">
                <FiligreeCorner className="absolute right-2 top-2 h-6 w-6 rotate-90 opacity-30" />
                <RatingStars value={r.rating} />
                <blockquote className="mt-5 font-accent text-[1.22rem] italic leading-relaxed text-cream">
                  &ldquo;{r.body}&rdquo;
                </blockquote>
                <figcaption className="mt-5 border-t border-gold-200/20 pt-4 text-[0.82rem] text-cream/60">
                  <span className="text-gold-200">{r.authorName}</span>
                  {r.verified && <span className="ml-2 text-[0.72rem] uppercase tracking-[0.12em] text-gold-400">Verified buyer</span>}
                  {r.product?.title && <span className="block text-[0.76rem]">{r.product.title}</span>}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------ packing */
function Packing() {
  const steps = [
    ['01', 'Checked by hand', 'Every bead, hook and seam is looked over before it is folded.'],
    ['02', 'Wrapped in muslin', 'Soft cotton first, then tissue, so no stone catches the fabric.'],
    ['03', 'Boxed rigid', 'A firm box that survives the courier, sealed with our lotus seal.'],
    ['04', 'Tracked to your door', 'A WhatsApp message the moment it leaves us.'],
  ]
  return (
    <section className="mx-auto max-w-[88rem] px-5 py-24 lg:px-10">
      <Reveal>
        <SectionHead eyebrow="How it reaches you" title="Packed the way you would pack it" />
      </Reveal>
      <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(([n, t, d], i) => (
          <Reveal key={n} delay={i * 100} className="border-t border-gold-500/40 pt-6">
            <span className="font-display text-[0.95rem] text-gold-600">{n}</span>
            <h3 className="mt-3 font-display text-[1.2rem] text-plum-800">{t}</h3>
            <p className="mt-2 text-[0.9rem] leading-relaxed text-muted">{d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
