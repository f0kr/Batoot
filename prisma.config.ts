import 'dotenv/config';
import { defineConfig } from 'prisma/config';
import { migrationDatabaseUrl } from './src/lib/env';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // CLI only (migrate / db push / studio). The app runtime gets its
    // connection from the pg driver adapter in src/lib/prisma.ts.
    url: migrationDatabaseUrl(),
  },
});
