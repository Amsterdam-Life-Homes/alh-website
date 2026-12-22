import { SiteBehaviour } from './SiteBehaviour';
import { footerHTML, navHTML, popHTML } from './shell';
import { getPage, heroHTML, sectionsHTML, type PageKey } from './render';
import { portfolioState } from './portfolio';
import type { Any } from './html';
import './site.css';

const ROOT = 'alh alhPage kShell kLight hasSub noLabels';

// One public page: menu, hero, sections, footer and corner card, all rendered
// on the server. `sections`/`children` replace the page's own sections.
export async function SitePage({ page, path, schema, sections, children }: {
  page?: PageKey;
  path: string;
  schema?: Any;
  sections?: Any[];
  children?: React.ReactNode;
}) {
  const { portfolio, preview } = await portfolioState();
  const pg = page ? getPage(page) : null;
  const secs: Any[] = sections ?? (children ? [] : pg?.sections ?? []);
  const hero = sections ? null : pg?.hero;
  const hasForm = secs.some((s) => s.type === 'form');
  const faq = secs.find((s) => s.type === 'faq');
  const ld: Any[] = [
    ...(schema ? [schema] : []),
    ...(faq ? [{
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.items.map((f: Any) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    }] : []),
  ];
  const html = (s: string) => ({ __html: s });
  return (
    <div className={hero ? ROOT : `${ROOT} heroless`}>
      {ld.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={html(JSON.stringify(d).replace(/</g, '\\u003c'))} />
      ))}
      <noscript><style>{'.v-kobu .kcard,.v-kobu .kfig,.v-kobu .kl{opacity:1!important;transform:none!important}.krev .w{color:inherit!important}'}</style></noscript>
      <div dangerouslySetInnerHTML={html(navHTML({ current: path, hasForm, portfolio }) + heroHTML(hero))} />
      {children ? <main>{children}</main> : <main dangerouslySetInnerHTML={html(sectionsHTML(secs, page ?? '', portfolio))} />}
      <div dangerouslySetInnerHTML={html(footerHTML({ portfolio }) + popHTML(hasForm ? '#contact' : '/contact#contact'))} />
      {preview ? (
        <div className="previewBar">Testweergave: portfolio met voorbeelden zichtbaar<a href="/api/preview?off=1">Uitzetten</a></div>
      ) : null}
      <SiteBehaviour />
    </div>
  );
}
