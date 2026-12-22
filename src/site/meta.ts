import type { Metadata } from 'next';
import { shareMeta } from '../lib/og';
import { getPage, type PageKey } from './render';

export function pageMeta(key: Exclude<PageKey, 'properties'>): Metadata {
  const p = getPage(key);
  return { ...shareMeta(key), title: p.metaTitle, description: p.metaDescription, alternates: { canonical: p.path } };
}
