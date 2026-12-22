import 'server-only';
import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId, isSanityConfigured } from '../sanity/env';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const FAILED = 'Something went wrong and your message was not sent. Please try again, or use the email address on this page.';
export const clean = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const token = process.env.SANITY_API_WRITE_TOKEN;
const write = isSanityConfigured && token
  ? createClient({ projectId, dataset, apiVersion, token, useCdn: false })
  : null;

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

const refuse = (error: string, status: number) => NextResponse.json({ ok: false, error }, { status });

/** The checks every form shares. Returns the form's fields, or the refusal to send back. */
export async function readForm(request: Request): Promise<{ body: Record<string, unknown>; email: string } | NextResponse> {
  const origin = request.headers.get('origin');
  if (origin && origin.replace(/^https?:\/\//, '') !== request.headers.get('host')) return refuse('Invalid request.', 403);
  const text = await request.text();
  if (text.length > 20_000) return refuse('Your message is too long. Please shorten it, or email us.', 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(text);
    if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error();
  } catch {
    return refuse('Invalid request.', 400);
  }
  if (isBot(body)) return NextResponse.json({ ok: true });
  const email = clean(body.email, 200);
  if (!EMAIL_RE.test(email)) return refuse('Please enter a valid email address.', 422);
  if (tooMany(request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown')) {
    return refuse('You have sent several requests in a short time. Please wait a few minutes, or use the email address on this page.', 429);
  }
  return { body, email };
}

export type Lead = Record<string, string | boolean>;

// Hidden field filled in, or sent within 2 seconds of opening the page: a bot.
export const isBot = (b: Record<string, unknown>) =>
  Boolean(clean(b.website)) || (typeof b.elapsed === 'number' && b.elapsed < 2000);

async function store(lead: Lead) {
  if (!write) return false;
  // The dataset is publicly readable for the blog. Documents whose id holds a
  // dot are only readable with a token, so personal data stays private.
  await write.create({ _id: `lead.${randomUUID()}`, _type: 'lead', ...lead, submittedAt: new Date().toISOString() });
  return true;
}

// Mail settings live only in the hosting environment: RESEND_API_KEY,
// LEAD_EMAIL_TO (who gets the notification) and LEAD_EMAIL_FROM (the sender).
async function notify(lead: Lead) {
  const { RESEND_API_KEY: key, LEAD_EMAIL_TO: to, LEAD_EMAIL_FROM: from } = process.env;
  if (!key || !to || !from) return false;
  const name = [lead.firstName, lead.lastName].filter(Boolean).join(' ') || String(lead.company || lead.email);
  const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 150);
  const rows: [string, string][] = [
    ['Interested in', 'interest'], ['First name', 'firstName'], ['Last name', 'lastName'], ['Company', 'company'], ['Email', 'email'],
    ['Phone', 'phone'], ['Budget', 'budget'], ['Message', 'message'], ['Newsletter', 'newsletter'], ['Found us via', 'source'], ['Page', 'page'],
  ];
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: String(lead.email),
      subject: oneLine(lead.interest === 'Newsletter' ? `Newsletter sign-up: ${lead.email}` : `New request: ${lead.interest} - ${name}`),
      text: rows.filter(([, k]) => lead[k]).map(([l, k]) => `${l}: ${lead[k] === true ? 'yes' : lead[k]}`).join('\n'),
    }),
  });
  if (!res.ok) throw new Error(`mail service answered ${res.status}`);
  return true;
}

// True when the request arrived somewhere we will see it: stored, mailed or both.
export async function saveLead(lead: Lead): Promise<boolean> {
  const jobs = await Promise.allSettled([store(lead), notify(lead)]);
  jobs.forEach((j, i) => { if (j.status === 'rejected') console.error(`[lead] ${i ? 'mail' : 'store'} failed:`, (j.reason as Error)?.message); });
  const ok = jobs.some((j) => j.status === 'fulfilled' && j.value);
  if (!ok) console.error('[lead] NOT SAVED: check SANITY_API_WRITE_TOKEN and the mail settings');
  return ok;
}
