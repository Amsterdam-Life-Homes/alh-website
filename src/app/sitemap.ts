import type { MetadataRoute } from 'next';
import { getArticleList } from '../sanity/lib/queries';
import { CHAPTERS } from '../lib/chapters';
import { SITE_URL } from '../lib/site';

export const revalidate = 3600;

// Only pages that may be indexed. A date is given only where we know the real
// one: when an article was published or, if filled in, last updated.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/renting', '/buying', '/letting', '/property-management', '/nl/huis-verhuren-aan-expats', '/british-school-of-amsterdam', '/b2b', '/about', '/reviews', '/contact', '/blog', ...Object.keys(CHAPTERS).map((c) => `/blog/${c}`), '/legal/privacy-policy', '/legal/cookie-policy'];
  const articles = (await getArticleList()).filter((a) => !a.noIndex);
  return [
    ...pages.map((p) => ({ url: SITE_URL + p })),
    ...articles.map((a) => ({ url: `${SITE_URL}/blog/${encodeURI(a.slug)}`, lastModified: a.contentUpdatedAt || a.publishedAt })),
  ];
}
