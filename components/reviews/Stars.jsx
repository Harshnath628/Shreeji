/**
 * A row of stars.
 *
 * Draws halves, because rounding 4.5 up to 5 is a small lie told on every
 * page the figure appears on. The accessible name carries the number, so a
 * screen reader hears "4.5 out of 5" rather than five graphics.
 */
export default function Stars({ value = 0, size = 'md', className = '' }) {
  const px = { sm: 'h-3.5 w-3.5', md: 'h-4 w-4', lg: 'h-5 w-5' }[size]
  const pct = Math.max(0, Math.min(100, (Number(value) / 5) * 100))

  return (
    <span className={`relative inline-flex align-middle ${className}`}
      role="img" aria-label={`${Number(value).toFixed(1)} out of 5`}>
      <span className="flex text-gold-500/25" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={px} />)}
      </span>
      <span className="absolute inset-0 flex overflow-hidden text-gold-500" aria-hidden="true"
        style={{ width: `${pct}%` }}>
        {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`${px} shrink-0`} />)}
      </span>
    </span>
  )
}

function Star({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="m12 3 2.6 5.6 6.1.8-4.5 4.2 1.2 6L12 16.8 6.6 19.6l1.2-6L3.3 9.4l6.1-.8L12 3Z" />
    </svg>
  )
}
