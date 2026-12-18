import Image from 'next/image'
import Link from 'next/link'
import NewsletterForm from './NewsletterForm'
import { CATEGORIES } from '@/data/catalog'
import { LotusRule } from './Motifs'
import { getShop, socialLinks, whatsappLink } from '@/lib/shop'

/**
 * The footer is the darkest thing on the site.
 *
 * It used to be cream, which meant the page simply stopped: there was no
 * edge at the bottom, only the paper running out. A deep ground here gives
 * the whole page a floor to stand on, and it is where the gold reads best.
 */
export default async function Footer() {
  const shop = await getShop()
  const socials = socialLinks(shop)
  const wa = whatsappLink(shop, 'Radhe Radhe! I have a question about an order.')

  return (
    <footer className="field-abyss grain relative mt-24 border-t border-gold-500/30">
      <div className="relative mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Image src="/images/logo-full.png" alt="Shri Ji Collection"
              width={620} height={653} sizes="137px" className="h-36 w-auto" />
            <p className="mt-4 max-w-xs text-[0.9rem] leading-relaxed text-cream/65">
              Beautiful poshak and traditional shringar for Laddu Gopal Ji — chosen with love,
              packed as carefully as you would pack it yourself.
            </p>
          </div>

          {/*
            * Grouped the way the menu groups them -- dress, then ornament --
            * so the two places that list the shop agree with each other.
            */}
          <FooterCol title="Shop">
            <FooterSub>Dress</FooterSub>
            <FooterLink href="/shop?category=poshak">Laddu Gopal poshak</FooterLink>
            <FooterSub>Ornament &amp; shringar</FooterSub>
            {CATEGORIES.filter(c => c.slug !== 'poshak').map(c => (
              <FooterLink key={c.slug} href={`/shop?category=${c.slug}`}>{c.name}</FooterLink>
            ))}
            <FooterSub>More</FooterSub>
            <FooterLink href="/shop?sort=new">New arrivals</FooterLink>
            <FooterLink href="/shop">Everything in the shop</FooterLink>
          </FooterCol>

          {/*
            * The size chart lives here, with the other things a visitor looks
            * up once. It used to sit in the top navigation beside the
            * categories, where it took a slot from something somebody came to
            * buy; the people who need it are the people already reading the
            * help links.
            */}
          <FooterCol title="Help &amp; account">
            <FooterLink href="/size-guide">Laddu Gopal size chart</FooterLink>
            <FooterLink href="/account">My account</FooterLink>
            <FooterLink href="/account/orders">My orders</FooterLink>
            <FooterLink href="/track">Track your order</FooterLink>
            <FooterLink href="/contact">Contact us</FooterLink>
            <FooterLink href="/shipping">Shipping &amp; delivery</FooterLink>
            <FooterLink href="/exchange">Exchange policy</FooterLink>
            <FooterLink href="/returns">Refund policy</FooterLink>
            <FooterLink href="/terms">Terms &amp; conditions</FooterLink>
            <FooterLink href="/contact?topic=Bulk+or+wholesale">Bulk &amp; wholesale</FooterLink>
          </FooterCol>

          <div>
            <h3 className="eyebrow text-gold-400">Stay in touch</h3>
            <p className="mt-4 text-[0.9rem] leading-relaxed text-cream/65">
              New shringar, festival collections and seva reminders — straight to WhatsApp.
            </p>
            <NewsletterForm onDark />
            {(socials.length > 0 || wa) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {socials.map(s => (
                  <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer"
                    className="rounded-full border border-gold-200/25 px-4 py-2 text-[0.72rem] tracking-wide text-cream/80 transition hover:border-gold-400/70 hover:text-cream">
                    {s.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/*
          * What the shop takes. Written out rather than shown as card logos:
          * the marks belong to the networks, and a row of borrowed logos on
          * a small shop's footer is a liability for a decoration.
          */}
        <div className="mt-14 flex flex-wrap items-center justify-center gap-2.5">
          <span className="eyebrow mr-2 text-gold-400/80">We accept</span>
          {['UPI', 'Cards', 'Net banking', 'Wallets', 'Cash on delivery'].map(m => (
            <span key={m}
              className="rounded-full border border-gold-200/20 bg-cream/5 px-3.5 py-1.5 text-[0.72rem] tracking-wide text-cream/70">
              {m}
            </span>
          ))}
        </div>

        <LotusRule className="mx-auto mt-12 w-44 opacity-60" />

        <p className="mt-6 text-center font-accent text-[1.15rem] italic text-gold-200">
          Seva bhi, Shraddha bhi, Sundar Shringar bhi.
        </p>
        <p className="mt-2 text-center text-[0.8rem] text-cream/55">
          Made with love, guided by devotion. &nbsp;Radhe Radhe!
        </p>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-gold-200/12 pt-7 text-[0.78rem] text-cream/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {shop['shop.legalName'] || 'Shri Ji Collection'}. All rights reserved.</p>
          <p className="flex flex-wrap justify-center gap-5">
            <Link href="/privacy" className="transition hover:text-gold-200">Privacy</Link>
            <Link href="/terms" className="transition hover:text-gold-200">Terms</Link>
            <Link href="/admin" className="transition hover:text-gold-200">Shop manager</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, children }) {
  return (
    <div>
      <h3 className="eyebrow text-gold-400">{title}</h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  )
}

/** A sub-heading inside a footer column, for the groups within it. */
function FooterSub({ children }) {
  return (
    <li className="pt-2 first:pt-0">
      <h4 className="text-[0.72rem] uppercase tracking-[0.16em] text-cream/40">{children}</h4>
    </li>
  )
}

function FooterLink({ href, children }) {
  return (
    <li>
      <Link href={href} className="text-[0.9rem] text-cream/70 transition hover:text-gold-200">{children}</Link>
    </li>
  )
}
