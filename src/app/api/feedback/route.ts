import { NextResponse } from 'next/server';
import { attempt, busy, clean, readBody } from '../../../lib/leads';

// Notes from the feedback mode (src/components/feedback.ts) go to our own inbox.
// The number in the subject is how we tell our own notes from somebody else's.
export async function POST(request: Request) {
  const body = await readBody(request, 100_000);
  if (body instanceof NextResponse) return body;
  const id = clean(body.id, 36);
  const code = clean(body.code, 4);
  const text = clean(body.text, 90_000);
  const count = Number(body.count) || 0;
  if (!/^[\w-]{20,36}$/.test(id) || !/^\d{4}$/.test(code) || !text) return NextResponse.json({ ok: false }, { status: 422 });
  const refused = busy(request);
  if (refused) return refused;
  const ok = await attempt('feedback', async () => {
    const { RESEND_API_KEY: key, LEAD_EMAIL_TO: to, LEAD_EMAIL_FROM: from } = process.env;
    if (!key || !to || !from) return false;
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `feedback-${id}` },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ from, to: [to], subject: `Website feedback ${code}: ${count} ${count === 1 ? 'punt' : 'punten'}`, text }),
    });
    if (!res.ok) throw new Error(`mail service answered ${res.status}`);
    return true;
  });
  return NextResponse.json({ ok }, { status: ok ? 200 : 503 });
}
