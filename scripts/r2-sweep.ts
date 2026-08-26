/**
 * Finds R2 objects that no task or taped photo references and optionally
 * deletes them.
 *
 * The app cleans up after itself (deleting a task deletes its image; replacing
 * or cancelling discards the old blob), but a closed tab or dropped connection
 * mid-upload can still strand one. This is the safety net.
 *
 *   npm run r2:sweep            list orphans
 *   npm run r2:sweep -- --delete  delete them
 */
import 'dotenv/config';
import { DeleteObjectsCommand, ListObjectsV2Command, S3Client } from '@aws-sdk/client-s3';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';
import { migrationDatabaseUrl } from '../src/lib/env';
import { UPLOAD_FOLDERS } from '../src/lib/schemas';

const DELETE = process.argv.includes('--delete');
const BUCKET = process.env.R2_BUCKET;

function human(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 ** 2).toFixed(2)} MB`;
}

async function main() {
  if (!BUCKET) throw new Error('Missing environment variable: R2_BUCKET');

  const s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: migrationDatabaseUrl() }),
  });

  // Read the database FIRST. If a task or photo is created between the listing
  // and the delete, its blob is already in this set and can't be swept by
  // mistake.
  const [taskKeys, photoKeys] = await Promise.all([
    prisma.task.findMany({ select: { imageKey: true } }),
    prisma.photo.findMany({ select: { imageKey: true } }),
  ]);
  const referenced = new Set(
    [...taskKeys, ...photoKeys].map((r) => r.imageKey).filter((k): k is string => Boolean(k)),
  );

  const objects: { key: string; size: number }[] = [];
  for (const folder of UPLOAD_FOLDERS) {
    let token: string | undefined;
    do {
      const page = await s3.send(
        new ListObjectsV2Command({
          Bucket: BUCKET,
          Prefix: `${folder}/`,
          ContinuationToken: token,
        }),
      );
      for (const o of page.Contents ?? []) {
        if (o.Key) objects.push({ key: o.Key, size: o.Size ?? 0 });
      }
      token = page.NextContinuationToken;
    } while (token);
  }

  const orphans = objects.filter((o) => !referenced.has(o.key));
  const reclaimable = orphans.reduce((n, o) => n + o.size, 0);

  console.log(`\n  objects in bucket   : ${objects.length}`);
  console.log(`  referenced in app   : ${referenced.size}`);
  console.log(`  orphans             : ${orphans.length} (${human(reclaimable)})\n`);

  if (orphans.length === 0) {
    console.log('  Nothing to clean up.\n');
    await prisma.$disconnect();
    return;
  }

  for (const o of orphans) console.log(`    ${o.key}  (${human(o.size)})`);

  if (!DELETE) {
    console.log('\n  Dry run. Re-run with --delete to remove these.\n');
    await prisma.$disconnect();
    return;
  }

  // DeleteObjects caps at 1000 keys per call.
  for (let i = 0; i < orphans.length; i += 1000) {
    await s3.send(
      new DeleteObjectsCommand({
        Bucket: BUCKET,
        Delete: { Objects: orphans.slice(i, i + 1000).map((o) => ({ Key: o.key })) },
      }),
    );
  }
  console.log(`\n  Deleted ${orphans.length} orphan(s), reclaimed ${human(reclaimable)}.\n`);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
