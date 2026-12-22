'use client';

import { useEffect } from 'react';
import { startSite } from './behaviour';

export function SiteBehaviour({ staticNav = false }: { staticNav?: boolean }) {
  useEffect(() => startSite({ staticNav }), [staticNav]);
  return null;
}
