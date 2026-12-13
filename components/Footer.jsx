'use client'

import Link from 'next/link'
import { CATEGORIES } from '@/data/catalog'
import { LotusRule } from './Motifs'

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-gold-500/25 field-cream">
      <div className="mx-auto max-w-[88rem] px-5 py-16 lg:px-10">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <img src="/images/logo-full.png" alt="Shreeji Collection" className="h-36 w-auto" />
            <p className="mt-4 max-w-xs text-[0.9rem] leading-relaxed text-muted">
              Poshak, mukut and shringar for Laddu Gopal — made by hand, chosen with shraddha,
              packed as carefully as you would pack it yourself.
            </p>
          </div>

          <FooterCol title="Shop">
            {CATEGORIES.map(c => (
              <FooterLink key={c.slug} href={`/shop?category=${c.slug}`}>{c.name}</FooterLink>
            ))}
          </FooterCol>

          <FooterCol title="Help">
            <FooterLink href="/contact">Contact us</FooterLink>
            <FooterLink href="/contact">Size guide</FooterLink>
            <FooterLink href="/contact">Shipping & delivery</FooterLink>
            <FooterLink href="/contact">Returns & exchange</FooterLink>
            <FooterLink href="/contact">Bulk & wholesale</FooterLink>
          </FooterCol>

          <div>
            <h3 className="eyebrow text-gold-700">Stay in touch</h3>
            <p className="mt-4 text-[0.9rem] leading-relaxed text-muted">
              New shringar, festival collections and seva reminders — straight to WhatsApp.
            </p>
            <form className="mt-5 flex overflow-hidden rounded-full border border-gold-500/40 bg-shell"
              onSubmit={e => e.preventDefault()}>
              <input type="tel" placeholder="WhatsApp number"
                className="w-full bg-transparent px-5 py-3 text-sm outline-none placeholder:text-muted/70" />
              <button className="btn-gold shrink-0 px-5 text-[0.7rem] uppercase tracking-[0.16em] text-white">Join</button>
            </form>
            <div className="mt-6 flex gap-3">
              {['Instagram', 'WhatsApp', 'YouTube'].map(s => (
                <a key={s} href="#" className="rounded-full border border-line px-4 py-2 text-[0.72rem] tracking-wide text-plum-700 transition hover:border-gold-500/60 hover:bg-shell">
                  {s}
                </a>
              ))}
            </div>
          </div>
        </div>

        <LotusRule className="mx-auto mt-14 w-44 opacity-70" />

        <div className="mt-8 flex flex-col items-center justify-between gap-3 text-[0.78rem] text-muted sm:flex-row">
          <p>© {new Date().getFullYear()} Shreeji Collection. All rights reserved.</p>
          <p className="flex gap-5">
            <Link href="/contact" className="hover:text-plum-700">Privacy</Link>
            <Link href="/contact" className="hover:text-plum-700">Terms</Link>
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
