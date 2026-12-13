export const metadata = {
  title: 'Shop manager',
  robots: { index: false, follow: false },
}

// Deliberately without the storefront header, footer and cart.
export default function AdminLayout({ children }) {
  return <>{children}</>
}
