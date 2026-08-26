import { NextResponse } from 'next/server';
import { ZodError, z } from 'zod';
import { badRequest, serverError } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { deleteObject, presignUpload } from '@/lib/r2';
import { UPLOAD_FOLDERS, uploadRequestSchema } from '@/lib/schemas';

/** Hands the browser a short-lived URL to PUT one image straight into R2. */
export async function POST(request: Request) {
  try {
    const { filename, contentType, folder } = uploadRequestSchema.parse(await request.json());
    return NextResponse.json(await presignUpload(filename, contentType, folder));
  } catch (error) {
    if (error instanceof ZodError) return badRequest(error);
    return serverError('POST /api/upload', error);
  }
}

const discardSchema = z.object({ key: z.string().min(1).max(300) });

/**
 * Discards a blob that was uploaded but never attached to a saved task or
 * photo frame — the "attach an image, then press Cancel" case, which would
 * otherwise leak storage forever.
 *
 * Refuses any key a task or frame still points at, so this can never orphan a
 * live image no matter what the client sends.
 */
export async function DELETE(request: Request) {
  try {
    const { key } = discardSchema.parse(await request.json());

    if (!UPLOAD_FOLDERS.some((folder) => key.startsWith(`${folder}/`))) {
      return NextResponse.json({ error: 'Not an app upload' }, { status: 400 });
    }

    const [task, photo] = await Promise.all([
      prisma.task.findFirst({ where: { imageKey: key }, select: { id: true } }),
      prisma.photo.findFirst({ where: { imageKey: key }, select: { slot: true } }),
    ]);
    if (task || photo) {
      return NextResponse.json({ error: 'Image is in use' }, { status: 409 });
    }

    await deleteObject(key);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof ZodError) return badRequest(error);
    return serverError('DELETE /api/upload', error);
  }
}
