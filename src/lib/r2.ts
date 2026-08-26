import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'node:crypto';
import type { UploadFolder } from './types';

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

/**
 * R2 speaks the S3 API, so the AWS SDK works unchanged. Region is fixed to
 * "auto" — R2 is global and rejects real AWS region names.
 */
function client(): S3Client {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${env('R2_ACCOUNT_ID')}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: env('R2_ACCESS_KEY_ID'),
      secretAccessKey: env('R2_SECRET_ACCESS_KEY'),
    },
  });
}

const SAFE_NAME = /[^a-zA-Z0-9._-]/g;

/**
 * Presign a direct browser -> R2 upload. The file never passes through our
 * function, which keeps us off Vercel's transfer meter and clear of the
 * request body size limit.
 *
 * `folder` keeps task attachments and taped photos in separate prefixes, so
 * the sweep script can tell at a glance what a stray object was meant to be.
 */
export async function presignUpload(
  filename: string,
  contentType: string,
  folder: UploadFolder = 'tasks',
) {
  const key = `${folder}/${randomUUID()}-${filename.replace(SAFE_NAME, '_').slice(-80)}`;

  const uploadUrl = await getSignedUrl(
    client(),
    new PutObjectCommand({ Bucket: env('R2_BUCKET'), Key: key, ContentType: contentType }),
    { expiresIn: 60 },
  );

  return { uploadUrl, key, publicUrl: `${env('R2_PUBLIC_URL').replace(/\/$/, '')}/${key}` };
}

/** Best-effort blob cleanup; a failure here must not fail the task delete. */
export async function deleteObject(key: string): Promise<void> {
  try {
    await client().send(new DeleteObjectCommand({ Bucket: env('R2_BUCKET'), Key: key }));
  } catch (error) {
    console.error('R2 delete failed for key %s', key, error);
  }
}
