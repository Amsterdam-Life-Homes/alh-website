'use client';

import { useEffect } from 'react';

export const FLAG = 'alh-feedback';

// Loads the feedback block only in a browser that once opened a page with ?feedback.
export function FeedbackMode() {
  useEffect(() => {
    try {
      if (location.pathname.startsWith('/studio')) return;
      if (new URLSearchParams(location.search).has('feedback')) localStorage.setItem(FLAG, '1');
      if (localStorage.getItem(FLAG)) import('./feedback').then((m) => m.startFeedback(FLAG));
    } catch { /* storage switched off: no feedback mode */ }
  }, []);
  return null;
}
