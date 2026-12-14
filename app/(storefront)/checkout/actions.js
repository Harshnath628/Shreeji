'use server'

import { revalidateTag } from 'next/cache'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { PRODUCTS_TAG } from '@/lib/products'
import { nextOrderNumber, quoteCart } from '@/lib/checkout'
import { notify } from '@/lib/notify'
import { formatINR } from '@/lib/money'

/** Priced on the server, for display. The browser never sets a price. */
export async function quoteAction(lines, paymentMethod) {
  const q = await quoteCart(lines, { paymentMethod })
  // The stock count is for our own checks; the customer does not need it.
  return { ...q, items: q.items.map(({ stock, ...rest }) => rest), settings: undefined }
}

const Address = z.object({
  customerName: z.string().trim().min(2, 'Please give a name for the delivery.'),
  // Strip a country code only when there is one. Plenty of real Indian
  // mobiles begin with 91 -- 9123456780 is a valid number, not a prefixed
  // one -- so only drop it when the digits are too long to be anything else.
  phone: z.string()
    .transform(v => {
      const d = String(v).replace(/\D/g, '')
      if (d.length === 12 && d.startsWith('91')) return d.slice(2)
      if (d.length === 11 && d.startsWith('0')) return d.slice(1)
      return d
    })
    .pipe(z.string().regex(/^[6-9]\d{9}$/, 'Please give a 10-digit Indian mobile number.')),
  email: z.union([z.literal(''), z.string().email('That email does not look right.')])
    .transform(v => v || null),
  addressLine1: z.string().trim().min(5, 'Please give the house and street.'),
  addressLine2: z.string().trim().optional().transform(v => v || null),
  landmark: z.string().trim().optional().transform(v => v || null),
  city: z.string().trim().min(2, 'Please give the town or city.'),
  state: z.string().trim().min(2, 'Please choose the state.'),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Please give a 6-digit PIN code.'),
  customerNote: z.string().trim().max(500).optional().transform(v => v || null),
  paymentMethod: z.enum(['COD']),
})

export async function placeOrderAction(_prev, formData) {
  let input
  try {
    input = Address.parse({
      ...Object.fromEntries(formData.entries()),
      paymentMethod: formData.get('paymentMethod') || 'COD',
    })
  } catch (e) {
    const first = e?.issues?.[0]
    return { error: first?.message ?? 'Please check the details and try again.' }
  }

  let lines
  try {
    lines = JSON.parse(formData.get('lines') || '[]')
  } catch {
    return { error: 'Your basket could not be read. Please try again.' }
  }
  if (!Array.isArray(lines) || lines.length === 0) {
    return { error: 'Your basket is empty.' }
  }

  // Priced again here, from the database, at the moment of ordering.
  const quote = await quoteCart(lines, { paymentMethod: input.paymentMethod })
  if (quote.issues.length) {
    return { error: quote.issues[0].reason, issues: quote.issues }
  }
  if (!quote.items.length) {
    return { error: 'Your basket is empty.' }
  }

  try {
    const created = await prisma.$transaction(async tx => {
      // Take the stock first, with the quantity still required in the where
      // clause. If two people buy the last one at once, the second update
      // matches no row and the whole transaction is rolled back.
      for (const item of quote.items) {
        const taken = await tx.variant.updateMany({
          where: { id: item.variantId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        })
        if (taken.count !== 1) {
          throw new Error(`SOLD_OUT:${item.productTitle}`)
        }
      }

      const number = await nextOrderNumber(tx)

      const order = await tx.order.create({
        data: {
          number,
          status: 'CONFIRMED',           // cash on delivery needs no payment first
          customerName: input.customerName,
          email: input.email,
          phone: input.phone,
          addressLine1: input.addressLine1,
          addressLine2: input.addressLine2,
          landmark: input.landmark,
          city: input.city,
          state: input.state,
          pincode: input.pincode,
          itemsSubtotalPaise: quote.itemsSubtotalPaise,
          shippingPaise: quote.shippingPaise,
          codFeePaise: quote.codFeePaise,
          totalPaise: quote.totalPaise,
          paymentMethod: input.paymentMethod,
          paymentStatus: 'PENDING',      // collected at the door
          customerNote: input.customerNote,
          items: {
            create: quote.items.map(({ stock, ...i }) => i),
          },
          events: {
            create: { status: 'CONFIRMED', note: 'Placed on the website.' },
          },
        },
      })

      return { number: order.number, id: order.id }
    })

    revalidateTag(PRODUCTS_TAG)   // stock changed

    // Written first, announced second. Nobody watches a database, so without
    // this an order can sit unseen; but a notification that fails must never
    // undo an order that succeeded, so this runs after the transaction and
    // swallows its own errors.
    await notify({
      subject: `New order ${created.number} — ${formatINR(quote.totalPaise)} cash on delivery`,
      lines: [
        `${created.number} · ${formatINR(quote.totalPaise)} to collect on delivery`,
        '',
        ...quote.items.map(i =>
          `${i.quantity} × ${i.productTitle}${i.variantLabel ? ` (${i.variantLabel})` : ''} — ${formatINR(i.lineTotalPaise)}`),
        '',
        `Items ${formatINR(quote.itemsSubtotalPaise)} · delivery ${formatINR(quote.shippingPaise)} · cash on delivery ${formatINR(quote.codFeePaise)}`,
        '',
        input.customerName,
        input.phone,
        input.email ?? '',
        [input.addressLine1, input.addressLine2, input.landmark].filter(Boolean).join(', '),
        `${input.city}, ${input.state} ${input.pincode}`,
        input.customerNote ? `\nNote from the customer: ${input.customerNote}` : '',
        '',
        'Open the shop manager to pack it.',
      ],
    })
    // The confirmation is reached by the order's id, not its number. Numbers
    // run in sequence, so a number in the URL would let anyone walk through
    // other people's names, phone numbers and addresses.
    return { ok: true, number: created.number, id: created.id }
  } catch (e) {
    const msg = String(e?.message ?? '')
    if (msg.startsWith('SOLD_OUT:')) {
      return { error: `${msg.slice(9)} sold out while you were ordering. Nothing has been charged.` }
    }
    console.error('placeOrder failed', e)
    return { error: 'Something went wrong placing the order. Nothing has been charged.' }
  }
}
