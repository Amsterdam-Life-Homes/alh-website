import { NextResponse } from 'next/server';
import { clean, FAILED, readForm, saveLead } from '../../../lib/leads';

// Every site form lands here: the contact forms, the company quote form and
// the blog's guide request.
export async function POST(request: Request) {
  const form = await readForm(request);
  if (form instanceof NextResponse) return form;
  const { body, email } = form;
  // Blog guide request: no interest field, but household, intent and moving date.
  const isGuide = !('interest' in body);
  if (!isGuide && body.privacy !== 'yes') {
    return NextResponse.json({ ok: false, error: 'Please agree to the privacy policy so we may answer you.' }, { status: 422 });
  }
  // Every field is mandatory. The form sends each field it shows, so an empty one was skipped.
  if (Object.entries(body).some(([k, v]) => k !== 'website' && typeof v === 'string' && !v.trim())) {
    return NextResponse.json({ ok: false, error: 'Please fill in all the fields.' }, { status: 422 });
  }
  const extra = [
    ['Where', body.where], ['Living area in m2', body.area], ['Bedrooms', body.bedrooms], ['Energy label', body.energy], ['Furnished', body.furnishing],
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
