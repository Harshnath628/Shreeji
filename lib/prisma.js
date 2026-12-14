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
 */
const buildPhase = process.env.NEXT_PHASE === 'phase-production-build'
const datasourceUrl =
  (buildPhase && process.env.DIRECT_URL) || process.env.DATABASE_URL

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(datasourceUrl ? { datasourceUrl } : {}),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
