'use client';

import type { CSSProperties } from 'react';
import { navHTML } from '../site/shell';
import { SiteBehaviour } from '../site/SiteBehaviour';
import '../site/site.css';

const HTML = { __html: navHTML({ current: '/blog' }) };

// The site menu on the blog. `offset` shifts the bar up by that many pixels
// (scroll-linked by the blog index, where the chapter bar takes its place).
export function SiteNav({ offset = 0 }: { offset?: number }) {
  return (
    <>
      <div className="alh blogNav kShell kLight hasSub noLabels heroless" style={{ '--navoff': `-${offset}px` } as CSSProperties} dangerouslySetInnerHTML={HTML} />
      <SiteBehaviour staticNav />
    </>
  );
}
