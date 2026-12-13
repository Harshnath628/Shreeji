import { PrismaClient } from '@prisma/client'

// Next reloads modules on every edit in development, which would open a new
// pool each time and exhaust Supabase's connection limit. Keep one on global.
const globalForPrisma = globalThis

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
