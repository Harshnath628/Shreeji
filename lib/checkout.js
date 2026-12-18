import 'server-only'
import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'

/**
 * Pricing lives here and only here.
 *
 * The browser sends what is in the basket -- which item, which size and
 * colour, how many -- and nothing else. Every price, the shipping, the cash
 * on delivery fee and the total are looked up and added up on the server. A
 * tampered basket cannot change what an order costs.
 */

const DEFAULTS = {
  // The shop ships free on every order and charges nothing for cash on
  // delivery. These are the fallbacks for a missing settings row, so they
  // match the live values: a stray default that charged would quietly
  // contradict the shipping policy.
  'shipping.freeAbovePaise': 0,
  'shipping.flatRatePaise': 0,
  'cod.enabled': true,
  'cod.feePaise': 0,
  'dispatch.workingDays': 1,
  'order.numberPrefix': 'SC',
  'order.nextNumber': 1001,
}

export const SETTINGS_TAG = 'shop-rules'

/**
 * The delivery and payment rules. Cached and tagged so the shipping page and
 * the checkout both change the moment the client edits them, rather than
 * waiting for a page to go stale on its own.
 */
export const getSettings = unstable_cache(
  async () => {
    const rows = await prisma.setting.findMany()
    const found = Object.fromEntries(rows.map(r => [r.key, r.value]))
    return { ...DEFAULTS, ...found }
  },
  ['shop-rules'],
  { tags: [SETTINGS_TAG], revalidate: 300 },
)

const norm = v => (v === '' || v === undefined ? null : v)

/** The basket as the customer sent it, priced from the database. */
export async function quoteCart(rawLines, { paymentMethod = 'COD' } = {}) {
  const lines = (Array.isArray(rawLines) ? rawLines : [])
    .map(l => ({
      handle: String(l.productId ?? ''),
      sizeSlug: norm(l.size),
      colourSlug: norm(l.colour),
      quantity: Math.max(1, Math.min(20, Number(l.qty) || 1)),
    }))
    .filter(l => l.handle)

  const settings = await getSettings()
  if (!lines.length) {
    return { items: [], issues: [], itemsSubtotalPaise: 0, shippingPaise: 0,
             codFeePaise: 0, totalPaise: 0, settings }
  }

  const products = await prisma.product.findMany({
    where: { handle: { in: [...new Set(lines.map(l => l.handle))] }, status: 'ACTIVE' },
    include: {
      variants: true,
      images: { orderBy: { position: 'asc' } },
      category: true,
    },
  })
  const byHandle = new Map(products.map(p => [p.handle, p]))

  const items = []
  const issues = []

  for (const line of lines) {
    const product = byHandle.get(line.handle)
    if (!product) {
      issues.push({ handle: line.handle, reason: 'This item is no longer on sale.' })
      continue
    }

    const variant = product.variants.find(
      v => v.sizeSlug === line.sizeSlug && v.colourSlug === line.colourSlug,
    )
    if (!variant) {
      issues.push({ handle: line.handle, title: product.title,
                    reason: 'That size and colour is no longer available.' })
      continue
    }
    if (variant.stock < line.quantity) {
      issues.push({ handle: line.handle, title: product.title,
                    reason: variant.stock === 0
                      ? 'This has just sold out.'
                      : `Only ${variant.stock} left.` })
      continue
    }

    // Prefer the photo for the colour chosen, so the order shows what was bought.
    const image = product.images.find(i => i.colourSlug === line.colourSlug)
      ?? product.images[0]

    const label = [
      line.sizeSlug ? `No. ${line.sizeSlug}` : null,
      line.colourSlug,
    ].filter(Boolean).join(' · ') || null

    items.push({
      variantId: variant.id,
      productHandle: product.handle,
      productTitle: product.title,
      variantLabel: label,
      sku: variant.sku,
      imageUrl: image?.url ?? null,
      unitPricePaise: variant.pricePaise,
      quantity: line.quantity,
      lineTotalPaise: variant.pricePaise * line.quantity,
      stock: variant.stock,
    })
  }

  const itemsSubtotalPaise = items.reduce((n, i) => n + i.lineTotalPaise, 0)

  const shippingPaise = items.length === 0 || itemsSubtotalPaise >= settings['shipping.freeAbovePaise']
    ? 0
    : settings['shipping.flatRatePaise']

  const codFeePaise = paymentMethod === 'COD' && items.length
    ? settings['cod.feePaise']
    : 0

  return {
    items,
    issues,
    itemsSubtotalPaise,
    shippingPaise,
    codFeePaise,
    totalPaise: itemsSubtotalPaise + shippingPaise + codFeePaise,
    settings,
  }
}

/**
 * Order numbers come from a counter in the settings table, bumped inside the
 * same transaction that writes the order, so two orders placed at once cannot
 * take the same number.
 */
export async function nextOrderNumber(tx) {
  const prefixRow = await tx.setting.findUnique({ where: { key: 'order.numberPrefix' } })
  const prefix = prefixRow?.value ?? DEFAULTS['order.numberPrefix']

  const row = await tx.setting.findUnique({ where: { key: 'order.nextNumber' } })
  const n = Number(row?.value ?? DEFAULTS['order.nextNumber'])

  await tx.setting.upsert({
    where: { key: 'order.nextNumber' },
    update: { value: n + 1 },
    create: { key: 'order.nextNumber', value: n + 1 },
  })

  return `${prefix}-${n}`
}
