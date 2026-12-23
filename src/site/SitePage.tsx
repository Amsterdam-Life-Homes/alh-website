import { SiteBehaviour } from './SiteBehaviour';
import { footerHTML, navHTML, popHTML } from './shell';
import { getPage, heroHTML, sectionsHTML, type PageKey } from './render';
import { portfolioState } from './portfolio';
import type { Any } from './html';
import { Consent } from './Consent';
import { crumbs, graph, orgNode } from '../lib/schema';
import './site.css';

const ROOT = 'alh alhPage kShell kLight hasSub noLabels';

// One public page: menu, hero, sections, footer and corner card, all rendered
// on the server. `sections`/`children` replace the page's own sections.
export async function SitePage({ page, path, schema, name, sections, lang, children }: {
  page?: PageKey;
  path: string;
  /** Extra structured data for this page. */
  schema?: Any[];
  /** Name in the breadcrumb for search. Pages that bring their own data leave it out. */
  name?: string;
  sections?: Any[];
  /** Language of the page text when it is not English. */
  lang?: string;
  children?: React.ReactNode;
}) {
  const { portfolio, preview } = await portfolioState();
  const pg = page ? getPage(page) : null;
  const secs: Any[] = sections ?? (children ? [] : pg?.sections ?? []);
  const hero = sections ? null : pg?.hero;
  const hasForm = secs.some((s) => s.type === 'form');
  const faq = secs.find((s) => s.type === 'faq');
  const ld: Any[] = [
    ...(schema || name ? [orgNode] : []),
    ...(schema ?? []),
    ...(name ? [crumbs([name, path])] : []),
    ...(faq ? [{
      '@type': 'FAQPage',
      mainEntity: faq.items.map((f: Any) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }] : []),
  ];
  const html = (s: string) => ({ __html: s });
  return (
    <div className={hero ? ROOT : `${ROOT} heroless`}>
      {ld.length ? <script type="application/ld+json" dangerouslySetInnerHTML={html(JSON.stringify(graph(...ld)).replace(/</g, '\\u003c'))} /> : null}
      <noscript><style>{'.v-kobu .kcard,.v-kobu .kfig,.v-kobu .kl{opacity:1!important;transform:none!important}.krev .w{color:inherit!important}'}</style></noscript>
      <a className="skip" href="#content">Skip to content</a>
      <div dangerouslySetInnerHTML={html(navHTML({ current: path, hasForm, portfolio }) + heroHTML(hero))} />
      {children ? <main id="content">{children}</main> : <main id="content" lang={lang} dangerouslySetInnerHTML={html(sectionsHTML(secs, page ?? '', portfolio))} />}
      <div dangerouslySetInnerHTML={html(footerHTML({ portfolio }) + popHTML(hasForm ? '#contact' : '/contact#contact'))} />
      {preview ? (
        <div className="previewBar">Testweergave: portfolio met voorbeelden zichtbaar<a href="/api/preview?off=1">Uitzetten</a></div>
      ) : null}
      <SiteBehaviour />
      <Consent />
    </div>
  );
}
