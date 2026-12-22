import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';
import { ORG } from '../../lib/schema';
import { SITE_URL } from '../../lib/site';

export const metadata: Metadata = pageMeta('contact');

const SCHEMA = [{ '@type': 'ContactPage', name: 'Contact Amsterdam Life Homes', url: `${SITE_URL}/contact`, mainEntity: ORG }];

export default function Page() {
  return <SitePage page="contact" path="/contact" name="Contact" schema={SCHEMA} />;
}
