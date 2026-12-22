import { SITE_NAME, SITE_URL } from './site';

// Link-preview metadata shared by every page: the branded 1200x630 card in
// /public/og plus the large-image twitter card. Page title and description
// are inherited by og:title / og:description automatically, so pages only
// name their card and their own path.
export function shareMeta(card: string, path: string) {
  const img = `${SITE_URL}/og/${card}.jpg`;
  return {
    openGraph: { siteName: SITE_NAME, type: 'website' as const, url: SITE_URL + path, images: [{ url: img, width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' as const, images: [img] },
  };
}
