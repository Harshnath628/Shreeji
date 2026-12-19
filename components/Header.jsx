'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { CATEGORIES } from '@/data/catalog'
import { useStore } from '@/store/StoreContext'
import SearchBox from './SearchBox'

/**
 * The navigation.
 *
 * Every category used to live behind a single "Shop" link, so a visitor who
 * wanted a bansuri had to guess that the shop sold one. The categories are
 * in the menu itself now.
 *
 * They are grouped the way the shop itself talks about them: what He wears,
 * and what He is adorned with. "Collections" is gone -- it was a second door
 * into the same shop, and a visitor who clicked it landed on a page of links
 * to the categories that are now one click away in this bar. The size chart
 * is gone from here too: it answers a question somebody asks once, so it
 * belongs with the other help links at the foot of the page, not beside the
 * things they came to buy.
 */
const CAT = Object.fromEntries(CATEGORIES.map(c => [c.slug, c]))
const ORNAMENTS = ['zarkan-mukut', 'mukut-pagdi', 'mor-pankhi', 'swagat-haar', 'bansuri']

const NAV = [
  { href: '/shop?category=poshak', label: 'Dress' },
  {
    label: 'Ornament',
    href: '/shop',
    items: [
      ...ORNAMENTS
        .filter(slug => CAT[slug])
        .map(slug => ({ href: `/shop?category=${slug}`, label: CAT[slug].name })),
      { href: '/shop', label: 'Everything in the shop', rule: true },
    ],
  },
  { href: '/shop?sort=new', label: 'New Arrivals' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
  { href: '/terms', label: 'Terms & Conditions' },
]

function isActive(href, pathname) {
  if (href.includes('?')) return false
  return href === '/' ? pathname === '/' : pathname.startsWith(href)
}

function Icon({ d, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"
      strokeLinecap="round" strokeLinejoin="round" className={`h-[1.15rem] w-[1.15rem] ${className}`}>
      {d}
    </svg>
  )
}

export default function Header() {
  const { count, setCartOpen, wishlist, rules } = useStore()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [searching, setSearching] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <>
      {/*
        * The top strip is the first dark thing on the page. It was cream on
        * cream before, which made the masthead and the announcement read as
        * one pale block; now there is a line across the top of the site.
        */}
      <div className="field-abyss border-b border-gold-500/30 py-2.5 text-center">
        <p className="px-4 font-accent text-[0.95rem] italic text-gold-200">
          {rules.freeAbovePaise > 0
            ? <>Free shipping across India above &#8377;{(rules.freeAbovePaise / 100).toLocaleString('en-IN')}</>
            : <>Free shipping on every order</>}
          <span className="mx-2 text-gold-500/60">·</span>
          <span className="text-cream/80">Dispatched within 24 hours</span>
          <span className="mx-2 hidden text-gold-500/60 sm:inline">&middot;</span>
          <span className="hidden text-cream/80 sm:inline">Handpicked shringar for Laddu Gopal Ji</span>
        </p>
      </div>

      <header className={`sticky top-0 z-40 border-b transition-all duration-500 ${
        scrolled ? 'border-gold-500/35 bg-shell/95 backdrop-blur-md shadow-[0_10px_34px_-20px_rgba(39,18,31,.6)]'
                 : 'border-gold-500/15 bg-cream/85 backdrop-blur-sm'}`}>
        <div className="mx-auto flex h-20 max-w-[88rem] items-center gap-6 px-5 lg:px-10">
          <Link href="/" className="group shrink-0" aria-label="Shri Ji Collection — home">
            <Image src="/images/logo-mark.png" alt="Shri Ji Collection"
              width={341} height={320} priority sizes="68px"
              className={`w-auto transition-all duration-500 group-hover:drop-shadow-[0_4px_14px_rgba(196,154,63,.45)] ${
                scrolled ? 'h-12' : 'h-16'}`} />
          </Link>

          <nav className="mx-auto hidden items-center gap-5 lg:flex xl:gap-7">
            {NAV.map(n => n.items
              ? <Dropdown key={n.label} nav={n} pathname={pathname} />
              : <TopLink key={n.label} href={n.href} active={isActive(n.href, pathname)}>{n.label}</TopLink>)}
          </nav>

          <div className="ml-auto flex items-center gap-1 text-plum-800 lg:gap-2">
            <button onClick={() => setSearching(v => !v)} aria-expanded={searching}
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-lilac-100" aria-label="Search">
              <Icon d={<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.2-3.2" /></>} />
            </button>
            <Link href="/shop" className="relative hidden h-10 w-10 place-items-center rounded-full transition hover:bg-lilac-100 sm:grid" aria-label="Wishlist">
              <Icon d={<path d="M12 20s-7-4.3-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.7-7 9-7 9Z" />} />
              {wishlist.length > 0 && <Badge n={wishlist.length} />}
            </Link>
            <Link href="/account" className="hidden h-10 w-10 place-items-center rounded-full transition hover:bg-lilac-100 sm:grid" aria-label="Your account">
              <Icon d={<><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5" /></>} />
            </Link>
            <button onClick={() => setCartOpen(true)}
              className="relative grid h-10 w-10 place-items-center rounded-full transition hover:bg-lilac-100" aria-label="Cart">
              <Icon d={<><path d="M6 8h12l-1 12H7L6 8Z" /><path d="M9.5 8V6.5a2.5 2.5 0 0 1 5 0V8" /></>} />
              {count > 0 && <Badge n={count} />}
            </button>
            <button onClick={() => setOpen(o => !o)}
              className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-lilac-100 lg:hidden" aria-label="Menu">
              <Icon d={open ? <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></> : <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>} />
            </button>
          </div>
        </div>

        {searching && (
          <div className="border-t border-gold-500/25 bg-shell px-5 py-4">
            <div className="mx-auto max-w-xl">
              <SearchBox autoFocus onDone={() => setSearching(false)} />
            </div>
          </div>
        )}

        {open && (
          <nav className="max-h-[70vh] overflow-y-auto border-t border-gold-500/25 bg-shell px-5 py-4 lg:hidden">
            {NAV.map(n => (
              <div key={n.label}>
                <Link href={n.href}
                  className="block border-b border-line/60 py-3 text-[0.95rem] font-medium text-plum-800">
                  {n.label}
                </Link>
                {n.items && (
                  <div className="border-b border-line/60 py-1 pl-4">
                    {n.items.filter(i => !i.rule).map(i => (
                      <Link key={i.href} href={i.href}
                        className="block py-2 text-[0.88rem] text-ink/70">
                        {i.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
            <Link href="/" className="block border-b border-line/60 py-3 text-[0.95rem] text-plum-800">
              Home
            </Link>
            <Link href="/account" className="block border-b border-line/60 py-3 text-[0.95rem] text-plum-800">
              My account
            </Link>
            <Link href="/track" className="block py-3 text-[0.95rem] text-plum-800">
              Track your order
            </Link>
          </nav>
        )}
      </header>
    </>
  )
}

function TopLink({ href, active, children }) {
  return (
    <Link href={href}
      className={`relative whitespace-nowrap text-[0.9rem] font-semibold tracking-wide transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-gold-500 after:transition-all after:duration-300 ${
        active
          ? 'text-plum-800 after:w-full'
          : 'text-plum-800/85 hover:text-plum-700 after:w-0 hover:after:w-full'}`}>
      {children}
    </Link>
  )
}

/**
 * Opens on hover for a pointer and on click or Enter for a keyboard, and
 * closes on Escape or on a click anywhere else. A menu that only opens on
 * hover cannot be reached without a mouse, which on a shop means the
 * categories are invisible to a part of the people trying to buy.
 */
function Dropdown({ nav, pathname }) {
  const [open, setOpen] = useState(false)
  const box = useRef(null)
  const shut = useRef(null)

  useEffect(() => { setOpen(false) }, [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    const onClick = e => { if (box.current && !box.current.contains(e.target)) setOpen(false) }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onClick)
    }
  }, [open])

  // A small delay on leaving, so crossing the gap to the panel does not
  // close it from under the pointer.
  const enter = () => { clearTimeout(shut.current); setOpen(true) }
  const leave = () => { shut.current = setTimeout(() => setOpen(false), 160) }

  const active = pathname.startsWith('/shop')

  return (
    <div ref={box} className="relative" onMouseEnter={enter} onMouseLeave={leave}>
      <button type="button" onClick={() => setOpen(o => !o)}
        aria-expanded={open} aria-haspopup="true"
        className={`relative flex items-center gap-1.5 whitespace-nowrap text-[0.9rem] font-semibold tracking-wide transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-gold-500 after:transition-all after:duration-300 ${
          active ? 'text-plum-800 after:w-full' : 'text-plum-800/85 hover:text-plum-700 after:w-0 hover:after:w-full'}`}>
        {nav.label}
        <svg viewBox="0 0 24 24" aria-hidden="true"
          className={`h-3 w-3 transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-50 w-64 -translate-x-1/2 pt-4">
          <div className="field-abyss grain overflow-hidden rounded-2xl border border-gold-500/30 p-2 shadow-[0_30px_60px_-30px_rgba(27,10,22,.9)]">
            {nav.items.map(i => (
              <div key={i.href + i.label}>
                {i.rule && <div className="gold-rule mx-3 my-1.5 h-px opacity-50" />}
                <Link href={i.href}
                  className="block rounded-xl px-4 py-2.5 text-[0.88rem] text-cream/80 transition hover:bg-cream/10 hover:text-gold-200">
                  {i.label}
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Badge({ n }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-[1.1rem] min-w-[1.1rem] place-items-center rounded-full bg-plum-800 px-1 text-[0.62rem] font-medium text-cream">
      {n}
    </span>
  )
}
