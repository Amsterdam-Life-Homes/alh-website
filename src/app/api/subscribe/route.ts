import { NextResponse } from 'next/server';
import { clean, EMAIL_RE, isBot, saveLead } from '../../../lib/leads';

// Newsletter sign-ups are kept in Sanity (Lead, interest "Newsletter") until a
// mailing service is connected, and mailed to us so none can go unseen.
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
    if (!body || typeof body !== 'object') throw new Error();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request.' }, { status: 400 });
  }
  if (isBot(body)) return NextResponse.json({ ok: true });
  const email = clean(body.email, 200);
  if (!EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: 'Please enter a valid email address.' }, { status: 422 });
  }
  const ok = await saveLead({ interest: 'Newsletter', email, newsletter: true, page: clean(body.page, 200) });
  return ok
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ ok: false, error: 'We could not sign you up just now. Please try again later.' }, { status: 503 });
}
