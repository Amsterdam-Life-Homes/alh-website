// Small HTML helpers shared by the page sections and the site shell.
// Everything that comes from content goes through esc().
import { shell } from './content';
import sizes from './imageSizes.json';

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

/**
 * A picture with its own size, so the page does not jump while it loads, and a
 * smaller copy for phones. Sizes come from scripts/image-sizes.mjs.
 */
export function pic(src: string, alt: unknown, o: { sizes?: string; first?: boolean; attr?: string } = {}) {
  const [w, h, small] = ((sizes as Any)[src] ?? []) as [number?, number?, string?];
  return `<img src="${esc(src)}"${small ? ` srcset="${small} 800w, ${esc(src)} ${w}w" sizes="${o.sizes ?? '(max-width: 760px) 100vw, 50vw'}"` : ''}${w ? ` width="${w}" height="${h}"` : ''} alt="${esc(alt || '')}"${o.attr ? ` ${o.attr}` : ''} ${o.first ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}
