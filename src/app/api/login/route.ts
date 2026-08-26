import { NextResponse } from 'next/server';
import { z } from 'zod';
import { SESSION_COOKIE, createSessionToken, safeEqual, sessionCookieOptions } from '@/lib/session';

const bodySchema = z.object({ password: z.string().min(1).max(200) });

export async function POST(request: Request) {
  const expected = process.env.APP_PASSWORD;
  if (!expected) {
    return NextResponse.json({ error: 'APP_PASSWORD is not configured' }, { status: 503 });
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter the password' }, { status: 400 });
  }

  if (!safeEqual(parsed.data.password, expected)) {
    // Deliberately vague, and no hint about length or which part was wrong.
    return NextResponse.json({ error: 'That password is not right' }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, await createSessionToken(expected), sessionCookieOptions);
  return response;
}

/** Sign out. */
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions, maxAge: 0 });
  return response;
}
