import { Cormorant_Garamond, Jost, Playfair_Display } from 'next/font/google'
import { StoreProvider } from '@/store/StoreContext'
import './globals.css'

const display = Playfair_Display({
  subsets: ['latin'], weight: ['400', '500', '600'],
  variable: '--font-display-src', display: 'swap',
})
const body = Jost({
  subsets: ['latin'], weight: ['300', '400', '500'],
  variable: '--font-body-src', display: 'swap',
})
const accent = Cormorant_Garamond({
  subsets: ['latin'], weight: ['400', '500'], style: ['italic'],
  variable: '--font-accent-src', display: 'swap',
})


export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:5190'),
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

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${accent.variable}`}>
      <body>
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  )
}
