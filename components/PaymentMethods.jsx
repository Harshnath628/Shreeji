/**
 * What the shop takes, written out.
 *
 * Written as words rather than shown as card logos: the marks belong to the
 * networks, and a row of borrowed logos on a small shop's footer is a
 * liability for a decoration.
 *
 * It lives in one file because it appears in two places -- the foot of every
 * page and the checkout, beside the payment choice -- and a shop that
 * advertises one thing downstairs and another at the till is a shop people
 * abandon at the till.
 */
export const METHODS = ['UPI', 'Cash on delivery']

export default function PaymentMethods({ tone = 'dark', className = '', methods = METHODS }) {
  const onDark = tone === 'dark'
  if (methods.length === 0) return null

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      <span className={`eyebrow mr-1 ${onDark ? 'text-gold-400/80' : 'text-gold-700'}`}>We accept</span>
      {methods.map(m => (
        <span key={m}
          className={`rounded-full px-3.5 py-1.5 text-[0.72rem] tracking-wide ${
            onDark
              ? 'border border-gold-200/20 bg-cream/5 text-cream/70'
              : 'border border-line bg-cream-2 text-ink/75'}`}>
          {m}
        </span>
      ))}
    </div>
  )
}
