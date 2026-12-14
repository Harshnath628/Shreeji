'use server'

import { prisma } from '@/lib/prisma'
import { formatINR } from '@/lib/money'

const normPhone = v => {
  const d = String(v ?? '').replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) return d.slice(2)
  if (d.length === 11 && d.startsWith('0')) return d.slice(1)
  return d
}

export async function trackOrderAction(_prev, formData) {
  const number = String(formData.get('number') ?? '').trim().toUpperCase()
  const phone = normPhone(formData.get('phone'))

  if (!number || !/^[6-9]\d{9}$/.test(phone)) {
    return { error: 'Please give your order number and the mobile number you ordered with.' }
  }

  // Both must match. The order number alone is guessable -- they run in
  // sequence -- so the phone number is what proves the order is yours. The
  // message is the same either way, so a wrong guess learns nothing about
  // whether that order number exists.
  const order = await prisma.order.findFirst({
    where: { number, phone },
    include: {
      items: true,
      events: { orderBy: { createdAt: 'asc' } },
    },
  })

  if (!order) {
    return { error: 'We could not find an order with that number and mobile number.' }
  }

  return {
    ok: true,
    order: {
      number: order.number,
      status: order.status,
      placedAt: order.placedAt.toISOString(),
      dispatchedAt: order.dispatchedAt?.toISOString() ?? null,
      deliveredAt: order.deliveredAt?.toISOString() ?? null,
      paymentMethod: order.paymentMethod,
      total: formatINR(order.totalPaise),
      city: order.city,
      state: order.state,
      pincode: order.pincode,
      items: order.items.map(i => ({
        id: i.id,
        title: i.productTitle,
        label: i.variantLabel,
        quantity: i.quantity,
        line: formatINR(i.lineTotalPaise),
        imageUrl: i.imageUrl,
      })),
      events: order.events.map(e => ({
        id: e.id,
        status: e.status,
        note: e.note,
        at: e.createdAt.toISOString(),
      })),
    },
  }
}
