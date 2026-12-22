import type { PortableTextBlock } from '@portabletext/types';
import { client } from './client';
import { urlForImage } from './image';
import type { Article, ArticleListItem, Category } from '../../lib/types';
import { normalizeCategory } from '../../lib/sections';
import retired from '../../lib/retired.json';

// Replaced articles redirect (next.config.mjs), so they are in no list.
const isLive = (slug: string) => !(slug in retired);

const ARTICLE_PROJECTION = `{
  _id,
  title,
  dek,
  "slug": slug.current,
  category,
  categories,
  readMinutes,
  sectionHero,
  heroImage,
  ogImage,
  body,
  metaTitle,
  metaDescription,
  keywords,
  noIndex,
  summary,
  keyTakeaways,
  faqs,
  publishedAt,
  contentUpdatedAt,
  "relatedSlugs": related[]->slug.current
}`;

// Card-level fields only. The index hands the whole list to a client component
// and Next serializes those props into the HTML, so every field here is paid
// for 116 times per page load.
const LIST_PROJECTION = `{
  _id,
  title,
  dek,
  "slug": slug.current,
  category,
  categories,
  readMinutes,
  sectionHero,
  heroImage,
  noIndex,
  publishedAt,
  contentUpdatedAt
}`;

const ARTICLE_LIST_QUERY = `*[_type == "article" && defined(slug.current)]
  | order(_createdAt desc) ${LIST_PROJECTION}`;

const ARTICLE_BY_SLUG_QUERY = `*[_type == "article" && slug.current == $slug][0] ${ARTICLE_PROJECTION}`;

const SLUGS_QUERY = `*[_type == "article" && defined(slug.current)].slug.current`;

interface RawDoc {
  _id: string;
  title: string;
  dek?: string;
  slug: string;
  category: Category;
  categories?: Category[];
  readMinutes: number;
  sectionHero?: boolean;
  heroImage?: { alt?: string } | null;
  ogImage?: unknown;
  body?: PortableTextBlock[];
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string[];
  noIndex?: boolean;
  summary?: string;
  keyTakeaways?: string[];
  faqs?: { question: string; answer: string }[];
  publishedAt?: string;
  contentUpdatedAt?: string;
  relatedSlugs?: (string | null)[];
}

function mapDoc(doc: RawDoc): Article {
  const built = urlForImage(doc.heroImage as never);
  const imageUrl = built ? built.width(1200).height(800).url() : '';
  const ogBuilt = doc.ogImage ? urlForImage(doc.ogImage as never) : null;
  return {
    _id: doc._id,
    title: doc.title,
    dek: doc.dek ?? '',
    slug: doc.slug,
    category: normalizeCategory(doc.category),
    categories: doc.categories ? [...new Set(doc.categories.map(normalizeCategory))] : undefined,
    readMinutes: doc.readMinutes,
    sectionHero: Boolean(doc.sectionHero),
    imageUrl,
    imageAlt: doc.heroImage?.alt ?? doc.title,
    body: doc.body ?? [],
    metaTitle: doc.metaTitle,
    metaDescription: doc.metaDescription,
    keywords: doc.keywords,
    ogImageUrl: ogBuilt ? ogBuilt.width(1200).height(630).url() : undefined,
    noIndex: doc.noIndex,
    summary: doc.summary,
    keyTakeaways: doc.keyTakeaways,
    faqs: doc.faqs,
    publishedAt: doc.publishedAt,
    contentUpdatedAt: doc.contentUpdatedAt,
    relatedSlugs: doc.relatedSlugs?.filter((x): x is string => Boolean(x)),
  };
}

function toListItem(doc: RawDoc): ArticleListItem {
  const built = urlForImage(doc.heroImage as never);
  return {
    _id: doc._id,
    title: doc.title,
    dek: doc.dek ?? '',
    slug: doc.slug,
    category: normalizeCategory(doc.category),
    categories: doc.categories ? [...new Set(doc.categories.map(normalizeCategory))] : undefined,
    readMinutes: doc.readMinutes,
    sectionHero: Boolean(doc.sectionHero),
    imageUrl: built ? built.width(1200).height(800).url() : '',
    imageAlt: doc.heroImage?.alt ?? doc.title,
    noIndex: doc.noIndex,
    publishedAt: doc.publishedAt,
    contentUpdatedAt: doc.contentUpdatedAt,
  };
}

// A failed request throws on purpose: Next.js then keeps serving the last good
// version of the page instead of replacing it with an empty one.

/** The slim article list for the index and related rails. */
export async function getArticleList(): Promise<ArticleListItem[]> {
  if (!client) return [];
  return (await client.fetch<RawDoc[]>(ARTICLE_LIST_QUERY)).filter((d) => isLive(d.slug)).map(toListItem);
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  if (!client) return null;
  const doc = await client.fetch<RawDoc | null>(ARTICLE_BY_SLUG_QUERY, { slug });
  return doc ? mapDoc(doc) : null;
}

export async function getAllSlugs(): Promise<string[]> {
  if (!client) return [];
  return (await client.fetch<string[]>(SLUGS_QUERY)).filter(isLive);
}
