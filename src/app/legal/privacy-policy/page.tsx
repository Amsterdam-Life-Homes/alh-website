import type { Metadata } from 'next';
import { shareMeta } from '../../../lib/og';
import { shell } from '../../../site/content';
import { LegalPage, Mail, Phone } from '../../../site/LegalPage';

const { name, kvk, vat } = shell.footer.company;

export const metadata: Metadata = {
  ...shareMeta('home', '/legal/privacy-policy'),
  title: 'Privacy Policy | Amsterdam Life Homes',
  description: 'What personal data Amsterdam Life Homes collects through this website, why, and what your rights are.',
  alternates: { canonical: '/legal/privacy-policy' },
};

export default function Page() {
  return (
    <LegalPage title="Privacy Policy" path="/legal/privacy-policy" updated="23 December 2026">
      <p>This page explains what personal data we collect through this website, why we need it, and what you can ask us to do with it.</p>
      <h2>Who we are</h2>
      <p>{name}, Amsterdam, The Netherlands (Chamber of Commerce {kvk}, VAT {vat}), is responsible for your personal data. You can reach us at <Mail /> or <Phone />.</p>
      <h2>What we collect and why</h2>
      <ul>
        <li><strong>When you fill in a form:</strong> your name, email address, phone number, budget, company and message, as far as you fill them in. We use this to answer your request and, if you ask us to, to prepare working together. The legal basis is taking steps at your request before entering into a contract, and our legitimate interest in answering you.</li>
        <li><strong>When you subscribe to our newsletter:</strong> your email address, and your name if you gave it in the same form. We only use it with your consent. You can withdraw that at any time with the unsubscribe link in every newsletter, or by emailing us. We can see whether a newsletter was opened and which links were clicked.</li>
        <li><strong>When you visit the website:</strong> technical data such as your IP address and browser type, which our hosting provider processes to deliver the site and keep it secure. The legal basis is our legitimate interest in a safe, working website.</li>
      </ul>
      <p>Please do not send passports, payslips or other sensitive documents through the forms on this website. We use an automatic check by Vercel to protect our forms against spam.</p>
      <h2>Who processes your data for us</h2>
      <p>We never sell your data. We use service providers who process it on our behalf: Vercel (website hosting), Resend (sending your form request to our own inbox), Loops (sending our newsletter) and Google Workspace (our email and the spreadsheet in which we keep form requests). Some of these companies are based outside the European Economic Area. Where data is transferred there, this happens under the safeguards that European privacy law requires.</p>
      <p>Video calls are booked through Cal.com. When you follow that link, you leave our website and Cal.com&apos;s own privacy policy applies as well.</p>
      <h2>How long we keep it</h2>
      <p>We keep form requests for as long as we need them to help you and delete them when they are no longer needed. We keep your newsletter address until you unsubscribe. If you become a client, we tell you separately which documents we need and how long we keep them, including where the law sets a fixed period.</p>
      <h2>Your rights</h2>
      <p>You can ask us to show, correct, delete or transfer your data, to limit how we use it, or object to its use. Email us at <Mail /> and we will reply within one month. If you are not happy with how we handle your data, you can also file a complaint with the Dutch Data Protection Authority, the <a href="https://autoriteitpersoonsgegevens.nl" target="_blank" rel="noreferrer">Autoriteit Persoonsgegevens</a>.</p>
    </LegalPage>
  );
}
