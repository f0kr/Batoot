import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@/generated/prisma/client';
import { runtimeDatabaseUrl } from './env';

/**
 * Prisma 7 requires a driver adapter for every database. Prisma Postgres speaks
 * plain TCP, so the generic `pg` adapter is the right one — there is no
 * Prisma-Postgres-specific adapter.
 */
function createClient(): PrismaClient {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString: runtimeDatabaseUrl() }),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });
}

// Reused across hot reloads in dev and warm invocations in production.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createClient();

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
