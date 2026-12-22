import { draftMode } from 'next/headers';

// The property portfolio still holds example homes. Visitors never see it.
// Test view: open /api/preview?key=... (see README), only for your own browser.
// When the real homes are in listings.json, set this to true.
export const PORTFOLIO_LIVE = false;

export async function portfolioState() {
  const preview = (await draftMode()).isEnabled;
  return { portfolio: PORTFOLIO_LIVE || preview, preview };
}
