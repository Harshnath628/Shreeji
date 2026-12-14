import { SITE_URL } from '@/lib/site'

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        /**
         * Only what a crawler has no business fetching at all: the shop
         * manager, a basket mid-checkout, and somebody's order.
         *
         * /search and /track used to be listed here as well, which was
         * self-defeating: a page a crawler is forbidden to fetch is a page
         * whose "do not index me" it can never read, so the address can still
         * surface with no content behind it. Both now say it on the page
         * instead, which is the instruction that actually removes them.
         */
        disallow: ['/admin', '/admin/', '/checkout', '/order/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
