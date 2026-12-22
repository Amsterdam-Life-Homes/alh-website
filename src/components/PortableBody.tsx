import { articleHref, articleSlug } from '../lib/articleLinks';
import { PortableText, type PortableTextComponents } from '@portabletext/react';
import type { PortableTextBlock } from '@portabletext/types';
import { urlForImage } from '../sanity/lib/image';

interface StepsValue {
  steps?: { _key: string; lead?: string; text?: string }[];
}
interface QuoteValue {
  quote?: string;
  attribution?: string;
}
interface CalloutValue {
  label?: string;
  text?: string;
}

// Same id on the heading and in the contents list.
export const headingText = (b: PortableTextBlock) =>
  ((b.children ?? []) as { text?: string }[]).map((c) => c.text ?? '').join('').trim();
export const headingId = (b: PortableTextBlock) =>
  `${headingText(b).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)}-${(b._key ?? '').slice(0, 4)}`;

// `live` holds the addresses under /blog that exist. A link to a guide that is
// still a draft shows as plain text, and turns into a link once it is published.
const componentsFor = (live: Set<string>): PortableTextComponents => ({
  block: {
    normal: ({ children }) => <p>{children}</p>,
    h2: ({ children, value }) => <h2 id={headingId(value)}>{children}</h2>,
    h3: ({ children }) => <h3>{children}</h3>,
  },
  list: {
    bullet: ({ children }) => <ul>{children}</ul>,
    number: ({ children }) => <ol>{children}</ol>,
  },
  listItem: {
    bullet: ({ children }) => <li>{children}</li>,
    number: ({ children }) => <li>{children}</li>,
  },
  marks: {
    strong: ({ children }) => <strong>{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    link: ({ children, value }) => {
      const href = articleHref((value as { href?: string })?.href);
      const slug = articleSlug(href);
      if (slug && !live.has(slug)) return <>{children}</>;
      const external = /^https?:\/\//.test(href);
      return (
        <a
          href={href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {children}
        </a>
      );
    },
  },
  types: {
    stepsCallout: ({ value }) => {
      const steps = (value as StepsValue).steps ?? [];
      return (
        <ol className="asteps">
          {steps.map((step, i) => (
            <li key={step._key}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <span>
                {step.lead ? <strong>{step.lead}</strong> : null}
                {step.lead && step.text ? ' ' : null}
                {step.text}
              </span>
            </li>
          ))}
        </ol>
      );
    },
    pullQuote: ({ value }) => {
      const v = value as QuoteValue;
      return (
        <blockquote className="aquote">
          <p>{v.quote}</p>
          {v.attribution ? <footer>{v.attribution}</footer> : null}
        </blockquote>
      );
    },
    callout: ({ value }) => {
      const v = value as CalloutValue;
      return (
        <div className="acall">
          {v.label ? <span>{v.label}</span> : null}
          <p>{v.text}</p>
        </div>
      );
    },
    inlineImage: ({ value }) => {
      const built = urlForImage(value as never);
      const src = built ? built.width(1400).url() : null;
      const v = value as { alt?: string; caption?: string };
      if (!src) return null;
      const size = src.match(/-(\d+)x(\d+)\./);
      return (
        <figure>
          <div>
            <img src={`${src}&auto=format&q=75`} width={size?.[1]} height={size?.[2]} alt={v.alt ?? ''} loading="lazy" />
          </div>
          {v.caption ? <figcaption>{v.caption}</figcaption> : null}
        </figure>
      );
    },
  },
});

export function PortableBody({ value, live }: { value: PortableTextBlock[]; live: Set<string> }) {
  if (!value || value.length === 0) return null;
  return <PortableText value={value} components={componentsFor(live)} />;
}
