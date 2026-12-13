import CartDrawer from '@/components/CartDrawer'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { getStorefrontProducts } from '@/lib/products'
import { StoreProvider } from '@/store/StoreContext'

export default async function StorefrontLayout({ children }) {
  // One read for the whole storefront. The cart and the product cards both
  // need the catalogue, so it is fetched here rather than in every page.
  const products = await getStorefrontProducts()

  return (
    <StoreProvider products={products}>
      <Header />
      <main>{children}</main>
      <Footer />
      <CartDrawer />
    </StoreProvider>
  )
}
