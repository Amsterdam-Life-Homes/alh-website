import type { Metadata } from 'next';
import { inter, logoSerif, mixta } from '../lib/fonts';
import { TabAttention } from '../components/TabAttention';
import { FeedbackMode } from '../components/FeedbackMode';
import { SITE_NAME, SITE_URL } from '../lib/site';
import './globals.css';

// No sitewide title template: service pages own their full titles. The blog
// segment adds its own "| The Amsterdam Guide" template in blog/layout.tsx.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description:
    'Fellow expats helping you rent, buy, or let your Amsterdam home. We have been in your shoes and treat every client like we would want to be treated.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mixta.variable} ${logoSerif.variable}`}>
      <body>
        <TabAttention />
        {children}
        <FeedbackMode />
      </body>
    </html>
  );
}
