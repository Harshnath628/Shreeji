import 'server-only'
import { prisma } from '@/lib/prisma'

/**
 * This is deliberately NOT in the checkout's actions file.
 *
 * Everything exported from a 'use server' module is an endpoint the browser
 * can call by name, with arguments of its choosing. A `markPaid` sitting
 * there would be a button on the internet marked "treat my order as paid",
 * and nothing about the file it lived in would have said so.
 *
 * Idempotent, because the browser and the webhook both race to call it after
 * a successful payment and whichever arrives second must change nothing. The
 * status is in the where clause rather than checked first, so two callers
 * landing together cannot both win.
 */
export async function markPaid(orderId, { paymentId, signature = null }) {
  const updated = await prisma.order.updateMany({
    where: { id: orderId, paymentStatus: { not: 'PAID' } },
    data: {
      status: 'CONFIRMED',
      paymentStatus: 'PAID',
      razorpayPaymentId: paymentId,
      razorpaySignature: signature,
    },
  })
  if (updated.count === 1) {
    await prisma.orderEvent.create({
      data: { orderId, status: 'CONFIRMED', note: `Paid online. Razorpay payment ${paymentId}.` },
    })
  }
  return updated.count === 1
}

/**
 * A payment that Razorpay says failed. The order is closed and its stock
 * returned, rather than left to time out, so the piece is back on sale at
 * once.
 */
export async function markPaymentFailed(orderId, reason) {
  return prisma.$transaction(async tx => {
    const closed = await tx.order.updateMany({
      where: { id: orderId, status: 'PENDING', paymentStatus: 'PENDING' },
      data: { status: 'CANCELLED', paymentStatus: 'FAILED' },
    })
    if (closed.count !== 1) return false

    const items = await tx.orderItem.findMany({
      where: { orderId }, select: { variantId: true, quantity: true },
    })
    for (const item of items) {
      if (!item.variantId) continue
      await tx.variant.update({
        where: { id: item.variantId },
        data: { stock: { increment: item.quantity } },
      })
    }
    await tx.orderEvent.create({
      data: { orderId, status: 'CANCELLED', note: reason || 'Payment failed. Stock returned.' },
    })
    return true
  })
}
