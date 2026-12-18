/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
    // How long the optimiser may keep a resized copy, and the max-age it
    // puts on one. Without this the optimised images go out as max-age=0
    // and every repeat visit pays a round trip per photo to be told
    // nothing has changed.
    minimumCacheTTL: 604800,
  },
  // Product photos are uploaded by the client, so the admin runs server
  // actions with larger bodies than the default 1 MB.
  experimental: {
    serverActions: { bodySizeLimit: '8mb' },
  },

  /**
   * The site answers on one address only. Without this, www and the apex
   * both serve the same pages, which splits search ranking between two
   * identical sites. The apex wins because that is what the canonical tags
   * and the sitemap already declare.
   */
  /**
   * Files under /public go out as `max-age=0, must-revalidate` by default,
   * so a returning visitor revalidates every photo on every page: a 304 and
   * a round trip each, for bytes already on disk. A shop grid pays that
   * twenty times over.
   *
   * These names are not content-hashed, because the client replaces a photo
   * by overwriting it. That rules out `immutable`, which would keep the old
   * picture on screen for a year. A week of freshness, then a month of
   * serve-the-old-one-and-refresh-behind-the-scenes, keeps the round trips
   * away without making a replacement wait to be seen.
   */
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [{
          key: 'Cache-Control',
          value: 'public, max-age=604800, stale-while-revalidate=2592000',
        }],
      },
    ]
  },

  async redirects() {
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.shrijicollections.in' }],
        destination: 'https://shrijicollections.in/:path*',
        permanent: true,
      },
    ]
  },
}

export default nextConfig
