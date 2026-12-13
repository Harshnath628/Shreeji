'use client'

import Link from 'next/link'

export function Button({ as = 'button', href, variant = 'gold', className = '', children, ...rest }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-[0.78rem] tracking-[0.18em] uppercase font-medium transition duration-300 cursor-pointer'
  const styles = {
    gold: 'btn-gold text-white',
    outline: 'border border-gold-500/60 text-plum-800 bg-shell/70 hover:bg-shell hover:border-gold-500',
    plum: 'bg-plum-800 text-cream hover:bg-plum-700',
    ghost: 'text-plum-800 hover:text-plum-600',
  }[variant]
  const cls = `${base} ${styles} ${className}`
  if (href) return <Link href={href} className={cls} {...rest}>{children}</Link>
  const Tag = as
  return <Tag className={cls} {...rest}>{children}</Tag>
}

export function Eyebrow({ children, className = '' }) {
  return (
    <p className={`eyebrow flex items-center gap-3 text-[0.62rem] text-plum-600 sm:text-[0.72rem] ${className}`}>
      {children}
      <span className="h-px w-12 bg-gold-500/70" />
    </p>
  )
}

export function SectionHead({ eyebrow, title, intro, align = 'center', className = '' }) {
  const a = align === 'center' ? 'items-center text-center mx-auto' : 'items-start text-left'
  return (
    <div className={`flex flex-col ${a} max-w-2xl ${className}`}>
      {eyebrow && (
        <p className="eyebrow mb-4 text-gold-700">{eyebrow}</p>
      )}
      <h2 className="font-display text-[2.1rem] leading-[1.15] text-plum-800 sm:text-[2.7rem]">{title}</h2>
      {intro && <p className="mt-4 max-w-xl text-[0.98rem] leading-relaxed text-muted">{intro}</p>}
    </div>
  )
}

export function Swatch({ hex, label, active, onClick, size = 'md' }) {
  const d = size === 'sm' ? 'h-4 w-4' : 'h-7 w-7'
  return (
    <button type="button" onClick={onClick} title={label} aria-label={label}
      className={`relative grid place-items-center rounded-full transition ${active ? 'ring-1 ring-gold-500 ring-offset-2 ring-offset-shell' : 'hover:scale-110'}`}>
      <span className={`${d} rounded-full border border-black/10`} style={{ background: hex }} />
    </button>
  )
}
