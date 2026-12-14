import 'server-only'
import { getShop } from '@/lib/shop'

/**
 * Tells the shop that something happened -- an order came in, someone wrote
 * a message. Nobody watches a database, so without this an order can sit
 * unseen.
 *
 * Sending needs two things the client controls: an address to send to, set in
 * the shop manager, and a RESEND_API_KEY in the environment. Until both exist
 * this records the attempt in the server log and returns quietly. It never
 * throws: a failed notification must not fail the order that caused it.
 */
export async function notify({ subject, lines, replyTo }) {
  try {
    const shop = await getShop()
    const to = shop['notify.email']
    const apiKey = process.env.RESEND_API_KEY
    const from = process.env.NOTIFY_FROM || 'Shreeji Collection <onboarding@resend.dev>'

    const body = lines.filter(Boolean).join('\n')

    if (!to || !apiKey) {
      console.log(
        `[notify] not sent (${!to ? 'no address set in the shop manager' : 'no RESEND_API_KEY'})\n` +
        `${subject}\n${body}`,
      )
      return { sent: false, reason: !to ? 'no-address' : 'no-key' }
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text: body,
        ...(replyTo ? { reply_to: replyTo } : {}),
      }),
    })

    if (!res.ok) {
      console.error('[notify] send failed', res.status, await res.text().catch(() => ''))
      return { sent: false, reason: 'send-failed' }
    }
    return { sent: true }
  } catch (e) {
    console.error('[notify] threw', e)
    return { sent: false, reason: 'error' }
  }
}
