import type { Metadata } from 'next';
import { SitePage } from '../../site/SitePage';
import { pageMeta } from '../../site/meta';

export const metadata: Metadata = pageMeta('reviews');

export default function Page() {
  return <SitePage page="reviews" path="/reviews" name="Reviews" />;
}
