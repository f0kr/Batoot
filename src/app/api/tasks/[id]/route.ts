import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { badRequest, notFound, serverError } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { deleteObject } from '@/lib/r2';
import { updateTaskSchema } from '@/lib/schemas';

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const { id } = await params;
  try {
    const data = updateTaskSchema.parse(await request.json());
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) return notFound();

    // Swapping or clearing the image orphans the old blob — drop it.
    if ('imageKey' in data && existing.imageKey && data.imageKey !== existing.imageKey) {
      await deleteObject(existing.imageKey);
    }

    return NextResponse.json(await prisma.task.update({ where: { id }, data }));
  } catch (error) {
    if (error instanceof ZodError) return badRequest(error);
    return serverError(`PATCH /api/tasks/${id}`, error);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const { id } = await params;
  try {
    const existing = await prisma.task.findUnique({ where: { id } });
    if (!existing) return notFound();

    await prisma.task.delete({ where: { id } });
    if (existing.imageKey) await deleteObject(existing.imageKey);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return serverError(`DELETE /api/tasks/${id}`, error);
  }
}
