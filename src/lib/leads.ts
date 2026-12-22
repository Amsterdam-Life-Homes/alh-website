import 'server-only';
import { randomUUID } from 'node:crypto';
import { createClient } from 'next-sanity';
import { apiVersion, dataset, projectId, isSanityConfigured } from '../sanity/env';

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const FAILED = 'Something went wrong and your message was not sent. Please try again, or use the email address on this page.';
export const clean = (v: unknown, max = 2000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const token = process.env.SANITY_API_WRITE_TOKEN;
const write = isSanityConfigured && token
  ? createClient({ projectId, dataset, apiVersion, token, useCdn: false })
  : null;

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
    ['Phone', 'phone'], ['Budget', 'budget'], ['Message', 'message'], ['Newsletter', 'newsletter'], ['Page', 'page'],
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
