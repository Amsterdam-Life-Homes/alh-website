import { CITY_AREAS, MAP_VIEWBOX } from '../lib/cityMap';

// The picture above a neighbourhood guide: the city in sand, its area in red.
export function CityMapHero({ active }: { active: string }) {
  return (
    <svg viewBox={MAP_VIEWBOX} className="amap" role="img" aria-label={`Map of Amsterdam with ${active} highlighted`}>
      {CITY_AREAS.map((a) => (
        <path key={a.slug} d={a.d} fill={a.name === active ? '#c92d0e' : '#e6dfd3'} fillRule="evenodd" />
      ))}
    </svg>
  );
}
