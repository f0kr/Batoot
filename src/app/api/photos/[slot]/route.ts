import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { badRequest, notFound, serverError } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { deleteObject } from '@/lib/r2';
import { photoSlotSchema, savePhotoSchema } from '@/lib/schemas';

type Context = { params: Promise<{ slot: string }> };

/** Hangs a new picture in one frame, replacing whatever was there. */
export async function PUT(request: Request, { params }: Context) {
  const { slot: raw } = await params;
  try {
    const slot = photoSlotSchema.parse(raw);
    const data = savePhotoSchema.parse(await request.json());

    // Swapping the picture orphans the old blob — drop it.
    const existing = await prisma.photo.findUnique({ where: { slot } });
    if (existing?.imageKey && existing.imageKey !== data.imageKey) {
      await deleteObject(existing.imageKey);
    }

    return NextResponse.json(
      await prisma.photo.upsert({ where: { slot }, create: { slot, ...data }, update: data }),
    );
  } catch (error) {
    if (error instanceof ZodError) return badRequest(error);
    return serverError(`PUT /api/photos/${raw}`, error);
  }
}

/** Resets the frame to its built-in duck drawing. */
export async function DELETE(_request: Request, { params }: Context) {
  const { slot: raw } = await params;
  try {
    const slot = photoSlotSchema.parse(raw);

    const existing = await prisma.photo.findUnique({ where: { slot } });
    if (!existing) return notFound();

    await prisma.photo.delete({ where: { slot } });
    if (existing.imageKey) await deleteObject(existing.imageKey);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    if (error instanceof ZodError) return badRequest(error);
    return serverError(`DELETE /api/photos/${raw}`, error);
  }
}
