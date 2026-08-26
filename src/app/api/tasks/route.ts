import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import { badRequest, serverError } from '@/lib/http';
import { prisma } from '@/lib/prisma';
import { createTaskSchema } from '@/lib/schemas';

export async function GET() {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: [{ done: 'asc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json(tasks);
  } catch (error) {
    return serverError('GET /api/tasks', error);
  }
}

export async function POST(request: Request) {
  try {
    const data = createTaskSchema.parse(await request.json());
    const task = await prisma.task.create({ data });
    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) return badRequest(error);
    return serverError('POST /api/tasks', error);
  }
}
