'use server'

import { revalidateTag } from 'next/cache'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getCustomer } from '@/lib/customer'
import { PRODUCTS_TAG } from '@/lib/products'
import { nextOrderNumber, quoteCart } from '@/lib/checkout'
import {
  createRemoteOrder, fetchPayment, onlineEnabled, publicKeyId,
  releaseExpiredHolds, verifyPaymentSignature,
} from '@/lib/payments'
import { markPaid } from '@/lib/orders'
import { notify } from '@/lib/notify'
import { formatINR } from '@/lib/money'
import { SITE_URL } from '@/lib/site'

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
  paymentMethod: z.enum(['COD', 'RAZORPAY']),
})

/** The address and the basket, checked. Returns either `error` or `input`. */
function readForm(formData) {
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
  return { input, lines }
}

/**
 * The stock is taken and the order written in one transaction.
 *
 * The quantity stays in the where clause of every decrement, so if two people
 * buy the last piece at the same moment the second update matches no row and
 * the whole thing is rolled back. This is the only place an order is created,
 * for cash and for card alike -- what differs between them is the status it
 * is born with.
 */
async function writeOrder(input, quote, { status, paymentStatus, razorpayOrderId = null }) {
  // Read outside the transaction: it reads a cookie, and the account is only
  // ever a label on the order, never a condition of placing one.
  const signedInId = (await getCustomer())?.id ?? null

  return prisma.$transaction(async tx => {
    for (const item of quote.items) {
      const taken = await tx.variant.updateMany({
        where: { id: item.variantId, stock: { gte: item.quantity } },
        data: { stock: { decrement: item.quantity } },
      })
      if (taken.count !== 1) throw new Error(`SOLD_OUT:${item.productTitle}`)
    }

    const number = await nextOrderNumber(tx)

    const order = await tx.order.create({
      data: {
        number,
        status,
        /**
         * Who placed it, when they happened to be signed in.
         *
         * Read from the session, never from the form: an id in a form field
         * is whatever the browser sent, and one that could be edited would
         * let anybody file an order into a stranger's history. It stays null
         * for a guest, which is most orders and always will be, and an
         * account claims those by phone number the day it is made.
         */
        customerId: signedInId,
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
        paymentStatus,
        razorpayOrderId,
        customerNote: input.customerNote,
        items: { create: quote.items.map(({ stock, ...i }) => i) },
        events: {
          create: {
            status,
            note: razorpayOrderId
              ? 'Started on the website. Waiting for payment.'
              : 'Placed on the website.',
          },
        },
      },
    })

    return { number: order.number, id: order.id }
  })
}

/** What the shop is told when an order is worth packing. */
async function announce(order, input, quote, how) {
  await notify({
    subject: `New order ${order.number} — ${formatINR(quote.totalPaise)} ${how.subject}`,
    lines: [
      `${order.number} · ${formatINR(quote.totalPaise)} ${how.line}`,
      '',
      ...quote.items.map(i =>
        `${i.quantity} × ${i.productTitle}${i.variantLabel ? ` (${i.variantLabel})` : ''} — ${formatINR(i.lineTotalPaise)}`),
      '',
      `Items ${formatINR(quote.itemsSubtotalPaise)} · delivery ${formatINR(quote.shippingPaise)}`
        + (quote.codFeePaise ? ` · cash on delivery ${formatINR(quote.codFeePaise)}` : ''),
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
}

function orderFailure(e) {
  const msg = String(e?.message ?? '')
  if (msg.startsWith('SOLD_OUT:')) {
    return { error: `${msg.slice(9)} sold out while you were ordering. Nothing has been charged.` }
  }
  if (msg.startsWith('RAZORPAY_')) {
    console.error('razorpay refused the order', e)
    return { error: 'The payment service did not respond. Nothing has been charged — please try again, or choose cash on delivery.' }
  }
  console.error('placeOrder failed', e)
  return { error: 'Something went wrong placing the order. Nothing has been charged.' }
}

/**
 * One submit, two endings.
 *
 * Cash on delivery writes a confirmed order and is done. Card, UPI and the
 * rest write a pending order that is holding its stock, ask Razorpay for a
 * payment order, and hand the browser what it needs to open the payment
 * window. Nothing is confirmed on that path until a signature comes back.
 */
export async function placeOrderAction(_prev, formData) {
  const read = readForm(formData)
  if (read.error) return { error: read.error }
  const { input, lines } = read

  if (input.paymentMethod === 'RAZORPAY' && !onlineEnabled()) {
    return { error: 'Online payment is not available at the moment. Please choose cash on delivery.' }
  }

  // Anything whose payment window was opened and abandoned gives its stock
  // back now, before this basket is priced against what is left.
  if (input.paymentMethod === 'RAZORPAY' || onlineEnabled()) {
    try { await releaseExpiredHolds() } catch (e) { console.error('hold release failed', e) }
  }

  const quote = await quoteCart(lines, { paymentMethod: input.paymentMethod })
  if (quote.issues.length) return { error: quote.issues[0].reason, issues: quote.issues }
  if (!quote.items.length) return { error: 'Your basket is empty.' }

  try {
    if (input.paymentMethod === 'COD') {
      const created = await writeOrder(input, quote, {
        status: 'CONFIRMED',        // cash on delivery needs no payment first
        paymentStatus: 'PENDING',   // collected at the door
      })
      revalidateTag(PRODUCTS_TAG)
      await announce(created, input, quote, {
        subject: 'cash on delivery',
        line: 'to collect on delivery',
      })
      // The confirmation is reached by the order's id, not its number. Numbers
      // run in sequence, so a number in the URL would let anyone walk through
      // other people's names, phone numbers and addresses.
      return { ok: true, number: created.number, id: created.id }
    }

    /**
     * Razorpay's order comes first, ours second.
     *
     * If this call fails there is nothing of ours to unwind and no stock has
     * moved; an unpaid order at Razorpay's end that is never used costs
     * nothing. The other way round would leave stock held against an order
     * that can never be paid for.
     */
    const remote = await createRemoteOrder({
      amountPaise: quote.totalPaise,
      receipt: `cart-${Date.now()}`,
      notes: { shop: 'Shri Ji Collection', phone: input.phone, site: SITE_URL },
    })

    const created = await writeOrder(input, quote, {
      status: 'PENDING',
      paymentStatus: 'PENDING',
      razorpayOrderId: remote.id,
    })
    revalidateTag(PRODUCTS_TAG)   // the stock is held from this moment

    return {
      pay: {
        keyId: publicKeyId(),
        razorpayOrderId: remote.id,
        amountPaise: quote.totalPaise,
        orderId: created.id,
        number: created.number,
        name: input.customerName,
        phone: input.phone,
        email: input.email ?? '',
      },
    }
  } catch (e) {
    return orderFailure(e)
  }
}

/**
 * The payment, believed only once it has been proved.
 *
 * The browser is not a trustworthy narrator: anyone can call this action with
 * whatever they like. What makes the claim worth anything is the signature,
 * which only Razorpay and this server can produce. The amount is then checked
 * against Razorpay's own record of the payment as well, because a valid
 * signature proves the payment belongs to the order, not that it was for the
 * right sum.
 */
export async function confirmPaymentAction(payload) {
  const orderId = String(payload?.razorpay_order_id ?? '')
  const paymentId = String(payload?.razorpay_payment_id ?? '')
  const signature = String(payload?.razorpay_signature ?? '')

  if (!verifyPaymentSignature({ orderId, paymentId, signature })) {
    console.error('payment signature did not verify', { orderId, paymentId })
    return { error: 'We could not verify that payment. If money has left your account, contact us with your payment id and we will sort it out.' }
  }

  const order = await prisma.order.findUnique({
    where: { razorpayOrderId: orderId },
    include: { items: true },
  })
  if (!order) return { error: 'We could not find that order. Please contact us.' }

  // Already settled, by the webhook or by a second click. Say yes again.
  if (order.paymentStatus === 'PAID') {
    return { ok: true, id: order.id, number: order.number }
  }

  try {
    const payment = await fetchPayment(paymentId)
    const settled = payment.status === 'captured' || payment.status === 'authorized'
    if (!settled || payment.amount !== order.totalPaise || payment.currency !== 'INR') {
      console.error('payment did not match the order', {
        number: order.number, status: payment.status,
        paid: payment.amount, due: order.totalPaise,
      })
      return { error: 'That payment does not match the order. Nothing has been changed — please contact us.' }
    }
  } catch (e) {
    // Razorpay unreachable. The signature was good, so the payment is real;
    // the webhook will settle it. Do not fail the customer over this.
    console.error('could not read the payment back', e)
  }

  await markPaid(order.id, { paymentId, signature })

  const fresh = await prisma.order.findUnique({ where: { id: order.id } })
  await announce(
    { number: fresh.number },
    {
      customerName: fresh.customerName, phone: fresh.phone, email: fresh.email,
      addressLine1: fresh.addressLine1, addressLine2: fresh.addressLine2,
      landmark: fresh.landmark, city: fresh.city, state: fresh.state,
      pincode: fresh.pincode, customerNote: fresh.customerNote,
    },
    {
      items: order.items.map(i => ({
        quantity: i.quantity, productTitle: i.productTitle,
        variantLabel: i.variantLabel, lineTotalPaise: i.lineTotalPaise,
      })),
      itemsSubtotalPaise: fresh.itemsSubtotalPaise,
      shippingPaise: fresh.shippingPaise,
      codFeePaise: fresh.codFeePaise,
      totalPaise: fresh.totalPaise,
    },
    { subject: 'paid online', line: 'already paid' },
  )

  return { ok: true, id: order.id, number: order.number }
}
