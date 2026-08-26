import { NextResponse } from 'next/server';
import { ZodError } from 'zod';

export function badRequest(error: ZodError) {
  return NextResponse.json(
    { error: 'Invalid request', issues: error.issues.map((i) => i.message) },
    { status: 400 },
  );
}

export function serverError(context: string, error: unknown) {
  console.error(context, error);
  return NextResponse.json({ error: 'Something went wrong' }, { status: 500 });
}

export function notFound() {
  return NextResponse.json({ error: 'Task not found' }, { status: 404 });
}
