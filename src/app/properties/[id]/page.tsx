import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SitePage } from '../../../site/SitePage';
import { portfolioState, PORTFOLIO_LIVE } from '../../../site/portfolio';
import { getListing, listingSections } from '../../../site/render';

export const metadata: Metadata = {
  title: 'Property | Amsterdam Life Homes',
  robots: PORTFOLIO_LIVE ? undefined : { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!(await portfolioState()).portfolio || !getListing(id)) notFound();
  return <SitePage path="/properties" sections={listingSections(id)} />;
}
