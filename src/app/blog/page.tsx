import type { Metadata } from 'next';
import Link from 'next/link';
import { getArticleList } from '../../sanity/lib/queries';
import { JsonLd } from '../../components/JsonLd';
import { CityMap } from '../../components/CityMap';
import { AREA_GUIDES } from '../../lib/neighborhoods';
import { SECTIONS } from '../../lib/sections';
import type { ArticleListItem } from '../../lib/types';
import { shareMeta } from '../../lib/og';
import { SitePage } from '../../site/SitePage';
import { crop, fullSize, Go, Name } from '../../site/parts';
import { getPage, krev, sectionInner } from '../../site/render';
import shell from '../../site/shell.json';
import { GuideIndex } from './GuideIndex';
import '../../site/guide.css';

const CONTACT_EMAIL = shell.footer.contact.find((c) => c.includes('@'));

const share = shareMeta('blog');

export const metadata: Metadata = {
  // Full title spelled out: the segment template only covers child routes
  // (articles), not this page itself.
  title: 'The guide we wish someone had handed us | The Amsterdam Guide',
  description:
    'The Amsterdam Guide: a five-stage relocation guide for expats renting, letting, and buying in Amsterdam. Free, written by fellow expats.',
  alternates: { canonical: '/blog' },
  openGraph: {
    ...share.openGraph,
    title: 'The Amsterdam Guide | Amsterdam Life Homes',
    description:
      'A five-stage relocation guide for expats moving to Amsterdam. Free, written by fellow expats.',
    url: '/blog',
  },
  twitter: share.twitter,
};

const SEC = 'sec v-kobu v-kobul';

const Row = ({ a }: { a: ArticleListItem }) => (
  <Link href={`/blog/${a.slug}`} className="grow">
    <Name t={a.title} />
    <span className="gmin">{a.readMinutes} min read</span>
  </Link>
);

const Card = ({ a, w, h, lead }: { a: ArticleListItem; w: number; h: number; lead?: boolean }) => (
  <Link href={`/blog/${a.slug}`} className={lead ? 'kcard kin' : 'kcard'}>
    {a.imageUrl ? (
      <span className="kim" style={{ aspectRatio: `${w} / ${h}` }}>
        <img src={crop(a.imageUrl, w, h)} alt={a.imageAlt} width={w} height={h} loading={lead ? 'eager' : 'lazy'} fetchPriority={lead ? 'high' : undefined} />
      </span>
    ) : null}
    <span className="kct">
      <Name t={a.title} />
      <span className="gmin">{a.readMinutes} min read</span>
    </span>
  </Link>
);

// Where the picture sits in each chapter and its shape, so no two chapters in
// a row look the same. `lead` is the article with the picture, unless one is
// marked "Hero of its chapter" in the Studio.
const LAYOUT: Record<string, { side: string; w: number; h: number; lead?: string }> = {
  immigration: { side: 'gl', w: 800, h: 1000 },
  housing: { side: 'gr', w: 900, h: 900, lead: 'renting-vs-buying-in-amsterdam-a-comprehensive-guide' },
  neighborhoods: { side: 'gl inset', w: 800, h: 1000, lead: 'top-neighborhoods-in-amsterdam-for-expats-to-live' },
  food: { side: 'gr', w: 900, h: 900 },
  money: { side: 'gl', w: 800, h: 1000 },
};
const SHOWN = 6; // one with a picture and five lines

// Refresh from Sanity periodically once content is live.
export const revalidate = 60;

export default async function BlogPage() {
  const articles = await getArticleList();
  const base = 'https://amsterdamlifehomes.com';

  // Note: no author or date fields anywhere, per client rule.
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Amsterdam Life Homes',
      url: base,
      email: CONTACT_EMAIL,
      telephone: '+31 6 1374 9944',
      description:
        'We help fellow expats rent, let, and buy their home in Amsterdam.',
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Blog',
      name: 'The Amsterdam Guide',
      url: `${base}/blog`,
      description:
        'A five-stage relocation guide for expats moving to Amsterdam, written by fellow expats.',
      publisher: { '@type': 'Organization', name: 'Amsterdam Life Homes' },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'The Amsterdam Guide articles',
      itemListElement: articles.map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${base}/blog/${a.slug}`,
        name: a.title,
      })),
    },
  ];

  const inChapter = (cats: string[]) => articles.filter((a) => cats.includes(a.category));
  const [newest, ...recent] = [...articles.slice(0, 6)].sort((a, b) => Number(Boolean(b.imageUrl)) - Number(Boolean(a.imageUrl)));
  const minutes = Object.fromEntries(
    Object.entries(AREA_GUIDES).map(([area, slug]) => [area, articles.find((a) => a.slug === slug)?.readMinutes ?? 0]),
  );
  const close = getPage('home').sections.find((s: { type: string }) => s.type === 'close');
  const services = getPage('reviews').sections.find((s: { type: string }) => s.type === 'svcbar');

  const guideForm = (
    <section key="leadmagnet" id="leadmagnet" className={`${SEC} gfree`}>
      <div className="kwrap gform">
        <div>
          <h2 className="kh kL">Get our free <span className="nw">step-by-step</span> guide</h2>
          <p className="kdek">
            Tell us a little about your move and we will send the complete guide as a PDF, plus a short reply if we can
            help with your search.
          </p>
        </div>
        <form data-lead data-sent="Thank you. We have your request and will email you the guide." noValidate>
          <div className="kfld"><label htmlFor="g-house">I am moving as a</label><select id="g-house" name="household"><option>Single or couple</option><option>Family</option></select></div>
          <div className="kfld"><label htmlFor="g-intent">I would like to</label><select id="g-intent" name="intent"><option>Rent</option><option>Buy</option></select></div>
          <div className="kfld"><label htmlFor="g-budget">My budget</label><input id="g-budget" name="budget" autoComplete="off" placeholder="Per month, or in total" /></div>
          <div className="kfld"><label htmlFor="g-moving">I am moving in</label><input id="g-moving" name="moving" autoComplete="off" placeholder="For example, next September" /></div>
          <div className="kfld full"><label htmlFor="g-email">Email address *</label><input id="g-email" name="email" type="email" autoComplete="email" required placeholder="name@email.com" /></div>
          <div className="kfld full"><label htmlFor="g-notes">Anything else we should know</label><input id="g-notes" name="notes" autoComplete="off" placeholder="Neighborhoods you like, must haves, work situation" /></div>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="kgo" type="submit"><span>Send me the guide</span><span className="kar" aria-hidden="true">↗</span></button>
          <p className="sent" role="status" />
        </form>
      </div>
    </section>
  );

  const cityMap = (
    <section key="city-map" id="city-map" className={SEC}>
      <div className="kwrap">
        <CityMap minutes={minutes}>
          <h2 className="kh kL">The city map</h2>
          <p className="kdek">Find your part of Amsterdam. Each guide tells you what it costs, who it suits, and what it is like to live there.</p>
        </CityMap>
      </div>
    </section>
  );

  const letter = (
    <section key="letter" className={SEC}>
      <div className="kwrap kstate gletter">
        <div dangerouslySetInnerHTML={{ __html: krev('We write these the way we would explain them to a friend. No jargon, no scare tactics, just what we learned housing 250+ expats.', 'p') }} />
        <form data-newsletter noValidate>
          <h2 className="kh kM">Our Amsterdam guide in your inbox</h2>
          <p className="kdek">Receive our articles by email. No fluff, no spam. Unsubscribe anytime.</p>
          <div className="kfld"><label htmlFor="g-news">Email address</label><input id="g-news" name="email" type="email" autoComplete="email" required placeholder="name@email.com" /></div>
          <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <button className="kgo sm" type="submit"><span>Keep me posted</span><span className="kar" aria-hidden="true">↗</span></button>
          <p className="sent" role="status" />
        </form>
      </div>
    </section>
  );

  const blocks = [
    newest ? (
      <section key="latest" id="latest" className={`${SEC} glatest`}>
        <div className="kwrap gchap gr">
          <Card a={newest} {...fullSize(newest.imageUrl)} lead />
          <div className="glist">
            <h2 className="kh kM">The latest</h2>
            {recent.slice(0, 5).map((a) => <Row key={a._id} a={a} />)}
          </div>
        </div>
      </section>
    ) : null,
    ...SECTIONS.flatMap((s) => {
      const all = inChapter(s.categories);
      if (!all.length) return [];
      const { side, w, h, lead: pick } = LAYOUT[s.key] ?? { side: 'gl', w: 900, h: 900 };
      const pictured = all.filter((a) => a.imageUrl);
      const lead = pictured.find((a) => a.sectionHero) ?? pictured.find((a) => a.slug === pick) ?? pictured[0] ?? all[0];
      const list = [lead, ...all.filter((a) => a !== lead)];
      const trio = s.key === 'life';
      const shown = trio ? 3 : SHOWN;
      const more = list.slice(shown);
      const chapter = (
        <section key={s.key} id={s.key} className={SEC}>
          <div className="kwrap">
            <div className="khead lft">
              <h2 className="kh kL">{s.title}</h2>
              <p className="kdek">{s.dek}</p>
            </div>
            {trio ? (
              <div className="gtrio">
                <Card a={list[0]} w={800} h={1000} />
                {list[1] ? <Card a={list[1]} w={900} h={900} /> : null}
                {list[2] ? <Card a={list[2]} w={800} h={1000} /> : null}
              </div>
            ) : (
              <div className={`gchap ${side}`}>
                <Card a={lead} w={w} h={h} />
                <div className="glist">{list.slice(1, shown).map((a) => <Row key={a._id} a={a} />)}</div>
              </div>
            )}
            {more.length ? (
              <details className="gmore">
                <summary><span>{more.length === 1 ? 'One more article' : `${more.length} more articles`} about {s.menu.toLowerCase()}</span><i aria-hidden="true" /></summary>
                <div className="kgLines">
                  {more.map((a) => <Link key={a._id} href={`/blog/${a.slug}`} className="kgLine"><Name t={a.title} /></Link>)}
                </div>
              </details>
            ) : null}
          </div>
        </section>
      );
      if (s.key === 'housing') return [chapter, guideForm, cityMap];
      if (s.key === 'money') return [chapter, letter];
      return [chapter];
    }),
    <section key="services" className={`${SEC} svcbar`} dangerouslySetInnerHTML={{ __html: sectionInner(services) }} />,
    <section key="close" className={`${SEC} close`} dangerouslySetInnerHTML={{ __html: sectionInner(close) }} />,
  ];

  const chapters = [
    { key: 'latest', label: 'The latest' },
    ...SECTIONS.filter((s) => inChapter(s.categories).length).flatMap((s) =>
      s.key === 'neighborhoods' ? [{ key: 'city-map', label: 'City map' }, { key: s.key, label: s.menu }] : [{ key: s.key, label: s.menu }],
    ),
  ];

  return (
    <SitePage path="/blog">
      <GuideIndex
        items={articles.map((a) => ({ slug: a.slug, title: a.title, category: a.category, text: a.dek, min: a.readMinutes }))}
        chapters={chapters}
        head={
          <div className="ghead">
            <h1 className="kh kL ktwo"><span>The Amsterdam Guide</span> we wish someone had handed us</h1>
            <div>
              <p className="kdek">
                We are a boutique real estate agency in Amsterdam, run by local expats. We know how much a move can take
                out of you, so we gladly share everything we have learned.
              </p>
              <Go href="#leadmagnet" sm>Get our free step-by-step guide</Go>
            </div>
          </div>
        }
      >
        {blocks}
      </GuideIndex>
      <JsonLd data={jsonLd} />
    </SitePage>
  );
}
