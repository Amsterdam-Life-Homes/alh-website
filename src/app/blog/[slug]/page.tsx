import type { Metadata } from 'next';
import type { PortableTextBlock } from '@portabletext/types';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getArticleList, getAllSlugs, getArticleBySlug } from '../../../sanity/lib/queries';
import { headingId, headingText, PortableBody } from '../../../components/PortableBody';
import { JsonLd } from '../../../components/JsonLd';
import { CityMapHero } from '../../../components/CityMapHero';
import { withHeadings } from '../../../lib/articleBody';
import { GUIDE_AREAS } from '../../../lib/neighborhoods';
import { CHAPTERS, CHAPTER_OF } from '../../../lib/chapters';
import liveMeta from '../../../lib/liveMeta.json';
import { serviceFor } from '../../../lib/serviceFor';
import { crumbs, graph, ORG, orgNode } from '../../../lib/schema';
import { SITE_NAME, SITE_URL } from '../../../lib/site';
import { ChapterPage } from '../ChapterPage';
import { shareMeta } from '../../../lib/og';
import { SitePage } from '../../../site/SitePage';
import { crop, fullSize, Go, Name } from '../../../site/parts';
import { getPage, sectionInner } from '../../../site/render';
import '../../../site/guide.css';

const SEC = 'sec v-kobu v-kobul';
const shared = (page: 'home' | 'reviews', type: string) => {
  const s = getPage(page).sections.find((x: { type: string }) => x.type === type);
  return <section className={`${SEC} ${type}`} dangerouslySetInnerHTML={{ __html: sectionInner(s) }} />;
};

export const revalidate = 60;

// Where the newsletter band goes. Aim for the middle, but never directly under a
// heading (it would read as that chapter's content) and never mid-list. Landing
// just before a heading is ideal, since it falls on a natural section break.
function signupIndex(body: PortableTextBlock[]): number {
  if (body.length < 4) return body.length;
  const isHeading = (b?: PortableTextBlock) => b?.style === 'h2' || b?.style === 'h3';
  const isList = (b?: PortableTextBlock) => Boolean(b && 'listItem' in b && b.listItem);
  const usable = (i: number) =>
    i > 0 && i < body.length && !isHeading(body[i - 1]) && !(isList(body[i - 1]) && isList(body[i]));

  const mid = Math.ceil(body.length / 2);
  const window = Math.max(4, Math.round(body.length / 4));
  const candidates: number[] = [];
  for (let d = 0; d <= window; d++) {
    candidates.push(mid + d);
    if (d) candidates.push(mid - d);
  }
  // Prefer a section break: sit just above the next chapter heading.
  const atBreak = candidates.find((i) => usable(i) && isHeading(body[i]));
  if (atBreak !== undefined) return atBreak;
  // Otherwise the nearest clean paragraph boundary.
  const clean = candidates.find(usable);
  return clean !== undefined ? clean : body.length;
}

export async function generateStaticParams() {
  const slugs = await getAllSlugs();
  return [...Object.keys(CHAPTERS), ...slugs].map((slug) => ({ slug }));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const { slug } = await params;
  const chapter = CHAPTERS[slug];
  if (chapter) {
    const share = shareMeta('blog', `/blog/${slug}`);
    return { title: { absolute: chapter.title }, description: chapter.description, alternates: { canonical: `/blog/${slug}` }, ...share };
  }
  const article = await getArticleBySlug(slug);
  if (!article) return { title: 'Guide not found' };
  // Articles that were on the old site keep the title and description Google
  // knows, so a change in rankings after the move has one possible cause less.
  const known = (liveMeta as Record<string, { title: string; description: string }>)[slug];
  // Without our name at the end: with it, 99 titles were too long for Google to show whole.
  const title = { absolute: (known?.title || article.metaTitle || article.title).replace(/ \| Amsterdam Life Homes$/, '') };
  const shareTitle = article.title;
  const description = known?.description || article.metaDescription || article.dek;
  const ogImg = article.ogImageUrl || article.imageUrl || `${SITE_URL}/og/blog.jpg`;
  return {
    title,
    description,
    keywords: article.keywords,
    alternates: { canonical: `/blog/${slug}` },
    robots: article.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      siteName: SITE_NAME,
      title: shareTitle,
      description,
      url: `/blog/${slug}`,
      type: 'article',
      images: [{ url: ogImg }],
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [ogImg],
    },
  };
}

export default async function ArticlePage(
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (CHAPTERS[slug]) return <ChapterPage slug={slug} />;
  const [article, all] = await Promise.all([getArticleBySlug(slug), getArticleList()]);
  if (!article) notFound();

  // "Keep reading": three internal links on every article. Studio picks
  // (the "Keep reading (override)" field) come first; automatic picks fill
  // the rest by relevance: same chapter, then chapters this article is also
  // relevant to, then anything else. `all` is newest-first throughout.
  const pool = all.filter((a) => a.slug !== article.slug);
  const live = new Set([...Object.keys(CHAPTERS), ...all.map((a) => a.slug)]);
  const picked = (article.relatedSlugs ?? [])
    .map((rs) => pool.find((a) => a.slug === rs))
    .filter((a): a is (typeof pool)[number] => Boolean(a));
  const remaining = pool.filter((a) => !picked.includes(a));
  const sameChapter = remaining.filter((a) => a.category === article.category);
  const alsoRelevant = remaining.filter(
    (a) =>
      !sameChapter.includes(a) &&
      (article.categories?.includes(a.category) || a.categories?.includes(article.category)),
  );
  const filler = remaining.filter((a) => !sameChapter.includes(a) && !alsoRelevant.includes(a));
  const related = [...picked, ...sameChapter, ...alsoRelevant, ...filler].slice(0, 3);

  // Split the body so the newsletter signup lands roughly in the middle
  // (or at the end of very short articles). Every article gets one.
  const body = withHeadings(article.body ?? [], Boolean(article.faqs?.length));
  const insertAt = signupIndex(body);
  const bodyStart = body.slice(0, insertAt);
  const bodyEnd = body.slice(insertAt);

  // Set only for the guides that are about one mapped area.
  const mapArea = GUIDE_AREAS[article.slug];

  const ogImg = article.ogImageUrl || article.imageUrl || `${SITE_URL}/og/blog.jpg`;
  const service = serviceFor(article.slug, article.category);

  const chapterPath = `/blog/${CHAPTER_OF[article.category]}`;
  // Written by the agency, so the author is the agency. Dates only go here, not
  // on the page: that is our house rule (Claude Files, website docs).
  const jsonLd = graph(
    orgNode,
    {
      '@type': 'Article',
      headline: article.title,
      description: article.metaDescription || article.dek,
      image: [ogImg],
      articleSection: article.category,
      keywords: article.keywords?.length ? article.keywords.join(', ') : undefined,
      ...(article.publishedAt
        ? { datePublished: article.publishedAt, dateModified: article.contentUpdatedAt || article.publishedAt }
        : {}),
      inLanguage: 'en',
      about: { '@type': 'Place', name: 'Amsterdam, Netherlands' },
      mainEntityOfPage: `${SITE_URL}/blog/${article.slug}`,
      author: ORG,
      publisher: ORG,
      isPartOf: { '@type': 'Blog', name: 'The Amsterdam Guide', url: `${SITE_URL}/blog` },
    },
    crumbs(['The Amsterdam Guide', '/blog'], [CHAPTERS[CHAPTER_OF[article.category]].label, chapterPath], [article.title, `/blog/${article.slug}`]),
    ...(article.faqs?.length
      ? [{
          '@type': 'FAQPage',
          mainEntity: article.faqs.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
        }]
      : []),
  );

  const contents = body.filter((b) => b.style === 'h2' && headingText(b)).map((b) => ({ id: headingId(b), text: headingText(b) }));
  const toc = <ol>{contents.map((c) => <li key={c.id}><a href={`#${c.id}`}>{c.text}</a></li>)}</ol>;
  const { w, h } = fullSize(article.imageUrl);
  const hasPicture = Boolean(mapArea || article.imageUrl);

  return (
    <SitePage path="/blog">
      <section className={`${SEC} pagetitle`}>
        <div className={`kwrap ahead${hasPicture ? '' : ' solo'}`}>
          <header>
            <p className="acrumb"><Link href="/blog">Amsterdam guide</Link> / <Link href={chapterPath}>{CHAPTERS[CHAPTER_OF[article.category]].label}</Link></p>
            <h1 className="kh">{article.title}</h1>
            {article.dek ? <p className="adek">{article.dek}</p> : null}
            <p className="gmin">{article.readMinutes} min read</p>
          </header>
          {/* Neighbourhood guides show where the area is; the rest their photo. */}
          {mapArea ? (
            <CityMapHero active={mapArea} />
          ) : article.imageUrl ? (
            <img src={crop(article.imageUrl, w, h)} alt={article.imageAlt} width={w} height={h} fetchPriority="high" />
          ) : null}
        </div>
      </section>

      <section className={`${SEC} atext`}>
        <div className="kwrap agrid">
          {contents.length > 1 ? (
            <>
              <nav className="atoc" aria-label="In this article"><p>In this article</p>{toc}</nav>
              <details className="atocM"><summary><span>In this article</span><i aria-hidden="true" /></summary>{toc}</details>
            </>
          ) : null}
          <article className="abody">
            {article.summary ? <p className="asum">{article.summary}</p> : null}
            {article.keyTakeaways?.length ? (
              <div className="akey">
                <h2>Key takeaways</h2>
                <ul>{article.keyTakeaways.map((k, i) => <li key={i}>{k}</li>)}</ul>
              </div>
            ) : null}
            <PortableBody value={bodyStart} live={live} />
            <form className="anews" data-newsletter noValidate>
              <p className="kh kM">Our Amsterdam guide in your inbox</p>
              <p>Receive our articles by email. No fluff, no spam. Unsubscribe anytime.</p>
              <div className="anewsF">
                <input name="email" type="email" autoComplete="email" required placeholder="name@email.com" aria-label="Email address" />
                <button className="kgo sm" type="submit"><span>Keep me posted</span><span className="kar" aria-hidden="true">↗</span></button>
              </div>
              <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <p className="sent" role="status" />
            </form>
            <PortableBody value={bodyEnd} live={live} />
            <p className="asvc">{service.lead} <Link href={service.href}>{service.label}</Link>.</p>
          </article>
        </div>
      </section>

      {article.faqs?.length ? (
        <section
          className={`${SEC} faq`}
          dangerouslySetInnerHTML={{ __html: sectionInner({ type: 'faq', title: 'Frequently asked questions', items: article.faqs.map((f) => ({ q: f.question, a: f.answer })) }) }}
        />
      ) : null}

      {related.length ? (
        <section className={SEC}>
          <div className="kwrap kgRow">
            <div className="khead"><h2 className="kh kL">Keep reading</h2><Go href="/blog">All articles</Go></div>
            <div className="kgLines">
              {related.map((a) => <Link key={a._id} href={`/blog/${a.slug}`} className="kgLine"><Name t={a.title} /><span className="gmin">{a.readMinutes} min read</span></Link>)}
            </div>
          </div>
        </section>
      ) : null}
      {shared('reviews', 'svcbar')}
      {shared('home', 'close')}
      <JsonLd data={jsonLd} />
    </SitePage>
  );
}
