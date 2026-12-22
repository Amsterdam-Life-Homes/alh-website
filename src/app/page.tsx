import type { Metadata } from 'next';
import { SitePage } from '../site/SitePage';
import { pageMeta } from '../site/meta';
import { websiteNode } from '../lib/schema';

export const metadata: Metadata = pageMeta('home');

const SCHEMA = [websiteNode];

export default function Page() {
  return <SitePage page="home" path="/" schema={SCHEMA} />;
}
