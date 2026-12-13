import 'server-only'
import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'

const COOKIE = 'shreeji_admin'
const SESSION_DAYS = 7

/**
 * The cookie holds a random token; the database holds only its SHA-256.
 * Someone who reads the session table still cannot sign in as anyone.
 */
const hashToken = token => crypto.createHash('sha256').update(token).digest('hex')

/** A valid bcrypt hash of nothing in particular, to compare against when the
 *  email does not exist — so a missing account takes as long as a wrong
 *  password and cannot be detected by timing. */
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO6Ii6mGnX7Qs1lM0Zq2qLq8vQKZ3Zq3y'

export async function signIn({ email, password, ip, userAgent }) {
  const user = await prisma.adminUser.findUnique({
    where: { email: String(email || '').trim().toLowerCase() },
  })

  let ok = false
  try {
    ok = await bcrypt.compare(String(password || ''), user?.passwordHash ?? DUMMY_HASH)
  } catch {
    ok = false
  }
  if (!user || !user.active || !ok) return null

  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86_400_000)

  await prisma.session.create({
    data: { tokenHash: hashToken(token), userId: user.id, expiresAt, ip, userAgent },
  })
  await prisma.adminUser.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  })

  const jar = await cookies()
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DAYS * 86_400,
  })

  return user
}

/** The signed-in admin, or null. */
export async function getAdmin() {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  if (!token) return null

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  })
  if (!session || session.expiresAt < new Date() || !session.user.active) return null
  return session.user
}

/** Use at the top of every protected layout. */
export async function requireAdmin() {
  const admin = await getAdmin()
  if (!admin) redirect('/admin/login')
  return admin
}

export async function signOut() {
  const jar = await cookies()
  const token = jar.get(COOKIE)?.value
  if (token) {
    // Delete the row, so the session is dead even if the cookie survives.
    await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } })
  }
  jar.delete(COOKIE)
}

/** Housekeeping, called on sign-in pages. */
export async function pruneExpiredSessions() {
  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } })
}
