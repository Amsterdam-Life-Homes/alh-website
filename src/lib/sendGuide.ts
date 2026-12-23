import 'server-only';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { attempt } from './leads';
import { GUIDES } from './guides';
import { facts, shell } from '../site/content';

// A name from the form goes into an email to an address anybody can type in, so
// only something that looks like a name is used.
const NAME = /^[\p{L}\p{M}' .-]{1,30}$/u;

/** Emails the chosen guide to the visitor. False when it did not go out: then we send it by hand. */
export async function sendGuide(to: string, guide: string, firstName: string, id: string): Promise<boolean> {
  return attempt('guide', async () => {
    const { RESEND_API_KEY: key, LEAD_EMAIL_FROM: from, LEAD_EMAIL_TO: inbox } = process.env;
    if (!key || !from || !inbox) return false;
    const { file } = GUIDES[guide];
    const pdf = await readFile(path.join(process.cwd(), 'guides', file));
    const text = [
      NAME.test(firstName) ? `Hi ${firstName},` : 'Hi,',
      `Here is your guide: ${guide}. You find it as a PDF in this email.`,
      'A tip: start with the checklist near the end. Then you know right away what to arrange first.',
      `We also read what you told us about your move, and we will contact you within ${facts.replyWithin}. Rather talk right away? Schedule a free video call:\n${shell.intakeUrl}`,
      'Do you have a question in the meantime? Just reply to this email.',
      `Warm regards,\n\nAmsterdam Life Homes\n${shell.footer.contact[2]} (also WhatsApp)\nhttps://amsterdamlifehomes.com`,
    ].join('\n\n');
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `${id}-guide` },
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({
        from: from.includes('<') ? from : `Amsterdam Life Homes <${from}>`,
        to: [to],
        reply_to: inbox,
        subject: `Your guide: ${guide}`,
        text,
        attachments: [{ filename: `${guide}.pdf`, content: pdf.toString('base64') }],
      }),
    });
    if (!res.ok) throw new Error(`mail service answered ${res.status}`);
    return true;
  });
}
