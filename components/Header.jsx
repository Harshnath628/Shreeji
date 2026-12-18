'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useStore } from '@/store/StoreContext'
import SearchBox from './SearchBox'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Shop' },
  { href: '/collections', label: 'Collections' },
  { href: '/shop?sort=new', label: 'New Arrivals' },
  { href: '/about', label: 'About Us' },
  { href: '/contact', label: 'Contact' },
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
      <div className="field-cream border-b border-gold-500/20 py-2 text-center">
        <p className="font-accent text-[0.95rem] italic text-plum-700">
          {rules.freeAbovePaise > 0
            ? <>Free shipping across India above &#8377;{(rules.freeAbovePaise / 100).toLocaleString('en-IN')}</>
            : <>Free shipping on every order</>} &nbsp;·&nbsp; Delivered across India
        </p>
      </div>

      <header className={`sticky top-0 z-40 border-b transition-all duration-500 ${
        scrolled ? 'border-gold-500/20 bg-shell/92 backdrop-blur-md shadow-[0_8px_30px_-24px_rgba(67,6,47,.5)]'
                 : 'border-transparent bg-cream/80 backdrop-blur-sm'}`}>
        <div className="mx-auto flex h-20 max-w-[88rem] items-center gap-6 px-5 lg:px-10">
          <Link href="/" className="group shrink-0" aria-label="Shri Ji Collection — home">
            <Image src="/images/logo-mark.png" alt="Shri Ji Collection"
              width={341} height={320} priority sizes="68px"
              className={`w-auto transition-all duration-500 group-hover:drop-shadow-[0_4px_14px_rgba(196,154,63,.45)] ${
                scrolled ? 'h-12' : 'h-16'}`} />
          </Link>

          <nav className="mx-auto hidden items-center gap-8 lg:flex">
            {NAV.map(n => (
              <Link key={n.label} href={n.href}
                className={`relative text-[0.92rem] font-normal tracking-wide transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:bg-gold-500 after:transition-all after:duration-300 ${
                  isActive(n.href, pathname)
                    ? 'text-plum-800 after:w-full'
                    : 'text-ink/75 hover:text-plum-700 after:w-0 hover:after:w-full'}`}>
                {n.label}
              </Link>
            ))}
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
            <Link href="/track" className="hidden h-10 w-10 place-items-center rounded-full transition hover:bg-lilac-100 sm:grid" aria-label="Track your order">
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
          <div className="border-t border-gold-500/20 bg-shell px-5 py-4">
            <div className="mx-auto max-w-xl">
              <SearchBox autoFocus onDone={() => setSearching(false)} />
            </div>
          </div>
        )}

        {open && (
          <nav className="border-t border-gold-500/20 bg-shell px-5 py-4 lg:hidden">
            {NAV.map(n => (
              <Link key={n.label} href={n.href}
                className="block border-b border-line/60 py-3 text-[0.95rem] text-plum-800 last:border-0">
                {n.label}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  )
}

function Badge({ n }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-[1.1rem] min-w-[1.1rem] place-items-center rounded-full bg-plum-800 px-1 text-[0.62rem] font-medium text-cream">
      {n}
    </span>
  )
}
