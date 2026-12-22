import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';

export const metadata: Metadata = pageMeta('about');

const SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'AboutPage',
  name: 'About Amsterdam Life Homes',
  url: 'https://amsterdamlifehomes.com/about',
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
  },
};

export default function Page() {
  return <SitePage page="about" path="/about" schema={SCHEMA} />;
}
