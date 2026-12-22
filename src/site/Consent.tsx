'use client';

import { useEffect, useState } from 'react';
import { SITE_HOST } from '../lib/site';

// Google Tag Manager, only after a yes. Off until NEXT_PUBLIC_GTM_ID is set in
// Vercel. Look at the question on a test link with ?cookies=1 (loads nothing).
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const KEY = 'alh-cookies';
// Ways to reach us, and the name Analytics gets for a click on them.
const CONTACT = [
  ['https://cal.com/', 'booking_click'], ['https://wa.me/', 'whatsapp_click'], ['tel:', 'phone_click'], ['mailto:', 'email_click'],
];
type Win = Window & { dataLayer?: unknown[]; alhGtm?: boolean };

function load() {
  const w = window as Win;
  if (!GTM_ID || w.alhGtm || window.location.hostname !== SITE_HOST) return;
  w.alhGtm = true;
  const layer = (w.dataLayer = w.dataLayer ?? []);
  // Google reads these commands only in the shape of an arguments object.
  function gtag(..._: unknown[]) { layer.push(arguments); } // eslint-disable-line prefer-rest-params, @typescript-eslint/no-unused-vars
  gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  layer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.append(s);
}

const push = (event: Record<string, unknown>) => { if ((window as Win).alhGtm) (window as Win).dataLayer?.push(event); };

export function Consent() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const look = window.location.hostname !== SITE_HOST && new URLSearchParams(window.location.search).has('cookies');
    if (!GTM_ID && !look) return;
    const saved = localStorage.getItem(KEY);
    if (saved === 'yes') load();
    else if (saved !== 'no' || look) setOpen(true);

    // No personal data in these events: only which form, never what was typed.
    const sent = (e: Event) => push({ event: 'form_sent', ...(e as CustomEvent).detail });
    const click = (e: MouseEvent) => {
      const t = e.target as Element;
      if (t.closest('[data-cookies]')) setOpen(true);
      const href = t.closest('a[href]')?.getAttribute('href') ?? '';
      const kind = CONTACT.find(([start]) => href.startsWith(start));
      if (kind) push({ event: kind[1], page: window.location.pathname });
    };
    window.addEventListener('alh:sent', sent);
    document.addEventListener('click', click);
    return () => { window.removeEventListener('alh:sent', sent); document.removeEventListener('click', click); };
  }, []);

  const choose = (yes: boolean) => {
    localStorage.setItem(KEY, yes ? 'yes' : 'no');
    setOpen(false);
    if (yes) return load();
    // Taken back: remove Google's cookies and start clean.
    if ((window as Win).alhGtm) {
      document.cookie.split('; ').map((c) => c.split('=')[0]).filter((n) => /^_g(a|cl)/.test(n)).forEach((n) => {
        document.cookie = `${n}=; Max-Age=0; path=/; domain=.${SITE_HOST}`;
        document.cookie = `${n}=; Max-Age=0; path=/`;
      });
      window.location.reload();
    }
  };

  if (!open) return null;
  return (
    <section className="ck" aria-label="Cookies">
      <p>May we use Google Analytics to see which pages help people? It only runs if you say yes. <a href="/legal/cookie-policy">Cookie Policy</a></p>
      <div>
        <button type="button" onClick={() => choose(false)}>No, thanks</button>
        <button type="button" onClick={() => choose(true)}>Yes, that is fine</button>
      </div>
    </section>
  );
}
