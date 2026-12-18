import 'server-only'
import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'

/**
 * Customer accounts.
 *
 * Deliberately a separate cookie, a separate table and a separate session
 * store from the admin. They are different kinds of user with different
 * powers, and one bug that confused the two would hand the shop to a
 * stranger. Nothing here can ever authenticate into /admin.
 *
 * An account is never required. Checkout stays open to guests and always
 * will; the account is a convenience, not a gate.
 *
 * The phone number is the identity. It is what the courier calls, what the
 * client asks for on the phone, what the order is already keyed on, and the
 * one thing every customer of this shop reliably has. Email is optional.
 */

const COOKIE = 'shriji_customer'
const SESSION_DAYS = 60

const hashToken = token => crypto.createHash('sha256').update(token).digest('hex')

/** Same shape of work for a missing account as for a wrong password, so the
 *  two cannot be told apart by how long the answer takes. */
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO6Ii6mGnX7Qs1lM0Zq2qLq8vQKZ3Zq3y'

/** Ten digits, however it was typed: +91, spaces, dashes, a leading zero. */
export function normalisePhone(input) {
  const digits = String(input || '').replace(/\D/g, '')
  return digits.length > 10 ? digits.slice(-10) : digits
}

export function phoneLooksReal(phone) {
  return /^[6-9]\d{9}$/.test(phone)
}

async function startSession(customerId, { ip, userAgent } = {}) {
  const token = crypto.randomBytes(32).toString('hex')
  await prisma.customerSession.create({
    data: {
      tokenHash: hashToken(token),
      customerId,
      expiresAt: new Date(Date.now() + SESSION_DAYS * 86_400_000),
      ip, userAgent,
    },
  })
  const jar = await cookies()
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DAYS * 86_400,
  })
}

/**
 * Create an account.
 *
 * Returns `{ error }` rather than throwing, because every one of these is
 * something the person can fix in the form in front of them.
 */
export async function register({ name, phone, email, password, ip, userAgent }) {
  const n = String(name || '').trim()
  const p = normalisePhone(phone)
  const e = String(email || '').trim().toLowerCase() || null
  const pw = String(password || '')

  if (n.length < 2) return { error: 'Please tell us your name.' }
  if (!phoneLooksReal(p)) return { error: 'That does not look like an Indian mobile number.' }
  if (pw.length < 8) return { error: 'Please choose a password of at least 8 characters.' }
  if (e && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return { error: 'That email address does not look right.' }

  const clash = await prisma.customer.findFirst({
    where: { OR: [{ phone: p }, ...(e ? [{ email: e }] : [])] },
    select: { phone: true },
  })
  if (clash) {
    return {
      error: clash.phone === p
        ? 'There is already an account on that number. Try signing in.'
        : 'That email address is already on an account.',
    }
  }

  const customer = await prisma.customer.create({
    data: { name: n, phone: p, email: e, passwordHash: await bcrypt.hash(pw, 12) },
  })

  // Anything already ordered on this number becomes theirs to look at. The
  // order was placed by whoever held the phone; claiming it here is what
  // makes the account useful on the day it is made rather than the next
  // time they buy something.
  await prisma.order.updateMany({
    where: { phone: p, customerId: null },
    data: { customerId: customer.id },
  })

  await startSession(customer.id, { ip, userAgent })
  return { customer }
}

export async function signInCustomer({ phone, password, ip, userAgent }) {
  const p = normalisePhone(phone)
  const customer = await prisma.customer.findUnique({ where: { phone: p } })

  let ok = false
  try {
    ok = await bcrypt.compare(String(password || ''), customer?.passwordHash ?? DUMMY_HASH)
  } catch {
    ok = false
  }
  if (!customer || !customer.active || !ok) {
    return { error: 'That number and password do not match an account.' }
  }

  await prisma.customer.update({
    where: { id: customer.id },
    data: { lastLoginAt: new Date() },
  })
  await startSession(customer.id, { ip, userAgent })
  return { customer }
}

/** The signed-in customer, or null. Safe to call on any page. */
export async function getCustomer() {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  if (!token) return null

  const session = await prisma.customerSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { customer: true },
  })
  if (!session || session.expiresAt < new Date() || !session.customer.active) return null
  return session.customer
}

export async function requireCustomer(next = '/account') {
  const customer = await getCustomer()
  if (!customer) redirect(`/account/login?next=${encodeURIComponent(next)}`)
  return customer
}

export async function signOutCustomer() {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  if (token) {
    await prisma.customerSession.deleteMany({ where: { tokenHash: hashToken(token) } })
  }
  jar.delete(COOKIE)
}

export async function changePassword(customerId, { current, next }) {
  const customer = await prisma.customer.findUnique({ where: { id: customerId } })
  if (!customer) return { error: 'We could not find that account.' }
  if (!await bcrypt.compare(String(current || ''), customer.passwordHash)) {
    return { error: 'That is not your current password.' }
  }
  if (String(next || '').length < 8) return { error: 'The new password must be at least 8 characters.' }

  await prisma.customer.update({
    where: { id: customerId },
    data: { passwordHash: await bcrypt.hash(String(next), 12) },
  })
  // Every device is signed out, then this one is signed back in. Changing a
  // password usually means something went wrong, and a session elsewhere
  // that survives it is the whole problem; signing the person at the keyboard
  // straight back in is what stops that being a punishment.
  await prisma.customerSession.deleteMany({ where: { customerId } })
  await startSession(customerId)
  return { ok: true }
}

export async function pruneExpiredCustomerSessions() {
  await prisma.customerSession.deleteMany({ where: { expiresAt: { lt: new Date() } } })
}
