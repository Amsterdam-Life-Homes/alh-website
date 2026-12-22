// Structured data (JSON-LD). Rule: only what a visitor can also read on the
// site. No ratings about ourselves, no prices, no names of team members.
import { shell } from '../site/content';
import { SITE_NAME, SITE_URL } from './site';

type Node = Record<string, unknown>;
export const ORG = { '@id': `${SITE_URL}/#org` };

const line = (test: (c: string) => boolean) => shell.footer.contact.find(test);
const legal = shell.footer.company;

export const orgNode: Node = {
  '@type': 'RealEstateAgent',
  ...ORG,
  name: SITE_NAME,
  ...(legal.name ? { legalName: legal.name } : {}),
  ...(legal.vat ? { vatID: legal.vat } : {}),
  ...(legal.kvk ? { identifier: { '@type': 'PropertyValue', name: 'KvK', value: legal.kvk } } : {}),
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  image: `${SITE_URL}/og/home.jpg`,
  email: line((c) => c.includes('@')),
  telephone: line((c) => c.startsWith('+')),
  address: {
    '@type': 'PostalAddress',
    ...(legal.street ? { streetAddress: legal.street, postalCode: legal.postcode } : {}),
    addressLocality: 'Amsterdam',
    addressCountry: 'NL',
  },
  areaServed: { '@type': 'City', name: 'Amsterdam' },
  openingHoursSpecification: {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    opens: '09:00',
    closes: '17:00',
  },
  sameAs: shell.footer.socials.map((s) => s.href),
};

export const websiteNode: Node = {
  '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, inLanguage: 'en', publisher: ORG,
};

/** Path from the home page down to this page. */
export const crumbs = (...trail: [name: string, path: string][]): Node => ({
  '@type': 'BreadcrumbList',
  itemListElement: ([['Home', '']] as [string, string][]).concat(trail).map(([name, path], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: SITE_URL + path,
  })),
});

export const graph = (...nodes: Node[]) => ({ '@context': 'https://schema.org', '@graph': nodes });
