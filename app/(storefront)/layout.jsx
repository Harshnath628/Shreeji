import CartDrawer from '@/components/CartDrawer'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { getSettings } from '@/lib/checkout'
import { getStorefrontProducts } from '@/lib/products'
import { StoreProvider } from '@/store/StoreContext'

export default async function StorefrontLayout({ children }) {
  // One read for the whole storefront. The cart and the product cards both
  // need the catalogue, so it is fetched here rather than in every page.
  const [products, settings] = await Promise.all([getStorefrontProducts(), getSettings()])

  const rules = {
    freeAbovePaise: settings['shipping.freeAbovePaise'],
    flatRatePaise: settings['shipping.flatRatePaise'],
    dispatchDays: settings['dispatch.workingDays'],
  }

  return (
    <StoreProvider products={products} rules={rules}>
      <Header />
      <main>{children}</main>
      <Footer />
      <CartDrawer />
    </StoreProvider>
  )
}
