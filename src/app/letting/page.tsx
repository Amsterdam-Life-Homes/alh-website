import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';

export const metadata: Metadata = pageMeta('letting');

export default function Page() {
  return <SitePage page="letting" path="/letting" name="Letting" />;
}
