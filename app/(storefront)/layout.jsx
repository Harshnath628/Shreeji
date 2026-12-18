import CartDrawer from '@/components/CartDrawer'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import InstagramStrip from '@/components/InstagramStrip'
import WhatsAppButton from '@/components/WhatsAppButton'
import { getSettings } from '@/lib/checkout'
import { getStorefrontProducts } from '@/lib/products'
import { getShop } from '@/lib/shop'
import { JsonLd, storeJsonLd, websiteJsonLd } from '@/lib/seo'
import { StoreProvider } from '@/store/StoreContext'

export default async function StorefrontLayout({ children }) {
  // One read for the whole storefront. The cart and the product cards both
  // need the catalogue, so it is fetched here rather than in every page.
  const [products, settings, shop] = await Promise.all([
    getStorefrontProducts(), getSettings(), getShop(),
  ])

  const rules = {
    freeAbovePaise: settings['shipping.freeAbovePaise'],
    flatRatePaise: settings['shipping.flatRatePaise'],
    dispatchDays: settings['dispatch.workingDays'],
  }

  return (
    <StoreProvider products={products} rules={rules}>
      {/* Described once for the whole storefront, from the details the client
          has filled in -- not on the admin, which is nobody's business. */}
      <JsonLd data={storeJsonLd(shop)} />
      <JsonLd data={websiteJsonLd()} />

      {/* Somewhere to land before the navigation, for anyone moving through
          the page by keyboard rather than by pointer. */}
      <a href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-plum-800 focus:px-5 focus:py-3 focus:text-[0.8rem] focus:uppercase focus:tracking-[0.16em] focus:text-cream">
        Skip to the main content
      </a>

      <Header />
      <main id="main">{children}</main>
      <InstagramStrip />
      <Footer />
      <CartDrawer />
      <WhatsAppButton />
    </StoreProvider>
  )
}
