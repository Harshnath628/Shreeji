import { StoreProvider } from '@/store/StoreContext'

export const metadata = {
  title: 'Shop manager',
  robots: { index: false, follow: false },
}

// Deliberately without the storefront header, footer and cart.
// Still on the prototype catalogue in browser storage — this screen is the
// next thing to be rebuilt against the database, with a login in front of it.
export default function AdminLayout({ children }) {
  return <StoreProvider>{children}</StoreProvider>
}
