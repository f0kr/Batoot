/**
 * Resolves the Postgres connection string.
 *
 * Vercel's Prisma Postgres integration injects STORAGE_DATABASE_URL (alongside
 * two byte-identical aliases, STORAGE_POSTGRES_URL and
 * STORAGE_PRISMA_DATABASE_URL, which this app ignores). Reading the injected
 * name directly means there is nothing to configure by hand on Vercel.
 *
 * DATABASE_URL takes precedence when set, so a pooled connection string can be
 * supplied later without touching code.
 */
function resolve(names: string[], purpose: string): string {
  for (const name of names) {
    const value = process.env[name];
    if (value) {
      if (value.startsWith('prisma')) {
        throw new Error(
          `${name} is an Accelerate URL (prisma://). The pg driver adapter needs a ` +
            'real postgres:// string — copy the one from your Prisma Postgres dashboard.',
        );
      }
      return value;
    }
  }
  throw new Error(`Missing ${purpose}: set one of ${names.join(' or ')}`);
}

/** Used by the running app. Prefers a pooled URL if one is configured. */
export const runtimeDatabaseUrl = () =>
  resolve(['DATABASE_URL', 'STORAGE_DATABASE_URL'], 'database connection string');

/**
 * Used by the Prisma CLI and the seed script. Prefers a direct (unpooled) host,
 * because DDL can't run through a transaction-mode pooler.
 */
export const migrationDatabaseUrl = () =>
  resolve(['DIRECT_URL', 'STORAGE_DATABASE_URL', 'DATABASE_URL'], 'database connection string');
