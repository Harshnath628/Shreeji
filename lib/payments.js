import 'server-only'
import crypto from 'node:crypto'
import { prisma } from '@/lib/prisma'

/**
 * Razorpay, reached over its REST API rather than through the SDK: it is two
 * endpoints and a pair of HMACs, and this way nothing stands between the code
 * and what is actually sent.
 *
 * Every secret is read at call time, never at import. The shop has to build
 * and run perfectly well before anyone has a Razorpay account, so the absence
 * of keys is a normal state here, not an error -- it simply means the online
 * payment option is not offered and the checkout falls back to cash.
 */

const API = 'https://api.razorpay.com/v1'

function keys() {
  const id = process.env.RAZORPAY_KEY_ID
  const secret = process.env.RAZORPAY_KEY_SECRET
  return id && secret ? { id, secret } : null
}

/** Whether online payment can be offered at all. */
export function onlineEnabled() {
  return keys() !== null
}

/** The key id the browser needs to open the payment window. Never the secret. */
export function publicKeyId() {
  return keys()?.id ?? null
}

async function call(path, { method = 'GET', body } = {}) {
  const k = keys()
  if (!k) throw new Error('RAZORPAY_NOT_CONFIGURED')

  const res = await fetch(`${API}${path}`, {
    method,
    headers: {
      Authorization: 'Basic ' + Buffer.from(`${k.id}:${k.secret}`).toString('base64'),
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  })

  const text = await res.text()
  let json
  try { json = JSON.parse(text) } catch { json = null }

  if (!res.ok) {
    // Razorpay's own description is the useful part; the rest is noise.
    const detail = json?.error?.description || text.slice(0, 200)
    throw new Error(`RAZORPAY_${res.status}: ${detail}`)
  }
  return json
}

/**
 * An order at Razorpay's end. Amounts are in paise on both sides, so nothing
 * is converted: a conversion is somewhere to lose a rupee.
 */
export function createRemoteOrder({ amountPaise, receipt, notes }) {
  return call('/orders', {
    method: 'POST',
    body: {
      amount: amountPaise,
      currency: 'INR',
      receipt,
      notes,
      // The customer should not be able to pay twice for one basket.
      payment_capture: 1,
    },
  })
}

export function fetchPayment(paymentId) {
  return call(`/payments/${encodeURIComponent(paymentId)}`)
}

/** Constant-time compare, so a wrong signature cannot be found a byte at a time. */
function sameDigest(a, b) {
  const x = Buffer.from(String(a), 'utf8')
  const y = Buffer.from(String(b), 'utf8')
  return x.length === y.length && crypto.timingSafeEqual(x, y)
}

/**
 * What the browser hands back after a payment. The signature is an HMAC of
 * "<order id>|<payment id>" under the key secret, so only Razorpay and this
 * server can produce it -- which is what makes a success callback from the
 * browser worth believing at all.
 */
export function verifyPaymentSignature({ orderId, paymentId, signature }) {
  const k = keys()
  if (!k || !orderId || !paymentId || !signature) return false
  const expected = crypto
    .createHmac('sha256', k.secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex')
  return sameDigest(expected, signature)
}

/**
 * The webhook's signature covers the raw body, so the body must be verified
 * exactly as it arrived -- parsed and re-serialised JSON will not match.
 */
export function verifyWebhookSignature(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!secret || !signature) return false
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  return sameDigest(expected, signature)
}

/** How long an unpaid order may hold its stock. */
export const HOLD_MINUTES = 20

/**
 * Stock taken by an order that was never paid for, given back.
 *
 * An online order reserves its stock before the customer is sent to pay,
 * because selling something twice and refunding one of them is far worse than
 * holding a piece for twenty minutes. The cost of that choice is this: most
 * people who open a payment window and change their mind never come back to
 * say so, and their hold has to expire on its own.
 *
 * It runs on the way into a checkout rather than on a schedule. The moment
 * stock matters is the moment someone else is trying to buy, and that is
 * exactly when this is called -- no cron, nothing to forget to configure.
 */
export async function releaseExpiredHolds() {
  const cutoff = new Date(Date.now() - HOLD_MINUTES * 60_000)

  const stale = await prisma.order.findMany({
    where: {
      status: 'PENDING',
      paymentMethod: 'RAZORPAY',
      paymentStatus: 'PENDING',
      placedAt: { lt: cutoff },
    },
    select: { id: true, items: { select: { variantId: true, quantity: true } } },
    take: 50,
  })
  if (!stale.length) return 0

  let released = 0
  for (const order of stale) {
    try {
      await prisma.$transaction(async tx => {
        // The status is in the where clause, so a payment that lands in the
        // same moment wins and the stock is not given back underneath it.
        const closed = await tx.order.updateMany({
          where: { id: order.id, status: 'PENDING', paymentStatus: 'PENDING' },
          data: { status: 'CANCELLED', paymentStatus: 'FAILED' },
        })
        if (closed.count !== 1) return

        for (const item of order.items) {
          if (!item.variantId) continue
          await tx.variant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          })
        }
        await tx.orderEvent.create({
          data: {
            orderId: order.id,
            status: 'CANCELLED',
            note: `Payment not completed within ${HOLD_MINUTES} minutes. Stock returned.`,
          },
        })
        released += 1
      })
    } catch (e) {
      // One stuck order must not stop the rest, nor the checkout that called this.
      console.error('releaseExpiredHolds failed for', order.id, e)
    }
  }
  return released
}
