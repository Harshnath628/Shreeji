export const metadata = {
  title: 'Shop manager',
  robots: { index: false, follow: false },
}

// No storefront chrome here, and no auth check — the login page lives
// under this layout too.
export default function AdminLayout({ children }) {
  return <div className="min-h-screen bg-cream text-ink">{children}</div>
}
