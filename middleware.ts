import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, isValidSessionToken } from '@/lib/session';

const PUBLIC_PATHS = ['/login', '/api/login', '/opengraph-image', '/icon.svg', '/apple-icon'];

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    return NextResponse.next();
  }

  const password = process.env.APP_PASSWORD;

  if (!password) {
    // Fail closed in production: an unset password must never mean "open to all".
    if (process.env.NODE_ENV === 'production') {
      return new NextResponse('APP_PASSWORD is not configured.', {
        status: 503,
        headers: { 'content-type': 'text/plain' },
      });
    }
    return NextResponse.next();
  }

  if (await isValidSessionToken(request.cookies.get(SESSION_COOKIE)?.value, password)) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Not authorised' }, { status: 401 });
  }

  const login = new URL('/login', request.url);
  if (pathname !== '/') login.searchParams.set('next', pathname + search);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
