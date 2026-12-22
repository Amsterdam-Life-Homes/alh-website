import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';

export const metadata: Metadata = pageMeta('renting');

export default function Page() {
  return <SitePage page="renting" path="/renting" name="Renting" />;
}
