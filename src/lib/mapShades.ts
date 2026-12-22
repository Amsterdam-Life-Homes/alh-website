// One shade of red per neighbourhood, from a light blush to the brand red.
// Spread so that areas next to each other always differ clearly. The outcome
// is the same on every run, so server and browser draw the same map.
import { CITY_AREAS } from './cityMap';

const LIGHT = [246, 228, 220];
const RED = [201, 45, 14];
const n = CITY_AREAS.length;
const near = CITY_AREAS.map((a, i) =>
  CITY_AREAS.map((_, j) => j).filter((j) => j !== i && Math.hypot(CITY_AREAS[j].cx - a.cx, CITY_AREAS[j].cy - a.cy) < 150),
);
const level: number[] = Array(n).fill(-1);
[...CITY_AREAS.keys()]
  .sort((i, j) => near[j].length - near[i].length)
  .forEach((i) => {
    let best = -1;
    let score = -1;
    for (let k = 0; k < n; k++) {
      if (level.includes(k)) continue;
      const d = near[i].filter((j) => level[j] >= 0).map((j) => Math.abs(level[j] - k));
      const s = d.length ? Math.min(...d) : n;
      if (s > score) { score = s; best = k; }
    }
    level[i] = best;
  });

export const SHADES: Record<string, string> = Object.fromEntries(
  CITY_AREAS.map((a, i) => [
    a.name,
    `rgb(${LIGHT.map((v, c) => Math.round(v + ((RED[c] - v) * level[i]) / (n - 1))).join(' ')})`,
  ]),
);
