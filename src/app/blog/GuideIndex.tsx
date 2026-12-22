'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Name } from '../../site/parts';

export interface SearchItem { slug: string; title: string; category: string; text: string; min: number }

// The part of the guide that reacts: the search field, the results and the
// chapter bar. The chapters themselves are rendered on the server (children),
// so every article link is in the page for readers and search engines alike.
export function GuideIndex({ items, chapters, head, children }: {
  items: SearchItem[];
  chapters: { key: string; label: string }[];
  head: React.ReactNode;
  children: React.ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase();
  const results = useMemo(
    () => (q ? items.filter((a) => `${a.title} ${a.category} ${a.text}`.toLowerCase().includes(q)) : null),
    [items, q],
  );

  // Which chapter is on screen.
  useEffect(() => {
    let raf = 0;
    const spy = () => {
      raf = 0;
      let cur = '';
      chapters.forEach((c) => {
        const el = document.getElementById(c.key);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.35) cur = c.key;
      });
      setActive(cur);
    };
    const onScroll = () => { raf ||= requestAnimationFrame(spy); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, [chapters]);

  // On a phone the bar scrolls sideways: keep the current chapter in view.
  useEffect(() => {
    const box = bar.current;
    const link = box?.querySelector<HTMLElement>('[aria-current]');
    box?.scrollTo({ left: link ? link.offsetLeft - 22 : 0, behavior: 'smooth' });
  }, [active]);

  // Chapters come back after a search: let the page's scroll effects see them.
  const searching = Boolean(results);
  useEffect(() => { window.dispatchEvent(new Event('scroll')); }, [searching]);

  const toChapter = (e: React.MouseEvent, key: string) => {
    if (!searching) return;
    e.preventDefault();
    setQuery('');
    setTimeout(() => document.getElementById(key)?.scrollIntoView(), 60);
  };

  return (
    <>
      <section className="sec pagetitle v-kobu v-kobul">
        <div className="kwrap">
          {head}
          <form className="gsearch" role="search" onSubmit={(e) => { e.preventDefault(); field.current?.blur(); }}>
            <input
              ref={field}
              id="guide-search"
              name="q"
              type="search"
              autoComplete="off"
              enterKeyHint="search"
              placeholder={`Search all ${items.length} articles`}
              aria-label={`Search all ${items.length} articles`}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query ? <button type="button" className="gclear" onClick={() => { setQuery(''); field.current?.focus(); }}>Clear</button> : null}
          </form>
        </div>
      </section>

      <nav className="gbar" aria-label="Chapters">
        <div className="gbarIn" ref={bar}>
          {chapters.map((c) => (
            <a key={c.key} href={`#${c.key}`} aria-current={!searching && active === c.key ? 'true' : undefined} onClick={(e) => toChapter(e, c.key)}>{c.label}</a>
          ))}
          <button type="button" className="gbarS" onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); field.current?.focus({ preventScroll: true }); }}>Search</button>
        </div>
      </nav>

      {results ? (
        <section className="sec v-kobu v-kobul gresults">
          <div className="kwrap">
            <p className="kh kM" role="status">
              {results.length ? `${results.length} ${results.length === 1 ? 'article' : 'articles'} for “${query.trim()}”` : `Nothing for “${query.trim()}” yet`}
            </p>
            {results.length ? (
              <div className="kgLines">
                {results.map((a) => (
                  <Link key={a.slug} href={`/blog/${a.slug}`} className="kgLine"><Name t={a.title} /><span className="gmin">{a.category}, {a.min} min read</span></Link>
                ))}
              </div>
            ) : (
              <p className="kdek">Try BSN, deposit, 30% ruling, schools, or the name of a neighborhood.</p>
            )}
          </div>
        </section>
      ) : children}
    </>
  );
}
