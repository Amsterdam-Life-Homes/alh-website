import 'server-only';
import { randomUUID } from 'node:crypto';
import { checkBotId } from 'botid/server';
import { after, NextResponse } from 'next/server';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const FAILED = 'Something went wrong and your message was not sent. Please try again, or use the email address on this page.';
export const clean = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// At most 6 requests per 10 minutes from one address. Kept in memory, so each
// server counts for itself: it stops a simple flood, not a determined one. The
// address is never written down. A Vercel Firewall rule can be added on top.
const WINDOW = 10 * 60_000;
const seen = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const recent = (seen.get(ip) ?? []).filter((t) => now - t < WINDOW);
  recent.push(now);
  seen.set(ip, recent);
  if (seen.size > 5000) for (const [k, v] of seen) if (now - v[v.length - 1] > WINDOW) seen.delete(k);
  return recent.length > 6;
}

// Vercel BotID, an invisible captcha: the browser solves a puzzle in the background
// (src/instrumentation-client.ts, same level there). If the check itself is down,
// the request goes through: better one spam message than a lost client.
async function isScript() {
  try {
    const { isBot: bot } = await checkBotId({ advancedOptions: { checkLevel: 'basic' } });
    if (bot) console.warn('[lead] refused by BotID');
    return bot;
  } catch (e) {
    console.error('[lead] BotID check failed:', (e as Error)?.message);
    return false;
  }
}

const refuse = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

type Body = Record<string, unknown>;

/** Our own page, not too long, readable, and sent by a person. Returns the fields, or the refusal to send back. */
export async function readBody(request: Request, max = 20_000): Promise<Body | NextResponse> {
  const origin = request.headers.get('origin');
  if (origin && origin.replace(/^https?:\/\//, '') !== request.headers.get('host')) return refuse('Invalid request.', 403);
  const text = await request.text();
  if (text.length > max) return refuse('Your message is too long. Please shorten it, or email us.', 413);
  let body: Body;
  try {
    body = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
  } catch {
    return refuse('Invalid request.', 400);
  }
  if (isBot(body)) return NextResponse.json({ ok: true });
  if (await isScript()) return refuse('We could not check that you are a person. Please reload the page and try again, or use the email address on this page.', 403);
  return body;
}

/** Refuses an address that sends too much in a short time. */
export const busy = (request: Request) => (tooMany(request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')
  ? refuse('You have sent several requests in a short time. Please wait a few minutes, or use the email address on this page.', 429)
  : null);

/** The checks every form shares. */
export async function readForm(request: Request): Promise<{ body: Body; email: string } | NextResponse> {
  const body = await readBody(request);
  if (body instanceof NextResponse) return body;
  const email = clean(body.email, 200);
  if (!EMAIL_RE.test(email)) return refuse('Please enter a valid email address.', 422);
  return busy(request) ?? { body, email };
}

export type Lead = Record<string, string | boolean>;

// Hidden field filled in, or sent within 2 seconds of opening the page: a bot.
export const isBot = (b: Record<string, unknown>) =>
  Boolean(clean(b.website)) || (typeof b.elapsed === 'number' && b.elapsed < 2000);

// Every request goes to two places: our own inbox and one Google Sheet. The
// settings live only in the hosting environment: RESEND_API_KEY, LEAD_EMAIL_TO
// (who gets the mail), LEAD_EMAIL_FROM (the sender) and LEAD_SHEET_URL (the web
// app of scripts/leads-sheet.gs, which adds the row). Who asks for the newsletter
// also goes to our audience in Loops, see LOOPS_FORM_ID.

// The labels are the ones our reply script in Gmail reads. Change them there too.
function mailText(lead: Lead) {
  const budget = lead.interest === 'Buying' ? 'Buying budget' : lead.interest === 'Renting' ? 'Renting budget' : 'Budget';
  const message = lead.interest === 'For companies' ? 'Message B2B' : 'Housing needs';
  const rows: [string, string | boolean | undefined][] = [
    ['Form', lead.interest], ['First Name', lead.firstName], ['Last Name', lead.lastName], ['Company', lead.company],
    ['Email', lead.email], ['Phone Number', lead.phone], [budget, lead.budget], ['Page', lead.page],
    [message, lead.message], ['Newsletter', lead.newsletter ? 'yes' : 'no'],
  ];
  return rows.filter(([, v]) => v).map(([l, v]) => `${l}: ${v}`).join('\n');
}

async function mail(lead: Lead, id: string) {
  const { RESEND_API_KEY: key, LEAD_EMAIL_TO: to, LEAD_EMAIL_FROM: from } = process.env;
  if (!key || !to || !from) return false;
  const name = [lead.firstName, lead.lastName].filter(Boolean).join(' ') || String(lead.company || lead.email);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': id },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: String(lead.email),
      subject: `New website request: ${lead.interest} - ${name}`.replace(/[\r\n]+/g, ' ').slice(0, 150),
      text: mailText(lead),
    }),
  });
  if (!res.ok) throw new Error(`mail service answered ${res.status}`);
  return true;
}

async function addToSheet(lead: Lead, id: string) {
  const url = process.env.LEAD_SHEET_URL;
  if (!url) return false;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({ id, ...lead }),
  });
  // Google answers 200 with an error page when the script fails: only our own answer counts.
  const out = await res.json().catch(() => null);
  if (!res.ok || !out?.ok) throw new Error(`sheet answered ${res.status}`);
  return true;
}

// The public sign-up form of Loops, the one the old website used too. Not their API:
// the form respects double opt-in when that is on, and never signs somebody up again
// who unsubscribed. Only set for the real site, so test links add nobody.
async function subscribe(lead: Lead) {
  const form = process.env.LOOPS_FORM_ID;
  if (!form) return false;
  const fields = { email: lead.email, firstName: lead.firstName, lastName: lead.lastName, source: 'Website' };
  const res = await fetch(`https://app.loops.so/api/newsletter-form/${form}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    signal: AbortSignal.timeout(8000),
    body: new URLSearchParams(Object.entries(fields).filter(([, v]) => v).map(([k, v]) => [k, String(v)])),
  });
  const out = await res.json().catch(() => null);
  if (!res.ok || !out?.success) throw new Error(`newsletter service answered ${res.status}`);
  return true;
}

// Twice if needed. The id makes sure a second try never gives a second mail or row.
export async function attempt(what: string, job: () => Promise<boolean>) {
  for (let i = 0; i < 2; i++) {
    try {
      const done = await job();
      if (!done) console.error(`[lead] ${what} is not set up`);
      return done;
    } catch (e) {
      console.error(`[lead] ${what} failed:`, (e as Error)?.message);
    }
  }
  return false;
}

/** True as soon as the request arrived in one place; the others finish after the answer. */
export async function saveLead(lead: Lead): Promise<boolean> {
  const id = randomUUID();
  const jobs = [attempt('mail', () => mail(lead, id)), attempt('sheet', () => addToSheet(lead, id))];
  const news = lead.newsletter ? [attempt('newsletter', () => subscribe(lead))] : [];
  after(() => Promise.all([...jobs, ...news]));
  // Loops only knows the address, so for any other form it does not count as arrived.
  const places = lead.interest === 'Newsletter' ? [...jobs, ...news] : jobs;
  const ok = await Promise.any(places.map(async (j) => (await j) || Promise.reject())).catch(() => false);
  if (!ok) console.error('[lead] NOT SAVED: check the mail and sheet settings');
  return ok;
}
