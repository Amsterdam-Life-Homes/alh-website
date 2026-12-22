// Small HTML helpers shared by the page sections and the site shell.
// Everything that comes from content goes through esc().
import shell from './shell.json';

/* eslint-disable @typescript-eslint/no-explicit-any */
export type Any = any;
export const INTAKE_URL: string = shell.intakeUrl;

export const esc = (s: unknown) =>
  String(s == null ? '' : s).replace(/[&<>"]/g, (c) => (({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }) as Any)[c]);
export const lines = (arr: string[] | undefined, str?: string) =>
  Array.isArray(arr) && arr.length ? arr.map(esc).join(' <br>') : esc(str);

// Content hrefs -> site routes. "#contact" stays on the page: every page that
// uses it has its own form section with that id.
function link(href?: string) {
  if (!href) return { href: '/', attr: '' };
  if (/^https?:/.test(href)) return { href, attr: ' target="_blank" rel="noreferrer"' };
  if (href === '/management') return { href: '/letting#management', attr: '' };
  const cat = href.match(/^\/properties-(rent|let|buy)$/);
  if (cat) return { href: `/properties?type=${cat[1]}`, attr: '' };
  return { href, attr: '' };
}
export const a = (href: string | undefined, inner: string, cls?: string) => {
  const l = link(href);
  return `<a href="${esc(l.href)}"${l.attr}${cls ? ` class="${cls}"` : ''}>${inner}</a>`;
};

export const NE = '<span class="kar" aria-hidden="true">&nearr;</span>';
export const kgo = (o?: { label?: string; href?: string } | null, cls?: string) =>
  o && o.label ? a(o.href, `<span>${esc(o.label)}</span>${NE}`, `kgo${cls ? ` ${cls}` : ''}`) : '';
export const kmono = (t: unknown) => `<span class="kmono">${esc(t)}</span>`;
