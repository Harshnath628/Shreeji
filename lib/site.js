/** The live site. Local work sets NEXT_PUBLIC_SITE_URL to the dev server; the
 *  fallback is deliberately the real domain, so a deployment that forgets the
 *  variable cannot publish localhost links in its canonical and share tags.
 *
 *  This lives apart from app/layout.jsx on purpose: robots.js and sitemap.js
 *  need it, and importing the layout would pull next/font into them. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://shrijicollections.in'
