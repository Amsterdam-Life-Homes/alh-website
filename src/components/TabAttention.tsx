'use client';

import { useEffect } from 'react';

// The tab icon is the logo's "A", switching between dark and light. While the
// tab is hidden the title also crawls like a ticker; on return it snaps back.
// Safari ignores changing icons and simply shows the first one.
const CRAWL = 'Amsterdam Life Homes · expat housing in Amsterdam · ';
const FRAMES = ['/fav/a-dark.png', '/fav/a-light.png'];

export function TabAttention() {
  useEffect(() => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let step = 0;
    const swap = calm ? null : setInterval(() => {
      step += 1;
      document.querySelectorAll<HTMLLinkElement>('link[rel="icon"]').forEach((l) => { l.href = FRAMES[step % 2]; });
    }, 1400);

    let crawl: ReturnType<typeof setInterval> | null = null;
    let savedTitle = '';
    const stop = () => {
      if (!crawl) return;
      clearInterval(crawl);
      crawl = null;
      document.title = savedTitle;
    };
    const onVis = () => {
      if (!document.hidden) return stop();
      if (crawl || calm) return;
      savedTitle = document.title;
      let i = 0;
      crawl = setInterval(() => {
        i = (i + 1) % CRAWL.length;
        document.title = CRAWL.slice(i) + CRAWL.slice(0, i);
      }, 700);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      if (swap) clearInterval(swap);
      document.removeEventListener('visibilitychange', onVis);
      stop();
    };
  }, []);

  return null;
}
