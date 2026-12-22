// The chapter pages the old site had at /blog/finance, /blog/work and so on.
// Same address, title, description and articles, so they keep their value.
import data from './chapters.json';
import type { Category } from './sections';

export interface Chapter { label: string; title: string; description: string; h1: string; slugs: string[] }
export const CHAPTERS: Record<string, Chapter> = data;

/** The chapter page that fits an article's category in the CMS. */
export const CHAPTER_OF: Record<Category, string> = {
  Immigration: 'immigration',
  Housing: 'need-to-know',
  Neighborhoods: 'neighborhoods',
  'Eat & Drink': 'eat-and-drinks',
  'Finance & Work': 'finance',
  'Life & Culture': 'life-and-culture',
};

/** From the chapters on the guide page to their own page. */
export const CHAPTER_PAGE: Record<string, { slug: string; link: string }> = {
  immigration: { slug: 'immigration', link: 'Everything about immigration' },
  housing: { slug: 'need-to-know', link: 'What every expat needs to know' },
  neighborhoods: { slug: 'neighborhoods', link: 'Everything about the neighborhoods' },
  food: { slug: 'eat-and-drinks', link: 'All food and drink guides' },
  money: { slug: 'finance', link: 'All finance guides' },
  life: { slug: 'life-and-culture', link: 'All life and culture guides' },
};

/** The three articles shown with a picture. Chosen by hand: many covers have text in them that a crop would cut. */
export const CHAPTER_TOP: Record<string, string[]> = {
  'eat-and-drinks': ['amsterdam-s-best-street-food-a-flavorful-guide', 'discover-amsterdam-s-historic-pubs-a-walk-through-time', 'top-vegetarian-restaurants-in-amsterdam'],
  finance: ['understanding-dutch-mortgages-a-complete-guide', 'amsterdam-tenant-taxes-what-we-wish-someone-had-told-us', '10-smart-ways-to-save-money-on-groceries-in-amsterdam'],
  immigration: ['understanding-dual-citizenship-in-the-netherlands-key-facts-and-rules', 'navigating-the-amsterdam-housing-market-tips-for-buyers-and-renters', 'trump-s-visa-hike-why-more-expats-are-choosing-amsterdam-over-the-u-s'],
  'life-and-culture': ['king-s-day-in-amsterdam-an-expat-s-guide-to-the-netherlands-biggest-party', 'the-best-thrift-shops-in-the-amsterdam-area', '10-free-things-to-do-in-amsterdam-for-an-affordable-adventure'],
  'need-to-know': ['navigating-the-dutch-education-system-a-guide-for-expats', 'best-apps', 'a-complete-guide-to-understanding-amsterdam-s-rent-control-laws'],
  neighborhoods: ['exploring-amsterdam-s-historic-grachtengordel-district', 'the-best-family-friendly-neighborhoods-in-amsterdam', 'exploring-bos-en-lommer'],
  'see-and-do': ['king-s-day-in-amsterdam-an-expat-s-guide-to-the-netherlands-biggest-party', 'exploring-the-wonders-of-the-nemo-science-museum-in-amsterdam', 'amsterdam-museum-guide-top-exhibits-and-insider-tips-for-visitors'],
  work: ['mastering-remote-work-in-amsterdam-tips-and-tools-for-productivity', 'job-hunting-tips-for-expats-in-amsterdam-how-to-stand-out', 'understanding-dutch-employment-contracts-key-terms-and-conditions'],
};
