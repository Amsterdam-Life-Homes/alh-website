import type { MetadataRoute } from 'next';
import { getAllArticles } from '../sanity/lib/queries';

const BASE = 'https://amsterdamlifehomes.com';
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/renting', '/buying', '/letting', '/b2b', '/about', '/reviews', '/contact', '/blog', '/legal/privacy-policy', '/legal/cookie-policy'];
  const articles = (await getAllArticles()).filter((a) => !a.noIndex);
  return [...pages.map((p) => ({ url: BASE + p })), ...articles.map((a) => ({ url: `${BASE}/blog/${encodeURI(a.slug)}` }))];
}
