import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { GUIDES } from '../../../lib/guides';
import { clean, FAILED, readForm, saveLead } from '../../../lib/leads';
import { sendGuide } from '../../../lib/sendGuide';
import { facts } from '../../../site/content';

// Every site form lands here: the contact forms, the company quote form and
// the request for one of the free guides.
export async function POST(request: Request) {
  const form = await readForm(request);
  if (form instanceof NextResponse) return form;
  const { body, email } = form;
  // Somebody asks for a guide: the form says which one instead of an interest.
  const guide = clean(body.guide, 100);
  if (guide && !Object.hasOwn(GUIDES, guide)) return NextResponse.json({ ok: false, error: 'Please choose a guide.' }, { status: 422 });
  if (body.privacy !== 'yes') {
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
    ['Guide', guide],
  ].map(([l, v]) => [l, clean(v, 500)]).filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`);

  // The guide first, so our own mail can say whether it went out.
  const sent = guide ? await sendGuide(email, guide, clean(body.firstName, 200), randomUUID()) : false;
  if (guide) extra.push(sent ? 'Guide sent: yes, by email' : 'Guide sent: NO, please send it by hand');

  const ok = await saveLead({
    interest: guide ? `Guide ${GUIDES[guide].short}` : clean(body.interest, 100) || 'Unknown',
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
  const message = guide && !sent ? `Thank you. We have your request and will email you the guide ourselves, within ${facts.replyWithin}.` : undefined;
  return ok || sent ? NextResponse.json({ ok: true, message }) : NextResponse.json({ ok: false, error: FAILED }, { status: 503 });
}
