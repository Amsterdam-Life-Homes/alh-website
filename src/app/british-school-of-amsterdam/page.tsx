import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';

export const metadata: Metadata = pageMeta('bsa');

export default function Page() {
  return <SitePage page="bsa" path="/british-school-of-amsterdam" name="Homes near The British School of Amsterdam" />;
}
