import Photo from './Photo'
import { getShop } from '@/lib/shop'

/**
 * The Instagram invitation.
 *
 * Deliberately not an embedded feed. A real feed needs a Meta app, a token
 * that expires every sixty days and a refresh job to keep it alive, and when
 * it lapses the section goes blank on the live site with nobody watching.
 * This is the shop's own photography with a link to the account — it cannot
 * break, and nothing on it is borrowed.
 *
 * It renders only once the client has put her Instagram link into the shop
 * settings.
 */
const SHOTS = [
  ['/images/products/poshak-phoolbel-rani.webp', 'A Phool Bel poshak in rani pink'],
  ['/images/products/poshak-motikali-peacock.webp', 'A Moti Kali poshak in deep peacock'],
  ['/images/products/mukut-yellow.webp', 'A zarkan mukut in yellow'],
  ['/images/products/haar-lotus-baby-pink.webp', 'A lotus haar in light pink'],
  ['/images/products/poshak-phoolbel-mehrun.webp', 'A Phool Bel poshak in mehrun'],
  ['/images/products/poshak-motichakra-seagreen.webp', 'A Moti Chakra poshak in sea green'],
]

export default async function InstagramStrip() {
  const shop = await getShop()
  const href = shop['social.instagram']
  if (!href) return null

  return (
    <section className="field-abyss grain relative overflow-hidden border-t border-gold-500/25">
      <div className="relative mx-auto max-w-[88rem] px-5 py-20 lg:px-10">
        <div className="text-center">
          <p className="eyebrow text-gold-400">Follow along</p>
          <h2 className="mt-3 font-display text-[1.9rem] text-cream sm:text-[2.3rem]">
            Every day&rsquo;s shringar, on Instagram
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-[0.95rem] leading-relaxed text-cream/65">
            New pieces as they arrive, festival poshak before it sells out, and the small
            things that never reach the website.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
          {SHOTS.map(([src, alt]) => (
            <a key={src} href={href} target="_blank" rel="noopener noreferrer"
              className="group relative aspect-square overflow-hidden rounded-xl border border-gold-200/15">
              <Photo src={src} alt={alt} sizes="(min-width: 1024px) 13rem, 30vw"
                className="object-cover transition-transform duration-[1100ms] group-hover:scale-110" />
              <span className="absolute inset-0 bg-plum-900/0 transition-colors duration-500 group-hover:bg-plum-900/35" />
            </a>
          ))}
        </div>

        <div className="mt-10 text-center">
          <a href={href} target="_blank" rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-gold-400/55 px-8 py-3.5 text-[0.78rem] uppercase tracking-[0.18em] text-gold-200 transition hover:border-gold-400 hover:bg-cream/10">
            Visit our Instagram
          </a>
        </div>
      </div>
    </section>
  )
}
