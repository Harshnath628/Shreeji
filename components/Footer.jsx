import Image from 'next/image'
import Link from 'next/link'
import NewsletterForm from './NewsletterForm'
import { CATEGORIES } from '@/data/catalog'
import { LotusRule } from './Motifs'
import { getShop, socialLinks } from '@/lib/shop'

export default async function Footer() {
  const shop = await getShop()
  const socials = socialLinks(shop)

  return (
    <footer className="mt-24 border-t border-gold-500/25 field-cream">
      <div className="mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Image src="/images/logo-full.png" alt="Shri Ji Collection"
              width={620} height={653} sizes="137px" className="h-36 w-auto" />
            <p className="mt-4 max-w-xs text-[0.9rem] leading-relaxed text-muted">
              Beautiful poshak and traditional shringar for Laddu Gopal Ji — chosen with love,
              packed as carefully as you would pack it yourself.
            </p>
          </div>

          <FooterCol title="Shop">
            {CATEGORIES.map(c => (
              <FooterLink key={c.slug} href={`/shop?category=${c.slug}`}>{c.name}</FooterLink>
            ))}
            <FooterLink href="/shop?sort=new">New arrivals</FooterLink>
          </FooterCol>

          <FooterCol title="Help">
            <FooterLink href="/contact">Contact us</FooterLink>
            <FooterLink href="/size-guide">Size guide</FooterLink>
            <FooterLink href="/shipping">Shipping &amp; delivery</FooterLink>
            <FooterLink href="/exchange">Exchange policy</FooterLink>
            <FooterLink href="/returns">Refund policy</FooterLink>
            <FooterLink href="/track">Track your order</FooterLink>
            <FooterLink href="/contact?topic=Bulk+or+wholesale">Bulk &amp; wholesale</FooterLink>
          </FooterCol>

          <div>
            <h3 className="eyebrow text-gold-700">Stay in touch</h3>
            <p className="mt-4 text-[0.9rem] leading-relaxed text-muted">
              New shringar, festival collections and seva reminders — straight to WhatsApp.
            </p>
            <NewsletterForm />
            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-3">
                {socials.map(s => (
                  <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer"
                    className="rounded-full border border-line px-4 py-2 text-[0.72rem] tracking-wide text-plum-700 transition hover:border-gold-500/60 hover:bg-shell">
                    {s.name}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <LotusRule className="mx-auto mt-14 w-44 opacity-70" />

        <p className="mt-6 text-center font-accent text-[1.05rem] italic text-plum-700">
          Seva bhi, Shraddha bhi, Sundar Shringar bhi.
        </p>
        <p className="mt-2 text-center text-[0.8rem] text-muted">
          Made with love, guided by devotion. &nbsp;Radhe Radhe!
        </p>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-[0.78rem] text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} {shop['shop.legalName'] || 'Shri Ji Collection'}. All rights reserved.</p>
          <p className="flex flex-wrap justify-center gap-5">
            <Link href="/privacy" className="hover:text-plum-700">Privacy</Link>
            <Link href="/terms" className="hover:text-plum-700">Terms</Link>
            <Link href="/admin" className="hover:text-plum-700">Shop manager</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, children }) {
  return (
    <div>
      <h3 className="eyebrow text-gold-700">{title}</h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  )
}
function FooterLink({ href, children }) {
  return (
    <li>
      <Link href={href} className="text-[0.9rem] text-ink/75 transition hover:text-plum-700">{children}</Link>
    </li>
  )
}
