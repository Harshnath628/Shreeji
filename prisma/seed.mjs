/**
 * Seeds the database from the prototype catalogue.
 *
 * Safe to run more than once: everything is an upsert, so re-running updates
 * rather than duplicating. It never touches orders.
 *
 *   npm run db:seed
 *
 * To create the first admin account, set these before running:
 *   ADMIN_EMAIL=... ADMIN_PASSWORD=... npm run db:seed
 */

import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { CATEGORIES, COLOURS, OCCASIONS, PRODUCTS, SIZES } from '../data/catalog.js'

const db = new PrismaClient()

/** Rupees in the prototype, paise in the database. */
const paise = rupees => Math.round(Number(rupees) * 100)

async function main() {
  // ---------------------------------------------------------- vocabularies
  for (const [i, s] of SIZES.entries()) {
    await db.size.upsert({
      where: { slug: s.id },
      update: { label: s.label, inches: s.inches, position: i },
      create: { slug: s.id, label: s.label, inches: s.inches, position: i },
    })
  }

  for (const [i, [slug, c]] of Object.entries(COLOURS).entries()) {
    await db.colour.upsert({
      where: { slug },
      update: { label: c.label, swatch: c.hex, position: i },
      create: { slug, label: c.label, swatch: c.hex, position: i },
    })
  }

  for (const [i, c] of CATEGORIES.entries()) {
    await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, blurb: c.blurb ?? null, position: i },
      create: { slug: c.slug, name: c.name, blurb: c.blurb ?? null, position: i },
    })
  }

  // -------------------------------------------------------------- products
  for (const [i, p] of PRODUCTS.entries()) {
    const product = await db.product.upsert({
      where: { handle: p.id },
      update: {
        title: p.name, blurb: p.blurb ?? null, detail: p.detail ?? null,
        care: p.care ?? null, includes: p.includes ?? [],
        occasions: p.occasions ?? [], tags: p.tag ? [p.tag] : [],
        categorySlug: p.category ?? null, featured: Boolean(p.featured),
        status: 'ACTIVE', position: i,
      },
      create: {
        handle: p.id, title: p.name, blurb: p.blurb ?? null, detail: p.detail ?? null,
        care: p.care ?? null, includes: p.includes ?? [],
        occasions: p.occasions ?? [], tags: p.tag ? [p.tag] : [],
        categorySlug: p.category ?? null, featured: Boolean(p.featured),
        status: 'ACTIVE', position: i,
      },
    })

    // Images. byColour maps a colour to the photo that shows it.
    const byColour = p.byColour ?? {}
    const colourOf = url =>
      Object.entries(byColour).find(([, u]) => u === url)?.[0] ?? null

    await db.productImage.deleteMany({ where: { productId: product.id } })
    await db.productImage.createMany({
      data: (p.gallery ?? []).map((url, position) => ({
        productId: product.id, url, position,
        alt: p.name, colourSlug: colourOf(url),
      })),
    })

    // Variants: every size crossed with every colour the piece comes in.
    const sizes = p.sizes?.length ? p.sizes : [null]
    const colours = p.colours?.length ? p.colours : [null]
    let position = 0
    for (const sizeSlug of sizes) {
      for (const colourSlug of colours) {
        await db.variant.upsert({
          where: {
            productId_sizeSlug_colourSlug: {
              productId: product.id, sizeSlug, colourSlug,
            },
          },
          update: {
            pricePaise: paise(p.price),
            compareAtPaise: p.mrp ? paise(p.mrp) : null,
            position: position++,
          },
          create: {
            productId: product.id, sizeSlug, colourSlug,
            pricePaise: paise(p.price),
            compareAtPaise: p.mrp ? paise(p.mrp) : null,
            // Prototype stock is per product; split it across variants so the
            // numbers are plausible rather than multiplied.
            stock: Math.max(1, Math.floor((p.stock ?? 0) / (sizes.length * colours.length))),
            position: position++,
          },
        })
      }
    }
    process.stdout.write(`  ${p.id}\n`)
  }

  // -------------------------------------------------------------- settings
  const defaults = {
    'shipping.freeAbovePaise': 149900,
    'shipping.flatRatePaise': 7900,
    'cod.enabled': true,
    'cod.feePaise': 5000,
    'dispatch.workingDays': 2,
    'order.numberPrefix': 'SC',
    'order.nextNumber': 1001,
  }
  for (const [key, value] of Object.entries(defaults)) {
    await db.setting.upsert({ where: { key }, update: {}, create: { key, value } })
  }

  // ----------------------------------------------------------- admin owner
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (email && password) {
    if (password.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters')
    await db.adminUser.upsert({
      where: { email },
      update: {},
      create: {
        email, name: process.env.ADMIN_NAME || 'Owner',
        passwordHash: await bcrypt.hash(password, 12),
        role: 'OWNER',
      },
    })
    console.log(`\nowner account ready for ${email}`)
  } else {
    console.log('\nno ADMIN_EMAIL / ADMIN_PASSWORD set — skipped creating an admin account')
  }
}

main()
  .then(async () => {
    const [products, variants] = await Promise.all([db.product.count(), db.variant.count()])
    console.log(`\nseeded ${products} products, ${variants} variants`)
    await db.$disconnect()
  })
  .catch(async e => {
    console.error(e)
    await db.$disconnect()
    process.exit(1)
  })
