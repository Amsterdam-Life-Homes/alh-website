import { NextResponse } from 'next/server';
import { clean, readForm, saveLead } from '../../../lib/leads';

// Newsletter sign-ups are kept in Sanity (Lead, interest "Newsletter") until a
// mailing service is connected, and mailed to us so none can go unseen.
export async function POST(request: Request) {
  const form = await readForm(request);
  if (form instanceof NextResponse) return form;
  const { body, email } = form;
  const ok = await saveLead({ interest: 'Newsletter', email, newsletter: true, page: clean(body.page, 200) });
  return ok
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ ok: false, error: 'We could not sign you up just now. Please try again later.' }, { status: 503 });
}
