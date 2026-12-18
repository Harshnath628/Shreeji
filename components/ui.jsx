'use client'

import Link from 'next/link'

export function Button({ as = 'button', href, variant = 'gold', className = '', children, ...rest }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 text-[0.78rem] tracking-[0.18em] uppercase font-medium transition duration-300 cursor-pointer'
  const styles = {
    gold: 'btn-gold text-white',
    outline: 'border border-gold-500/60 text-plum-800 bg-shell/70 hover:bg-shell hover:border-gold-500',
    plum: 'btn-plum',
    ghost: 'text-plum-800 hover:text-plum-600',
    // For a control standing on one of the dark bands.
    onDark: 'border border-gold-400/55 text-gold-200 hover:border-gold-400 hover:bg-cream/10',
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

/**
 * `tone="dark"` is for the deep bands. Gold-700 on plum is nearly invisible
 * and `text-muted` disappears entirely, so the heading needs its own set of
 * colours rather than an opacity applied over the light ones.
 */
export function SectionHead({ eyebrow, title, intro, align = 'center', tone = 'light', className = '' }) {
  const a = align === 'center' ? 'items-center text-center mx-auto' : 'items-start text-left'
  const dark = tone === 'dark'
  return (
    <div className={`flex flex-col ${a} max-w-2xl ${className}`}>
      {eyebrow && (
        <p className={`eyebrow mb-4 ${dark ? 'text-gold-400' : 'text-gold-700'}`}>{eyebrow}</p>
      )}
      <h2 className={`font-display text-[2.1rem] leading-[1.15] sm:text-[2.7rem] ${dark ? 'text-cream' : 'text-plum-800'}`}>
        {title}
      </h2>
      {intro && (
        <p className={`mt-4 max-w-xl text-[0.98rem] leading-relaxed ${dark ? 'text-cream/70' : 'text-muted'}`}>
          {intro}
        </p>
      )}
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

/* ──────────────────────────────── form parts ───────────────────────────── */

/**
 * One labelled field. The account and review forms all want the same thing,
 * and a shop where the sign-in box is styled a little differently from the
 * checkout box looks like two shops stitched together.
 */
export function Field({ label, hint, error, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-[0.78rem] uppercase tracking-[0.14em] text-plum-700">{label}</span>
      {children}
      {hint && !error && <span className="mt-1.5 block text-[0.78rem] text-muted">{hint}</span>}
      {error && <span className="mt-1.5 block text-[0.78rem] text-plum-800">{error}</span>}
    </label>
  )
}

export const inputCls =
  'mt-2 w-full rounded-xl border border-line bg-shell px-4 py-3 text-[0.95rem] text-ink '
  + 'outline-none transition placeholder:text-muted/60 focus:border-gold-500 '
  + 'focus:ring-2 focus:ring-gold-500/25'

/** The red-bordered box a form shows when something went wrong. */
export function FormError({ children }) {
  if (!children) return null
  return (
    <p role="alert"
      className="rounded-xl border border-plum-600/40 bg-plum-900/5 px-4 py-3 text-[0.88rem] text-plum-800">
      {children}
    </p>
  )
}

export function FormOk({ children }) {
  return (
    <p role="status"
      className="rounded-xl border border-gold-500/45 bg-gold-100/50 px-4 py-3 text-[0.88rem] text-ink/85">
      {children}
    </p>
  )
}
