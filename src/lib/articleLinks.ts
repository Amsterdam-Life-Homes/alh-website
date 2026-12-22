import retired from './retired.json';

// Repairs links as they were typed in the articles over the years.
const OLD_PAGES: Record<string, string> = {
  '/expat-housing': '/renting',
  '/blog/neighborhoods': '/blog#neighborhoods',
  ...Object.fromEntries(Object.entries(retired).map(([from, to]) => [`/blog/${from}`, `/blog/${to}`])),
};

export function articleHref(raw?: string): string {
  let href = (raw ?? '').trim();
  if (!href) return '#';
  // "Hubo.nl" or "amsterdamlifehomes.com/blog/..." without https in front.
  if (/^[\w-]+(\.[\w-]+)*\.[a-z]{2,}(\/|$)/i.test(href)) href = `https://${href}`;
  // Links to our own site stay on whichever address the visitor is on.
  href = href.replace(/^https?:\/\/(www\.)?amsterdamlifehomes\.com(?=[/?#]|$)/i, '') || '/';
  if (/^[?#]/.test(href) && href.includes('?')) href = `/${href}`;
  if (!href.startsWith('/')) return href;
  const [, path, hash = ''] = href.match(/^([^?#]*)(?:\?[^#]*)?(#.*)?$/) ?? [];
  if (path === '/' && hash === '#about-us') return '/about';
  const page = OLD_PAGES[path.replace(/\/$/, '')];
  if (page) return page.includes('#') ? page : page + hash;
  return href;
}

/** The article a link points to, or null when it goes anywhere else. */
export function articleSlug(href: string): string | null {
  const m = href.match(/^\/blog\/([^/?#]+)/);
  if (!m) return null;
  try { return decodeURIComponent(m[1]); } catch { return m[1]; }
}
