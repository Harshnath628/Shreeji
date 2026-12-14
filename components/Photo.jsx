import Image from 'next/image'

/**
 * Every photograph on the storefront, so that none of them is served at full
 * size to a phone.
 *
 * next/image rewrites a request into the narrowest file that still looks
 * right and hands back AVIF or WebP, which is the difference between the
 * 226 KB JPEG sitting in the repository and the ~20 KB a product card
 * actually needs. It can only do that for images it is allowed to fetch,
 * though, and the shop manager accepts any address the client pastes in. An
 * address on another host therefore falls back to a plain tag: unoptimised,
 * but never a broken image.
 *
 * `sizes` is not decoration. Without it the browser assumes the image fills
 * the viewport and downloads the largest file in the set, which undoes the
 * whole exercise, so every caller states how wide the image really is.
 */
export default function Photo({
  src, alt = '', sizes = '100vw', priority = false,
  className = '', quality, fetchPriority,
}) {
  if (!src) return null

  if (!src.startsWith('/')) {
    return (
      <img
        src={src} alt={alt} className={className}
        loading={priority ? 'eager' : 'lazy'} decoding="async"
      />
    )
  }

  return (
    <Image
      src={src} alt={alt} fill sizes={sizes} quality={quality}
      priority={priority} fetchPriority={fetchPriority} className={className}
    />
  )
}
