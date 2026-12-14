'use server'

import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { notify } from '@/lib/notify'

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
