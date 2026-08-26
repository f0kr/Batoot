import { NextResponse } from 'next/server';
import { serverError } from '@/lib/http';
import { prisma } from '@/lib/prisma';

/**
 * Only the customised frames come back. A slot missing from this list is
 * showing its built-in duck drawing, which the client already has.
 */
export async function GET() {
  try {
    return NextResponse.json(await prisma.photo.findMany({ orderBy: { slot: 'asc' } }));
  } catch (error) {
    return serverError('GET /api/photos', error);
  }
}
