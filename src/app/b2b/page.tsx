import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';

export const metadata: Metadata = pageMeta('b2b');

export default function Page() {
  return <SitePage page="b2b" path="/b2b" name="For companies" />;
}
