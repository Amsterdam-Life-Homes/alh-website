import { timingSafeEqual } from 'node:crypto';
import { draftMode } from 'next/headers';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

// Turns the hidden portfolio on or off, for this browser only.
// On:  /api/preview?key=<PREVIEW_KEY>   Off: /api/preview?off=1
// Without a PREVIEW_KEY it works on test links and locally, never on production.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const draft = await draftMode();
  if (url.searchParams.has('off')) {
    draft.disable();
    return NextResponse.redirect(new URL('/', url));
  }
  const secret = process.env.PREVIEW_KEY;
  const given = Buffer.from(url.searchParams.get('key') ?? '');
  const ok = secret
    ? given.length === Buffer.byteLength(secret) && timingSafeEqual(given, Buffer.from(secret))
    : process.env.VERCEL_ENV !== 'production' && (process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV === 'development');
  if (!ok) return new NextResponse('Not found', { status: 404 });
  draft.enable();
  return NextResponse.redirect(new URL('/properties', url));
}
