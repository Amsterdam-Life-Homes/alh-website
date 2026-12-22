import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';
import { ORG } from '../../lib/schema';
import { SITE_URL } from '../../lib/site';

export const metadata: Metadata = pageMeta('about');

const SCHEMA = [{ '@type': 'AboutPage', name: 'About Amsterdam Life Homes', url: `${SITE_URL}/about`, mainEntity: ORG }];

export default function Page() {
  return <SitePage page="about" path="/about" name="About us" schema={SCHEMA} />;
}
