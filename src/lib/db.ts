import { PrismaClient } from '@prisma/client'

// Prisma-Client als Singleton — verhindert im Dev-Modus (Hot Reload)
// das Erschöpfen der Datenbankverbindungen.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
