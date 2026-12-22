'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CITY_AREAS, MAP_VIEWBOX } from '../lib/cityMap';
import { SHADES } from '../lib/mapShades';
import { AREA_GUIDES } from '../lib/neighborhoods';
import { Name } from '../site/parts';

const [W, H] = MAP_VIEWBOX.split(' ').slice(2).map(Number);

// The city in 26 shades of red, with the neighbourhood guides listed beside
// it. Pointing at an area lights up its line in the list and the other way round.
export function CityMap({ minutes, children }: { minutes: Record<string, number>; children: React.ReactNode }) {
  const [hover, setHover] = useState<string | null>(null);
  const area = CITY_AREAS.find((a) => a.name === hover);
  return (
    <div className="gmap" onMouseLeave={() => setHover(null)}>
      <div className="gmapL">
        {children}
        <div className="glist">
          {Object.entries(AREA_GUIDES).map(([name, slug]) => (
            <Link
              key={name}
              href={`/blog/${slug}`}
              className={`grow${hover === name ? ' on' : ''}`}
              onMouseEnter={() => setHover(name)}
              onFocus={() => setHover(name)}
            >
              <Name t={name} />
              {minutes[name] ? <span className="gmin">{minutes[name]} min read</span> : null}
            </Link>
          ))}
        </div>
      </div>
      <div className="gmapR">
        <svg viewBox={MAP_VIEWBOX} role="group" aria-label="Map of Amsterdam by neighborhood" className={hover ? 'on' : undefined}>
          {CITY_AREAS.map((a) => {
            const shape = <path d={a.d} fill={SHADES[a.name]} fillRule="evenodd" className={hover === a.name ? 'on' : undefined} />;
            const on = { onMouseEnter: () => setHover(a.name), onClick: () => setHover(a.name) };
            return AREA_GUIDES[a.name] ? (
              <Link key={a.slug} href={`/blog/${AREA_GUIDES[a.name]}`} aria-label={`${a.name} guide`} onFocus={() => setHover(a.name)} {...on}>{shape}</Link>
            ) : (
              <g key={a.slug} {...on}>{shape}</g>
            );
          })}
        </svg>
        {area ? (
          <div className={`gmapTip${area.cx > W * 0.6 ? ' left' : ''}`} style={{ left: `${(area.cx / W) * 100}%`, top: `${(area.cy / H) * 100}%` }} aria-hidden="true">
            <b>{area.name}</b>
            <span>{AREA_GUIDES[area.name] ? 'Read the guide' : 'Guide coming soon'}</span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
