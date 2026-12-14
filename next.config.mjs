/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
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
