import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';

export const metadata: Metadata = pageMeta('buying');

export default function Page() {
  return <SitePage page="buying" path="/buying" name="Buying" />;
}
