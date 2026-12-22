import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';

export const metadata: Metadata = pageMeta('contact');

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: 'Contact Amsterdam Life Homes',
  url: 'https://amsterdamlifehomes.com/contact',
  mainEntity: {
    '@type': 'RealEstateAgent',
    name: 'Amsterdam Life Homes',
    email: 'home@amsterdamlifehomes.com',
    telephone: '+31 6 1374 9944',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Amsterdam',
      addressCountry: 'NL',
    },
    openingHours: 'Mo-Fr 09:00-17:00',
  },
};

export default function Page() {
  return <SitePage page="contact" path="/contact" schema={SCHEMA} />;
}
