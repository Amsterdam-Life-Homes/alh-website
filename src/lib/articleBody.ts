import type { PortableTextBlock } from '@portabletext/react';

const text = (b?: PortableTextBlock) => ((b?.children ?? []) as { text?: string }[]).map((c) => c.text ?? '').join('').trim();
const is = (b: PortableTextBlock | undefined, style: string) => b?._type === 'block' && b.style === style && !b.listItem;

/**
 * Gives every article proper section headings, whatever way it was imported.
 * Articles with h2 headings are left alone. With only h3 headings, those move
 * up. With none at all, a short line without a full stop above a longer
 * paragraph is taken as the heading it was meant to be, and a list of
 * questions at the end is left out when the article has its own FAQ section.
 */
export function withHeadings(body: PortableTextBlock[], hasFaq: boolean): PortableTextBlock[] {
  if (body.some((b) => is(b, 'h2'))) return body;
  if (body.some((b) => is(b, 'h3'))) return body.map((b) => (is(b, 'h3') ? { ...b, style: 'h2' } : b));
  const out = body.map((b, i) => {
    const t = text(b);
    const heading = is(b, 'normal') && t && t.length < 90 && !/[.,:;!)]$/.test(t) && is(body[i + 1], 'normal') && text(body[i + 1]).length > 60;
    return heading ? { ...b, style: 'h2' } : b;
  });
  const faq = hasFaq ? out.findIndex((b) => is(b, 'h2') && /^(faq|frequently asked questions)$/i.test(text(b))) : -1;
  return faq > 0 ? out.slice(0, faq) : out;
}
