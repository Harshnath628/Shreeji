import { SITE_URL } from '@/lib/site'

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // The shop manager is behind a sign-in, but there is no reason for it
        // to be crawled or to appear in search results at all.
        // The shop manager, and the pages that only make sense to one person:
        // a basket mid-checkout, somebody's order, a search result.
        disallow: ['/admin', '/admin/', '/checkout', '/order/', '/track', '/search'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
