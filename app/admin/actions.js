'use server'

import { revalidatePath, revalidateTag } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { requireAdmin, signIn, signOut } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { PRODUCTS_TAG } from '@/lib/products'
import { REVIEWS_TAG } from '@/lib/reviews'
import { RULE_FIELDS, SHOP_FIELDS, SHOP_TAG } from '@/lib/shop'
import { SETTINGS_TAG } from '@/lib/checkout'
import { toPaise } from '@/lib/money'

// ------------------------------------------------------------------- access

export async function signInAction(_prev, formData) {
  const email = formData.get('email')
  const password = formData.get('password')

  const user = await signIn({ email, password })
  // One message for both cases, so it cannot be used to discover which
  // email addresses have accounts.
  if (!user) return { error: 'Those details did not match an account.' }

  redirect('/admin')
}

export async function signOutAction() {
  await signOut()
  redirect('/admin/login')
}

// ----------------------------------------------------------------- products

const Variant = z.object({
  sizeSlug: z.string().nullish().transform(v => v || null),
  colourSlug: z.string().nullish().transform(v => v || null),
  sku: z.string().trim().nullish().transform(v => v || null),
  price: z.coerce.number().min(0),
  compareAt: z.coerce.number().min(0).nullish(),
  stock: z.coerce.number().int().min(0),
  weightGrams: z.coerce.number().int().min(0).nullish(),
})

const Image = z.object({
  url: z.string().trim().min(1),
  alt: z.string().trim().nullish().transform(v => v || null),
  colourSlug: z.string().nullish().transform(v => v || null),
})

const ProductInput = z.object({
  id: z.string().nullish(),
  handle: z.string().trim().min(1, 'A web address is needed')
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Lower case letters, numbers and hyphens only'),
  title: z.string().trim().min(1, 'A name is needed'),
  blurb: z.string().trim().nullish(),
  detail: z.string().trim().nullish(),
  fabric: z.string().trim().nullish(),
  work: z.string().trim().nullish(),
  care: z.string().trim().nullish(),
  includes: z.array(z.string().trim()).default([]),
  occasions: z.array(z.string()).default([]),
  tags: z.array(z.string().trim()).default([]),
  categorySlug: z.string().nullish().transform(v => v || null),
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']),
  featured: z.boolean().default(false),
  seoTitle: z.string().trim().nullish(),
  seoDesc: z.string().trim().nullish(),
  images: z.array(Image).default([]),
  variants: z.array(Variant).min(1, 'At least one size or colour is needed'),
})

export async function saveProductAction(_prev, formData) {
  await requireAdmin()

  // The repeating parts (images, variants, occasions) come through as JSON
  // because they are dynamic; the plain fields come through as normal inputs.
  const list = v => String(v || '').split(',').map(x => x.trim()).filter(Boolean)

  let input
  try {
    input = ProductInput.parse({
      ...JSON.parse(formData.get('payload')),
      blurb: formData.get('blurb'),
      detail: formData.get('detail'),
      fabric: formData.get('fabric'),
      work: formData.get('work'),
      care: formData.get('care'),
      includes: list(formData.get('includes')),
      tags: list(formData.get('tags')),
      categorySlug: formData.get('categorySlug'),
      status: formData.get('status') || 'DRAFT',
      featured: formData.get('featured') === 'on',
    })
  } catch (e) {
    const first = e?.issues?.[0]
    return { error: first ? `${first.path.join('.')}: ${first.message}` : 'That could not be saved.' }
  }

  // Two variants cannot describe the same size and colour.
  const seen = new Set()
  for (const v of input.variants) {
    const key = `${v.sizeSlug}|${v.colourSlug}`
    if (seen.has(key)) return { error: 'The same size and colour appears twice.' }
    seen.add(key)
  }

  const clash = await prisma.product.findFirst({
    where: { handle: input.handle, NOT: input.id ? { id: input.id } : undefined },
    select: { id: true },
  })
  if (clash) return { error: 'Another item already uses that web address.' }

  const fields = {
    handle: input.handle,
    title: input.title,
    blurb: input.blurb || null,
    detail: input.detail || null,
    fabric: input.fabric || null,
    work: input.work || null,
    care: input.care || null,
    includes: input.includes.filter(Boolean),
    occasions: input.occasions,
    tags: input.tags.filter(Boolean),
    categorySlug: input.categorySlug,
    status: input.status,
    featured: input.featured,
    seoTitle: input.seoTitle || null,
    seoDesc: input.seoDesc || null,
  }

  const productId = await prisma.$transaction(async tx => {
    const product = input.id
      ? await tx.product.update({ where: { id: input.id }, data: fields })
      : await tx.product.create({ data: fields })

    await tx.productImage.deleteMany({ where: { productId: product.id } })
    if (input.images.length) {
      await tx.productImage.createMany({
        data: input.images.map((img, position) => ({
          productId: product.id, url: img.url, alt: img.alt,
          colourSlug: img.colourSlug, position,
        })),
      })
    }

    // Variants are matched on size+colour so that existing ones keep their
    // id, and any order that points at them keeps pointing at them.
    const existing = await tx.variant.findMany({ where: { productId: product.id } })
    const keyOf = v => `${v.sizeSlug}|${v.colourSlug}`
    const wanted = new Map(input.variants.map(v => [keyOf(v), v]))

    for (const old of existing) {
      if (!wanted.has(keyOf(old))) {
        await tx.variant.delete({ where: { id: old.id } })
      }
    }

    let position = 0
    for (const [key, v] of wanted) {
      const match = existing.find(e => keyOf(e) === key)
      const data = {
        sku: v.sku,
        pricePaise: toPaise(v.price),
        compareAtPaise: v.compareAt ? toPaise(v.compareAt) : null,
        stock: v.stock,
        weightGrams: v.weightGrams ?? null,
        position: position++,
      }
      if (match) {
        await tx.variant.update({ where: { id: match.id }, data })
      } else {
        await tx.variant.create({
          data: { ...data, productId: product.id, sizeSlug: v.sizeSlug, colourSlug: v.colourSlug },
        })
      }
    }

    return product.id
  })

  revalidateTag(PRODUCTS_TAG)
  revalidatePath('/admin/products')
  revalidatePath('/shop')
  revalidatePath(`/product/${input.handle}`)
  revalidatePath('/')
  redirect('/admin/products?saved=1')
}

export async function deleteProductAction(id) {
  await requireAdmin()

  // If anything has ever been ordered, archive instead of deleting, so the
  // order history keeps its product.
  const sold = await prisma.orderItem.count({ where: { variant: { productId: id } } })
  if (sold > 0) {
    await prisma.product.update({ where: { id }, data: { status: 'ARCHIVED' } })
  } else {
    await prisma.product.delete({ where: { id } })
  }

  revalidateTag(PRODUCTS_TAG)
  revalidatePath('/admin/products')
  revalidatePath('/shop')
  redirect('/admin/products')
}

export async function setStatusAction(formData) {
  await requireAdmin()
  const id = String(formData.get('id'))
  const status = String(formData.get('status'))
  await prisma.product.update({ where: { id }, data: { status } })
  revalidateTag(PRODUCTS_TAG)
  revalidatePath('/admin/products')
  revalidatePath('/shop')
}

// ------------------------------------------------------------------- orders

export async function updateOrderStatusAction(formData) {
  const admin = await requireAdmin()
  const orderId = String(formData.get('orderId'))
  const status = String(formData.get('status'))
  const note = String(formData.get('note') || '') || null

  const stamps = {}
  if (status === 'DISPATCHED') stamps.dispatchedAt = new Date()
  if (status === 'DELIVERED') stamps.deliveredAt = new Date()

  await prisma.$transaction([
    prisma.order.update({ where: { id: orderId }, data: { status, ...stamps } }),
    prisma.orderEvent.create({
      data: { orderId, status, note, byUserId: admin.id },
    }),
  ])

  revalidatePath('/admin/orders')
  revalidatePath(`/admin/orders/${orderId}`)
}

/* ---------- messages, subscribers and shop details ---------- */

export async function setMessageStatusAction(formData) {
  await requireAdmin()
  const id = String(formData.get('id') ?? '')
  const status = String(formData.get('status') ?? '')
  if (!id || !['NEW', 'READ', 'REPLIED'].includes(status)) return

  await prisma.contactMessage.update({
    where: { id },
    data: { status, readAt: status === 'NEW' ? null : new Date() },
  })
  revalidatePath('/admin/messages')
}

export async function deleteMessageAction(id) {
  await requireAdmin()
  await prisma.contactMessage.delete({ where: { id } })
  revalidatePath('/admin/messages')
}

export async function removeSubscriberAction(id) {
  await requireAdmin()
  await prisma.subscriber.update({
    where: { id },
    data: { unsubscribedAt: new Date() },
  })
  revalidatePath('/admin/subscribers')
}

export async function saveShopDetailsAction(_prev, formData) {
  await requireAdmin()

  const entries = Object.keys(SHOP_FIELDS).map(key => [key, String(formData.get(key) ?? '').trim()])

  // The delivery rules are numbers, not text, and money is stored in paise.
  // A blank or nonsense entry keeps the value that is already there rather
  // than quietly turning a delivery charge into zero.
  for (const [key, f] of Object.entries(RULE_FIELDS)) {
    if (f.type === 'bool') {
      entries.push([key, formData.get(key) === 'on'])
      continue
    }
    const raw = String(formData.get(key) ?? '').trim()
    if (raw === '') continue
    const n = Number(raw)
    if (!Number.isFinite(n) || n < 0) continue
    entries.push([key, f.type === 'money' ? Math.round(n * 100) : Math.round(n)])
  }

  try {
    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.setting.upsert({
          where: { key },
          update: { value },
          create: { key, value },
        }),
      ),
    )
  } catch (e) {
    console.error('saving shop details failed', e)
    return { error: 'Could not save those just now. Please try again.' }
  }

  // The policy pages, the footer and the contact page read the first set;
  // the shipping page and the checkout read the second.
  revalidateTag(SHOP_TAG)
  revalidateTag(SETTINGS_TAG)
  return { ok: true }
}

// ------------------------------------------------------------------ reviews

/**
 * Publishing, hiding or rejecting a review.
 *
 * Both tags are cleared, not just the reviews one: the stars on a product
 * card are folded into the catalogue so a shop grid needs one query rather
 * than thirty, which means publishing a review changes the catalogue too.
 */
export async function setReviewStatusAction(formData) {
  await requireAdmin()
  const id = String(formData.get('id') || '')
  const status = String(formData.get('status') || '')
  if (!id || !['PENDING', 'PUBLISHED', 'REJECTED'].includes(status)) return

  const current = await prisma.review.findUnique({
    where: { id },
    select: { publishedAt: true },
  })
  if (!current) return

  await prisma.review.update({
    where: { id },
    data: {
      status,
      // Stamped the first time it goes up and never again, so a review that
      // is hidden and later restored keeps its original date instead of
      // jumping to the top of the list as if it were new.
      ...(status === 'PUBLISHED' && !current.publishedAt ? { publishedAt: new Date() } : {}),
    },
  })

  revalidateTag(REVIEWS_TAG)
  revalidateTag(PRODUCTS_TAG)
  revalidatePath('/admin/reviews')
}

export async function replyToReviewAction(_prev, formData) {
  await requireAdmin()
  const id = String(formData.get('id') || '')
  const reply = String(formData.get('reply') || '').trim()
  if (!id) return { error: 'Which review?' }

  await prisma.review.update({
    where: { id },
    data: reply
      ? { reply, repliedAt: new Date() }
      : { reply: null, repliedAt: null },
  })

  revalidateTag(REVIEWS_TAG)
  revalidatePath('/admin/reviews')
  return { ok: true }
}

export async function deleteReviewAction(formData) {
  await requireAdmin()
  const id = String(formData.get('id') || '')
  if (!id) return
  await prisma.review.delete({ where: { id } })
  revalidateTag(REVIEWS_TAG)
  revalidateTag(PRODUCTS_TAG)
  revalidatePath('/admin/reviews')
}
