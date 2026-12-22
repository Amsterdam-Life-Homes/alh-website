import Link from 'next/link';
import { JsonLd } from '../../components/JsonLd';
import { CHAPTER_TOP, CHAPTERS } from '../../lib/chapters';
import { crumbs, graph, orgNode } from '../../lib/schema';
import { SITE_URL } from '../../lib/site';
import type { ArticleListItem } from '../../lib/types';
import { getArticleList } from '../../sanity/lib/queries';
import { crop, Name } from '../../site/parts';
import { getPage, sectionInner } from '../../site/render';
import { SitePage } from '../../site/SitePage';
import '../../site/guide.css';

const SEC = 'sec v-kobu v-kobul';
const SHAPES = [[800, 1000], [900, 900], [800, 1000]];

// One chapter of the guide on its own page: three articles with a picture, then
// the rest as titles.
export async function ChapterPage({ slug }: { slug: string }) {
  const chapter = CHAPTERS[slug];
  const all = await getArticleList();
  const items = chapter.slugs.map((s) => all.find((a) => a.slug === s)).filter((a): a is ArticleListItem => Boolean(a && !a.noIndex));
  const top = CHAPTER_TOP[slug].map((s) => items.find((a) => a.slug === s)).filter((a): a is ArticleListItem => Boolean(a?.imageUrl));
  const rest = items.filter((a) => !top.includes(a));
  const services = getPage('reviews').sections.find((s: { type: string }) => s.type === 'svcbar');
  return (
    <SitePage path="/blog">
      <section className={`${SEC} pagetitle`}>
        <div className="kwrap ahead solo">
          <header>
            <p className="acrumb"><Link href="/blog">Amsterdam guide</Link> / {chapter.label}</p>
            <h1 className="kh">{chapter.h1}</h1>
            <p className="adek">{chapter.description}</p>
          </header>
        </div>
      </section>
      <section className={SEC}>
        <div className="kwrap">
          <h2 className="vh">Articles</h2>
          <div className="gtrio">
            {top.map((a, i) => (
              <Link key={a._id} href={`/blog/${a.slug}`} className="kcard">
                <span className="kim" style={{ aspectRatio: `${SHAPES[i][0]} / ${SHAPES[i][1]}` }}>
                  <img src={crop(a.imageUrl, SHAPES[i][0], SHAPES[i][1])} alt={a.imageAlt} width={SHAPES[i][0]} height={SHAPES[i][1]} loading={i ? 'lazy' : 'eager'} />
                </span>
                <span className="kct"><Name t={a.title} /><span className="gmin">{a.readMinutes} min read</span></span>
              </Link>
            ))}
          </div>
          <div className="kgLines gchapL">
            {rest.map((a) => <Link key={a._id} href={`/blog/${a.slug}`} className="kgLine"><Name t={a.title} /><span className="gmin">{a.readMinutes} min read</span></Link>)}
          </div>
        </div>
      </section>
      <section className={SEC}>
        <div className="kwrap kgRow">
          <div className="khead"><h2 className="kh kL">More from our guide</h2></div>
          <div className="kgLines">
            {Object.entries(CHAPTERS).filter(([s]) => s !== slug).map(([s, c]) => <Link key={s} href={`/blog/${s}`} className="kgLine"><Name t={c.title} /></Link>)}
          </div>
        </div>
      </section>
      <section className={`${SEC} svcbar`} dangerouslySetInnerHTML={{ __html: sectionInner(services) }} />
      <JsonLd
        data={graph(
          orgNode,
          { '@type': 'CollectionPage', name: chapter.h1, description: chapter.description, url: `${SITE_URL}/blog/${slug}`, inLanguage: 'en' },
          crumbs(['The Amsterdam Guide', '/blog'], [chapter.label, `/blog/${slug}`]),
        )}
      />
    </SitePage>
  );
}
