import type { Metadata } from 'next';
import { SitePage } from '../site/SitePage';
import { pageMeta } from '../site/meta';

export const metadata: Metadata = pageMeta('home');

const SCHEMA = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://amsterdamlifehomes.com/#org',
      name: 'Amsterdam Life Homes',
      url: 'https://amsterdamlifehomes.com',
      email: 'home@amsterdamlifehomes.com',
      telephone: '+31 6 1374 9944',
      address: { '@type': 'PostalAddress', addressLocality: 'Amsterdam', addressCountry: 'NL' },
      sameAs: [
        'https://www.instagram.com/amsterdamlifehomes/',
        'https://www.linkedin.com/company/amsterdamlifehomes',
        'https://www.youtube.com/@AmsterdamLifeHomes',
        'https://www.tiktok.com/@amsterdamlife.homes',
      ],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://amsterdamlifehomes.com/#website',
      url: 'https://amsterdamlifehomes.com',
      name: 'Amsterdam Life Homes',
      publisher: { '@id': 'https://amsterdamlifehomes.com/#org' },
    },
    {
      '@type': 'RealEstateAgent',
      '@id': 'https://amsterdamlifehomes.com/#agent',
      name: 'Amsterdam Life Homes',
      url: 'https://amsterdamlifehomes.com',
      email: 'home@amsterdamlifehomes.com',
      telephone: '+31 6 1374 9944',
      areaServed: 'Amsterdam',
      address: { '@type': 'PostalAddress', addressLocality: 'Amsterdam', addressCountry: 'NL' },
      parentOrganization: { '@id': 'https://amsterdamlifehomes.com/#org' },
    },
  ],
};

export default function Page() {
  return <SitePage page="home" path="/" schema={SCHEMA} />;
}
