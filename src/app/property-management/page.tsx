import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';

export const metadata: Metadata = pageMeta('management');

export default function Page() {
  return <SitePage page="management" path="/property-management" name="Property management" />;
}
