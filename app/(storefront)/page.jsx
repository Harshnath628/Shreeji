import Home from '@/views/Home'

export const metadata = {
  // The default title in the root layout already names the shop and what it
  // sells, so the home page keeps it rather than restating it; what it needs
  // is its own canonical, or the apex competes with every other spelling of
  // the address a link might use.
  alternates: { canonical: '/' },
}

export default function Page() {
  return <Home />
}
