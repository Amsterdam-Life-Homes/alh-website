import type { Metadata } from 'next';
import { SitePage } from '../../../site/SitePage';
import { pageMeta } from '../../../site/meta';

export const metadata: Metadata = pageMeta('verhuren');

export default function Page() {
  return <SitePage page="verhuren" path="/nl/huis-verhuren-aan-expats" name="Huis verhuren aan expats" lang="nl" />;
}
