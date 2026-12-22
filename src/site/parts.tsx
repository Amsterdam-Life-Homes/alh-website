// The site's recurring link shapes as components, for pages written in React.
import Link from 'next/link';

export const Arrow = () => <span className="kar" aria-hidden="true">↗</span>;

/** A title with the arrow attached to its last word, so it never wraps alone. */
export function Name({ t }: { t: string }) {
  const words = t.trim().split(' ');
  const last = words.pop();
  return (
    <span className="kname">
      {words.length ? `${words.join(' ')} ` : null}
      <span className="nw">{last}{'\u00a0'}<Arrow /></span>
    </span>
  );
}

export const Go = ({ href, children, sm }: { href: string; children: React.ReactNode; sm?: boolean }) => (
  <Link href={href} className={`kgo${sm ? ' sm' : ''}`}><span>{children}</span><Arrow /></Link>
);

/** An article photo cut to the given size by the image service. */
export const crop = (url: string, w: number, h: number) => `${url.split('?')[0]}?w=${w}&h=${h}&fit=crop&auto=format&q=75`;

/** Its own shape, uncut (some covers have a title in the picture). Very tall ones become 4:3. */
export function fullSize(url: string) {
  const m = url.match(/-(\d+)x(\d+)\./);
  const ratio = m ? Math.max(4 / 3, Number(m[1]) / Number(m[2])) : 1.5;
  return { w: 1200, h: Math.round(1200 / ratio) };
}
