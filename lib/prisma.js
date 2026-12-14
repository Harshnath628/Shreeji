import { PrismaClient } from '@prisma/client'

// Next reloads modules on every edit in development, which would open a new
// pool each time and exhaust Supabase's connection limit. Keep one on global.
const globalForPrisma = globalThis

/**
 * Two poolers, used for two different jobs.
 *
 * At runtime each serverless instance talks to the transaction pooler with
 * connection_limit=1, which is what keeps a burst of traffic from exhausting
 * Postgres. That same limit starves a build: `next build` pre-renders every
 * product page and the sitemap at once inside a single process, so the
 * queries queue behind one connection and time out after ten seconds.
 *
 * During the build we therefore use the session pooler instead, which is
 * happy with concurrent connections. Nothing about the running site changes.
 *
 * "Happy with concurrent connections" is not the same as unlimited, though.
 * Left unbounded, a build that pre-renders every page at once opens enough
 * connections for the pooler to start refusing them, and the build dies on
 * whichever page happened to ask next. A modest ceiling makes the queries
 * queue instead of fail.
 */
const buildPhase = process.env.NEXT_PHASE === 'phase-production-build'

function bounded(url, { connection_limit, pool_timeout }) {
  try {
    const u = new URL(url)
    if (!u.searchParams.has('connection_limit')) u.searchParams.set('connection_limit', connection_limit)
    if (!u.searchParams.has('pool_timeout')) u.searchParams.set('pool_timeout', pool_timeout)
    return u.toString()
  } catch {
    return url   // not a URL we can parse; leave it exactly as given
  }
}

const datasourceUrl = buildPhase && process.env.DIRECT_URL
  ? bounded(process.env.DIRECT_URL, { connection_limit: 5, pool_timeout: 30 })
  : process.env.DATABASE_URL

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
