import { revalidateTag } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { PRODUCTS_TAG } from '@/lib/products'
import { verifyWebhookSignature } from '@/lib/payments'
import { markPaid, markPaymentFailed } from '@/lib/orders'

/**
 * Razorpay telling us what happened, independently of the customer's browser.
 *
 * This exists because the browser is not reliable at the one moment that
 * matters. A payment succeeds, the customer's train goes into a tunnel, the
 * tab is closed -- and the money is taken while the order sits unpaid and its
 * stock quietly expires. The webhook is the path that does not depend on
 * anybody staying on the page.
 *
 * It is also the reason settling an order has to be idempotent: on a good day
 * both this and the browser report the same payment within a second of each
 * other.
 */
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export async function POST(request) {
  // The signature covers the bytes exactly as sent. Parsing the JSON and
  // re-serialising it changes the whitespace and the check then fails, so the
  // raw text is read first and parsed only after it has been verified.
  const raw = await request.text()
  const signature = request.headers.get('x-razorpay-signature')

  if (!verifyWebhookSignature(raw, signature)) {
    // Deliberately terse. An unsigned caller learns nothing about whether the
    // secret is set, which order ids exist, or what this endpoint does.
    return new Response('invalid signature', { status: 400 })
  }

  let event
  try {
    event = JSON.parse(raw)
  } catch {
    return new Response('bad body', { status: 400 })
  }

  const kind = event?.event
  const payment = event?.payload?.payment?.entity
  if (!payment?.order_id) {
    // Something we do not handle. 200, or Razorpay retries it for days.
    return Response.json({ ignored: kind ?? 'unknown' })
  }

  const order = await prisma.order.findUnique({
    where: { razorpayOrderId: payment.order_id },
    select: { id: true, number: true, totalPaise: true, paymentStatus: true },
  })
  if (!order) {
    // Not ours, or already cleaned up. Acknowledge so it is not retried.
    return Response.json({ ignored: 'unknown order' })
  }

  try {
    if (kind === 'payment.captured' || kind === 'order.paid') {
      // The amount is checked here too. The signature proves the message came
      // from Razorpay; it does not prove the sum is the one we asked for.
      if (payment.amount !== order.totalPaise || payment.currency !== 'INR') {
        console.error('webhook amount did not match', {
          number: order.number, paid: payment.amount, due: order.totalPaise,
        })
        return Response.json({ ignored: 'amount mismatch' })
      }
      const changed = await markPaid(order.id, { paymentId: payment.id })
      if (changed) revalidateTag(PRODUCTS_TAG)
      return Response.json({ ok: true, settled: changed })
    }

    if (kind === 'payment.failed') {
      const closed = await markPaymentFailed(
        order.id,
        `Payment failed at Razorpay${payment.error_description ? `: ${payment.error_description}` : '.'}`,
      )
      if (closed) revalidateTag(PRODUCTS_TAG)   // the stock went back
      return Response.json({ ok: true, cancelled: closed })
    }

    return Response.json({ ignored: kind })
  } catch (e) {
    console.error('razorpay webhook failed', kind, e)
    // A 500 asks Razorpay to send it again, which is what we want when the
    // database was briefly unreachable.
    return new Response('retry', { status: 500 })
  }
}
