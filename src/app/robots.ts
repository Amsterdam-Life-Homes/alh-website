import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';

// Everyone may read the site, AI assistants included. They are named one by one
// so it is clear this is a choice. Hosts other than the real domain are kept out
// of search with a noindex header (next.config.mjs), not here: a crawler has to
// be able to open the page to see that header.
const AI = [
  'OAI-SearchBot', 'ChatGPT-User', 'GPTBot',
  'Claude-SearchBot', 'Claude-User', 'ClaudeBot',
  'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: ['*', ['Googlebot', 'Bingbot'], AI].map((userAgent) => ({ userAgent, allow: '/', disallow: '/api/' })),
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
