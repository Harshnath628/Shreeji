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
    default: 'Shri Ji Collection — Laddu Gopal Poshak, Mukut & Shringar',
    template: '%s · Shri Ji Collection',
  },
  description:
    'A thoughtfully curated collection of Laddu Gopal poshak, zarkan mukut, '
    + 'pagdi, bansuri, mor pankhi and swagat haar. '
    + 'Seva bhi, Shraddha bhi, Sundar Shringar bhi.',
  icons: {
    icon: '/images/favicon.png',
    apple: '/images/favicon.png',
  },
  openGraph: {
    type: 'website',
    siteName: 'Shri Ji Collection',
    locale: 'en_IN',
  },
  twitter: { card: 'summary_large_image' },
  // Without max-image-preview:large a result shows a thumbnail, and for a
  // shop whose whole case is how the pieces look, the photograph is the
  // listing. Pages that should not be indexed at all set their own robots.
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
}

export const viewport = {
  themeColor: '#fdf7f0',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable} ${accent.variable}`}>
      <body>{children}</body>
    </html>
  )
}
