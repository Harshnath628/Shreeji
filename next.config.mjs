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
}

export default nextConfig
