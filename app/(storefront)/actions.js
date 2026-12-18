'use server'

import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getCustomer } from '@/lib/customer'
import { notify } from '@/lib/notify'
import { hasBought } from '@/lib/reviews'

/** Accepts a mobile number the way people actually type it. */
const phone = z.string()
  .transform(v => {
    const d = String(v).replace(/\D/g, '')
    if (d.length === 12 && d.startsWith('91')) return d.slice(2)
    if (d.length === 11 && d.startsWith('0')) return d.slice(1)
    return d
  })
  .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Please give a 10-digit Indian mobile number.'))

const Message = z.object({
  name: z.string().trim().min(2, 'Please tell us your name.'),
  phone,
  email: z.union([z.literal(''), z.string().email('That email does not look right.')])
    .transform(v => v || null),
  topic: z.string().trim().max(60).optional().transform(v => v || null),
  message: z.string().trim().min(5, 'Please tell us how we can help.').max(2000),
})

export async function sendMessageAction(_prev, formData) {
  let input
  try {
    input = Message.parse(Object.fromEntries(formData.entries()))
  } catch (e) {
    return { error: e?.issues?.[0]?.message ?? 'Please check the details and try again.' }
  }

  try {
    await prisma.contactMessage.create({ data: input })
  } catch (e) {
    console.error('contact message failed', e)
    return { error: 'We could not save that just now. Please try again in a moment.' }
  }

  // Saved first, told second: a notification that fails must not lose the message.
  await notify({
    subject: `New message from ${input.name}`,
    replyTo: input.email ?? undefined,
    lines: [
      `${input.name} — ${input.phone}`,
      input.email ? `Email: ${input.email}` : null,
      input.topic ? `About: ${input.topic}` : null,
      '',
      input.message,
      '',
      'Read it in the shop manager under Messages.',
    ],
  })

  return { ok: true }
}

const Subscribe = z.object({ phone })

export async function subscribeAction(_prev, formData) {
  let input
  try {
    input = Subscribe.parse({ phone: formData.get('phone') })
  } catch (e) {
    return { error: e?.issues?.[0]?.message ?? 'Please give a 10-digit mobile number.' }
  }

  try {
    // Asking twice is not an error, and re-asking undoes an earlier opt-out.
    await prisma.subscriber.upsert({
      where: { phone: input.phone },
      update: { unsubscribedAt: null },
      create: { phone: input.phone, source: 'footer' },
    })
  } catch (e) {
    console.error('subscribe failed', e)
    return { error: 'We could not save that just now. Please try again.' }
  }

  return { ok: true }
}

// ------------------------------------------------------------------ reviews

const Review = z.object({
  productId: z.string().trim().min(1),
  productHandle: z.string().trim().min(1),
  authorName: z.string().trim().min(2, 'Please tell us your name.').max(60),
  rating: z.coerce.number().int().min(1, 'Please choose a rating.').max(5),
  title: z.string().trim().max(90).optional().transform(v => v || null),
  body: z.string().trim().min(10, 'Please write a little more.').max(2000),
  email: z.union([z.literal(''), z.string().email('That email does not look right.')])
    .transform(v => v || null),
  phone: z.string().optional().transform(v => {
    const d = String(v || '').replace(/\D/g, '')
    return d.length >= 10 ? d.slice(-10) : null
  }),
  // A field no person can see and no person will fill in. Left alone it
  // proves nothing; filled in it is a bot, and the review is dropped on the
  // floor while the form says thank you.
  website: z.string().optional(),
})

export async function submitReviewAction(_prev, formData) {
  let input
  try {
    input = Review.parse(Object.fromEntries(formData.entries()))
  } catch (e) {
    return { error: e?.issues?.[0]?.message ?? 'Please check what you have written.' }
  }

  if (input.website) return { ok: true, pending: true }

  const product = await prisma.product.findUnique({
    where: { id: input.productId },
    select: { id: true, handle: true, title: true },
  })
  if (!product || product.handle !== input.productHandle) {
    return { error: 'We could not find that piece.' }
  }

  const customer = await getCustomer()
  const phone = input.phone ?? (customer?.phone ?? null)

  // One review per person per piece. Someone who wants to change their mind
  // can write to us; what this stops is the same review arriving nine times.
  if (phone || customer) {
    const already = await prisma.review.findFirst({
      where: {
        productId: product.id,
        OR: [
          ...(customer ? [{ customerId: customer.id }] : []),
          ...(phone ? [{ phone }] : []),
        ],
      },
      select: { id: true },
    })
    if (already) {
      return { error: 'You have already written about this piece. Thank you — we have it.' }
    }
  }

  const verified = await hasBought({
    phone,
    customerId: customer?.id ?? null,
    productHandle: product.handle,
  })

  try {
    await prisma.review.create({
      data: {
        productId: product.id,
        customerId: customer?.id ?? null,
        authorName: input.authorName,
        email: input.email ?? customer?.email ?? null,
        phone,
        rating: input.rating,
        title: input.title,
        body: input.body,
        verified,
        // PENDING, by the schema default. Nothing a stranger writes appears
        // on the shop until the client has read it.
      },
    })
  } catch (e) {
    console.error('review failed', e)
    return { error: 'We could not save that just now. Please try again in a moment.' }
  }

  await notify({
    subject: `New review — ${product.title} (${input.rating}/5)`,
    replyTo: input.email ?? undefined,
    lines: [
      `${input.authorName}${verified ? ' (verified buyer)' : ''} — ${input.rating} out of 5`,
      input.title ? `"${input.title}"` : null,
      '',
      input.body,
      '',
      'It is waiting in the shop manager under Reviews. Nothing shows on the site until you publish it.',
    ],
  })

  return { ok: true, pending: true }
}
