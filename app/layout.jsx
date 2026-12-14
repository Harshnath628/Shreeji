import localFont from 'next/font/local'
import './globals.css'
import { SITE_URL } from '@/lib/site'

/**
 * The fonts are kept in the repository rather than fetched from Google at
 * build time. next/font/google downloads them during every build, which made
 * the build depend on Google being reachable; it failed repeatedly on Vercel
 * with "An error occurred in next/font" and blocked deploys entirely.
 *
 * All three are variable fonts, so one file covers each weight range.
 */
const display = localFont({
  src: './fonts/PlayfairDisplay-variable.woff2',
  weight: '400 600',
  variable: '--font-display-src', display: 'swap',
})
const body = localFont({
  src: './fonts/Jost-variable.woff2',
  weight: '300 500',
  variable: '--font-body-src', display: 'swap',
})
const accent = localFont({
  src: './fonts/CormorantGaramond-italic-variable.woff2',
  weight: '400 500', style: 'italic',
  variable: '--font-accent-src', display: 'swap',
})


export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Shreeji Collection — Laddu Gopal Poshak, Mukut & Shringar',
    template: '%s · Shreeji Collection',
  },
  description:
    'Handmade poshak, mukut and shringar accessories for Laddu Gopal. '
    + 'Seva bhi, shraddha bhi, sundar shringar bhi.',
  icons: { icon: '/images/favicon.png' },
  openGraph: {
    type: 'website',
    siteName: 'Shreeji Collection',
    locale: 'en_IN',
  },
}

export const viewport = {
  themeColor: '#fdf7f0',
}

/** The shop trades as Shreeji Collection but the domain reads shrijicollections,
 *  so searches for either spelling have to land on the same business. The
 *  alternateName list is how that is declared; without it the two spellings
 *  look like two different shops. */
const ORGANISATION = {
  '@context': 'https://schema.org',
  '@type': 'Store',
  name: 'Shreeji Collection',
  alternateName: ['Shriji Collections', 'Shriji Collection', 'Shreeji Collections'],
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo-full.png`,
  description:
    'Handmade poshak, mukut and shringar accessories for Laddu Gopal.',
  areaServed: 'IN',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${accent.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANISATION) }}
        />
        {children}
      </body>
    </html>
  )
}
