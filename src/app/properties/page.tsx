import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SitePage } from '../../site/SitePage';
import { portfolioState, PORTFOLIO_LIVE } from '../../site/portfolio';

export const metadata: Metadata = {
  title: 'Properties | Amsterdam Life Homes',
  robots: PORTFOLIO_LIVE ? undefined : { index: false, follow: false },
};

export default async function Page() {
  if (!(await portfolioState()).portfolio) notFound();
  return <SitePage page="properties" path="/properties" />;
}
