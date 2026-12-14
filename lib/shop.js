import 'server-only'
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'

export const SHOP_TAG = 'shop-settings'

/**
 * The details that belong to the business rather than to the code: the legal
 * name on the GST certificate, the address, who the grievance officer is.
 *
 * These are deliberately empty until the client fills them in from the admin.
 * A policy page is a legal document, so where a detail is missing the page
 * says so plainly instead of showing an invented name or a placeholder in
 * square brackets.
 */
export const SHOP_FIELDS = {
  'shop.tradingName':   { label: 'Trading name',        default: 'Shreeji Collection' },
  'shop.legalName':     { label: 'Full legal name',     hint: 'As on the GST certificate or bank account' },
  'shop.address':       { label: 'Full address',        hint: 'Including PIN code', long: true },
  'shop.phone':         { label: 'Phone number' },
  'shop.whatsapp':      { label: 'WhatsApp number',     hint: '10 digits, no +91' },
  'shop.email':         { label: 'Email address' },
  'shop.hours':         { label: 'Opening hours',       hint: 'e.g. Monday to Saturday, 10am to 7pm' },
  'shop.gstin':         { label: 'GSTIN',               hint: 'Leave empty if not registered' },
  'shop.grievanceName': { label: 'Grievance officer',   hint: 'Required by Indian e-commerce rules' },
  'shop.grievanceEmail':{ label: 'Grievance officer email' },
  'shop.jurisdiction':  { label: 'Courts of which city', hint: 'For the terms of service' },
  'social.instagram':   { label: 'Instagram link',      hint: 'Left out of the site if empty' },
  'social.youtube':     { label: 'YouTube link',        hint: 'Left out of the site if empty' },
  'social.facebook':    { label: 'Facebook link',       hint: 'Left out of the site if empty' },
  'notify.email':       { label: 'Send order alerts to', hint: 'Where new orders and messages are emailed' },
}

/**
 * The rules the checkout actually applies. Money is held in paise in the
 * database and typed in rupees in the form, so the two are converted at the
 * edge rather than anywhere a price is worked out.
 */
export const RULE_FIELDS = {
  'shipping.freeAbovePaise': { label: 'Free delivery above', type: 'money', hint: 'In rupees' },
  'shipping.flatRatePaise':  { label: 'Delivery charge',     type: 'money', hint: 'Below that amount' },
  'cod.enabled':             { label: 'Offer cash on delivery', type: 'bool' },
  'cod.feePaise':            { label: 'Cash on delivery fee', type: 'money' },
  'dispatch.workingDays':    { label: 'Dispatch within',      type: 'number', hint: 'Working days' },
}

export const getShop = unstable_cache(
  async () => {
    const rows = await prisma.setting.findMany({
      where: { key: { in: Object.keys(SHOP_FIELDS) } },
    })
    const raw = Object.fromEntries(rows.map(r => [r.key, r.value]))
    const out = {}
    for (const k of Object.keys(SHOP_FIELDS)) {
      const v = raw[k] ?? SHOP_FIELDS[k].default ?? ''
      out[k] = typeof v === 'string' ? v.trim() : v
    }
    return out
  },
  ['shop-settings'],
  { tags: [SHOP_TAG], revalidate: 300 },
)

/** A wa.me link, only when a number has actually been set. */
export function whatsappLink(shop, text) {
  const digits = String(shop['shop.whatsapp'] || '').replace(/\D/g, '')
  if (!digits) return null
  const n = digits.length === 10 ? '91' + digits : digits
  return `https://wa.me/${n}${text ? '?text=' + encodeURIComponent(text) : ''}`
}

/** The social links that exist. An empty one is left off the page entirely. */
export function socialLinks(shop) {
  return [
    ['Instagram', shop['social.instagram']],
    ['WhatsApp', whatsappLink(shop)],
    ['YouTube', shop['social.youtube']],
    ['Facebook', shop['social.facebook']],
  ].filter(([, href]) => href).map(([name, href]) => ({ name, href }))
}

/** How to reach the shop, in order of what has been filled in. */
export function contactLines(shop) {
  return [
    ['Phone', shop['shop.phone']],
    ['WhatsApp', shop['shop.whatsapp']],
    ['Email', shop['shop.email']],
    ['Hours', shop['shop.hours']],
  ].filter(([, v]) => v)
}
