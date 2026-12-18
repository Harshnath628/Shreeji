'use client'

// Hand-drawn SVG motifs — temple arch, halo, lotus, petals, stars, dividers.

const gold = (id) => (
  <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
    <stop offset="0%" stopColor="#efd9a4" />
    <stop offset="38%" stopColor="#c49a3f" />
    <stop offset="72%" stopColor="#9a7526" />
    <stop offset="100%" stopColor="#e3c88c" />
  </linearGradient>
)

export function ArchFrame({ className = '' }) {
  return (
    <svg viewBox="0 0 400 520" fill="none" className={className} aria-hidden="true">
      <defs>{gold('archGold')}</defs>
      <path d="M22 515V215C22 116 102 36 200 36s178 80 178 179v300"
        stroke="url(#archGold)" strokeWidth="7" strokeLinecap="round" />
      <path d="M52 515V218c0-82 66-148 148-148s148 66 148 148v297"
        stroke="url(#archGold)" strokeWidth="3" strokeLinecap="round" opacity=".75" />
      <path d="M82 515V222c0-65 53-118 118-118s118 53 118 118v293"
        stroke="url(#archGold)" strokeWidth="1" strokeLinecap="round" opacity=".4" />
      <circle cx="200" cy="30" r="9" fill="url(#archGold)" />
      <circle cx="200" cy="14" r="3.5" fill="url(#archGold)" opacity=".8" />
      <circle cx="22" cy="215" r="5" fill="url(#archGold)" />
      <circle cx="378" cy="215" r="5" fill="url(#archGold)" />
    </svg>
  )
}

/* a prabhavali — the ring of rays behind a deity */
/** Trig differs in the last float digit between Node and the browser, which
 *  React flags as a hydration mismatch. Three decimals is far below a pixel. */
const round = n => Math.round(n * 1000) / 1000

export function Halo({ className = '', style }) {
  const rays = Array.from({ length: 48 })
  return (
    <svg viewBox="0 0 400 400" fill="none" className={className} style={style} aria-hidden="true">
      <defs>{gold('haloGold')}</defs>
      <g className="halo-spin">
        {rays.map((_, i) => {
          const a = (i / rays.length) * Math.PI * 2
          const long = i % 4 === 0
          const r0 = 128, r1 = long ? 190 : 162
          return (
            <line key={i}
              x1={round(200 + Math.cos(a) * r0)} y1={round(200 + Math.sin(a) * r0)}
              x2={round(200 + Math.cos(a) * r1)} y2={round(200 + Math.sin(a) * r1)}
              stroke="url(#haloGold)" strokeWidth={long ? 2.2 : 1}
              strokeLinecap="round" opacity={long ? .75 : .4} />
          )
        })}
      </g>
      <g className="halo-spin-reverse">
        <circle cx="200" cy="200" r="118" stroke="url(#haloGold)" strokeWidth="1" opacity=".5"
          strokeDasharray="2 9" />
      </g>
    </svg>
  )
}

export function LotusRule({ className = '' }) {
  return (
    <svg viewBox="0 0 220 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 12h74M142 12h74" stroke="#c49a3f" strokeWidth="1" opacity=".55" />
      <path d="M110 4c7 4 10 8 10 11 0 4-4 7-10 7s-10-3-10-7c0-3 3-7 10-11Z" fill="#b45f92" />
      <path d="M110 6c-9 2-14 7-15 11 5 3 12 2 16-2M110 6c9 2 14 7 15 11-5 3-12 2-16-2" fill="#8f2a6c" opacity=".85" />
      <circle cx="88" cy="12" r="2" fill="#c49a3f" />
      <circle cx="132" cy="12" r="2" fill="#c49a3f" />
    </svg>
  )
}

export function Lotus({ className = '', tone = '#d6176b' }) {
  return (
    <svg viewBox="0 0 64 40" fill="none" className={className} aria-hidden="true">
      <path d="M32 4c5 7 7 13 7 17s-3 7-7 7-7-3-7-7 2-10 7-17Z" fill={tone} />
      <path d="M32 10c-9 3-15 9-17 15 6 5 14 4 19-1M32 10c9 3 15 9 17 15-6 5-14 4-19-1"
        fill={tone} opacity=".75" />
      <path d="M8 24c3 6 9 9 15 9M56 24c-3 6-9 9-15 9" stroke="#1f8a3b" strokeWidth="2.5"
        strokeLinecap="round" opacity=".8" />
    </svg>
  )
}

/**
 * The lotus above has green stems, which turn to mud at ornament size.
 * This is the flower alone, in one tone, for small marks and flourishes.
 */
export function LotusMark({ className = '', tone = '#c49a3f' }) {
  return (
    <svg viewBox="0 0 64 34" fill="none" className={className} aria-hidden="true">
      <path d="M32 2c5 7 7 12 7 16s-3 7-7 7-7-3-7-7 2-9 7-16Z" fill={tone} />
      <path d="M31 8c-9 3-15 8-17 14 6 5 14 4 19-1M33 8c9 3 15 8 17 14-6 5-14 4-19-1"
        fill={tone} opacity=".7" />
      <path d="M22 12c-7 4-11 10-12 16 7 3 14 1 18-4M42 12c7 4 11 10 12 16-7 3-14 1-18-4"
        fill={tone} opacity=".45" />
    </svg>
  )
}

export function Feather({ className = '', style }) {
  return (
    <svg viewBox="0 0 120 300" fill="none" className={className} style={style} aria-hidden="true">
      <path d="M60 300V146" stroke="#9fae6a" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="60" cy="96" rx="42" ry="78" fill="#2f7d6b" opacity=".3" />
      <ellipse cx="60" cy="92" rx="28" ry="54" fill="#1f6f7a" opacity=".45" />
      <ellipse cx="60" cy="88" rx="16" ry="29" fill="#c9a227" opacity=".85" />
      <ellipse cx="60" cy="86" rx="10" ry="18" fill="#1b3f8f" />
      <ellipse cx="60" cy="84" rx="4.5" ry="8" fill="#0d2355" />
    </svg>
  )
}

/* soft lights drifting in the lavender */
export function Bokeh({ count = 14, tone = 'bg-white' }) {
  const dots = [
    [6, 22, 7], [14, 70, 4], [23, 12, 5], [33, 84, 6], [44, 32, 3], [51, 58, 9],
    [58, 70, 5], [63, 8, 4], [67, 44, 7], [76, 58, 4], [81, 18, 6], [84, 86, 3],
    [92, 36, 8], [97, 64, 5],
  ].slice(0, count)
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {dots.map(([l, t, s], i) => (
        <span key={i} className={`bokeh absolute rounded-full ${tone}`}
          style={{
            left: l + '%', top: t + '%', width: s * 2 + 'px', height: s * 2 + 'px',
            filter: 'blur(' + (s > 6 ? 3 : 1) + 'px)',
            animationDelay: (i * 0.8) + 's',
            animationDuration: (7 + (i % 5) * 1.6) + 's',
          }} />
      ))}
    </div>
  )
}

/* marigold and rose petals falling slowly through a section */
export function Petals({ count = 12 }) {
  const petals = Array.from({ length: count }, (_, i) => ({
    left: (i * 8.3 + (i % 3) * 4) % 98,
    delay: -(i * 2.6) % 26,
    dur: 20 + (i % 5) * 5,
    size: 11 + (i % 4) * 5,
    sway: (i % 2 ? 1 : -1) * (30 + (i % 4) * 28),
    tone: ['#e9a227', '#d6176b', '#f3a8bd', '#c49a3f'][i % 4],
    tilt: (i * 37) % 360,
  }))
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p, i) => (
        <svg key={i} viewBox="0 0 20 28" className="petal absolute top-0"
          style={{
            left: p.left + '%', width: p.size, height: p.size * 1.4,
            animationDelay: p.delay + 's', animationDuration: p.dur + 's',
            '--sway': p.sway + 'px', opacity: .7, rotate: p.tilt + 'deg',
          }}>
          <path d="M10 0C15 7 20 14 20 19a10 10 0 0 1-20 0C0 14 5 7 10 0Z" fill={p.tone} opacity=".75" />
          <path d="M10 3c2 5 4 10 4 14" stroke="#fff" strokeWidth="1" opacity=".35" />
        </svg>
      ))}
    </div>
  )
}

/* a quiet sky for the night band */
export function Stars({ count = 44 }) {
  const stars = Array.from({ length: count }, (_, i) => ({
    x: (i * 37.4) % 100,
    y: (i * 61.7) % 100,
    s: 1 + (i % 3),
    d: (i % 7) * 0.6,
  }))
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {stars.map((s, i) => (
        <span key={i} className="twinkle absolute rounded-full bg-gold-100"
          style={{
            left: s.x + '%', top: s.y + '%', width: s.s, height: s.s,
            animationDelay: s.d + 's', boxShadow: '0 0 6px rgba(246,234,208,.9)',
          }} />
      ))}
    </div>
  )
}

export function Crescent({ className = '' }) {
  return (
    <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
      <defs>{gold('moonGold')}</defs>
      <path d="M78 10a52 52 0 1 0 0 100 60 60 0 0 1 0-100Z" fill="url(#moonGold)" opacity=".92" />
    </svg>
  )
}

/* scalloped temple edge used to join two bands */
export function Scallop({ className = '', fill = '#fffaf5', flip = false }) {
  return (
    <svg viewBox="0 0 1200 48" preserveAspectRatio="none" aria-hidden="true"
      className={className} style={flip ? { transform: 'rotate(180deg)' } : undefined}>
      <path fill={fill}
        d="M0 48h1200V22c-25 0-25-22-50-22s-25 22-50 22-25-22-50-22-25 22-50 22-25-22-50-22-25 22-50 22-25-22-50-22-25 22-50 22-25-22-50-22-25 22-50 22-25-22-50-22-25 22-50 22-25-22-50-22-25 22-50 22-25-22-50-22-25 22-50 22-25-22-50-22-25 22-50 22-25-22-50-22-25 22-50 22-25-22-50-22-25 22-50 22Z" />
    </svg>
  )
}

export function FiligreeCorner({ className = '' }) {
  return (
    <svg viewBox="0 0 60 60" fill="none" className={className} aria-hidden="true">
      <path d="M2 30V14C2 7 7 2 14 2h16" stroke="#c49a3f" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M2 40V16C2 8 8 2 16 2h24" stroke="#c49a3f" strokeWidth=".6" strokeLinecap="round" opacity=".55" />
      <circle cx="14" cy="14" r="2.2" fill="#c49a3f" />
    </svg>
  )
}
