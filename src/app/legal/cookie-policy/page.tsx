import type { Metadata } from 'next';
import { shareMeta } from '../../../lib/og';
import { LegalPage, Mail } from '../../../site/LegalPage';

export const metadata: Metadata = {
  ...shareMeta('home', '/legal/cookie-policy'),
  title: 'Cookie Policy | Amsterdam Life Homes',
  description: 'Which cookies the Amsterdam Life Homes website uses.',
  alternates: { canonical: '/legal/cookie-policy' },
};

export default function Page() {
  return (
    <LegalPage title="Cookie Policy" path="/legal/cookie-policy" updated="22 December 2026">
      <h2>No tracking cookies</h2>
      <p>This website does not place advertising, analytics or other tracking cookies. That is why you do not see a cookie banner.</p>
      <h2>Links to other websites</h2>
      <p>We link to other websites, such as Cal.com for booking a video call, Google for our reviews, and our social media pages. Those websites may use their own cookies once you visit them. Their own policies apply there.</p>
      <h2>If this changes</h2>
      <p>If we start using cookies that need your permission, we will ask you first and update this page.</p>
      <h2>Questions</h2>
      <p>Email us at <Mail />. You can read how we handle personal data in our <a href="/legal/privacy-policy">Privacy Policy</a>.</p>
    </LegalPage>
  );
}
