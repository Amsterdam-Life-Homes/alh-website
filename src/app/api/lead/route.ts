import { NextResponse } from 'next/server';
import { clean, EMAIL_RE, FAILED, isBot, saveLead } from '../../../lib/leads';

// Every site form lands here: the contact forms, the company quote form and
// the blog's guide request. Stored in Sanity and mailed to us.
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

  // Blog guide request: no interest field, but household, intent and moving date.
  const isGuide = !('interest' in body);
  const extra = [
    ['Name and role', body.nameRole], ['Employees relocating per year', body.volume],
    ['Household', body.household], ['Wants to', body.intent], ['Moving', body.moving], ['Notes', body.notes],
  ].map(([l, v]) => [l, clean(v, 500)]).filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`);

  const ok = await saveLead({
    interest: isGuide ? 'Guide PDF' : clean(body.interest, 100) || 'Unknown',
    firstName: clean(body.firstName, 200),
    lastName: clean(body.lastName, 200),
    email,
    phone: clean(body.phone, 200),
    budget: clean(body.budget, 200),
    message: [clean(body.message), ...extra].filter(Boolean).join('\n'),
    company: clean(body.company, 200),
    audience: clean(body.audience, 200),
    newsletter: body.newsletter === true,
    page: clean(body.page, 200),
  });
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ ok: false, error: FAILED }, { status: 503 });
}
