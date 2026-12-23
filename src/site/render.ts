// The page sections (Kobu Light), rendered to HTML on the server. Design and
// markup come from the approved Site Studio; copy lives in pages.json.
import { GUIDES } from '../lib/guides';
import { AREA_GUIDES } from '../lib/neighborhoods';
import schoolMap from '../lib/schoolMap.json';
import listingData from './listings.json';
import { landlordSums, money, type Amounts } from './calc';
import { facts, pages as content, shell } from './content';
import { a, esc, kgo, kmono, lines, INTAKE_URL, NE, pic, type Any } from './html';

interface Ctx { page: string; light: true }
const C = content as Any;
const LISTINGS = listingData as Any;
const STATUS = LISTINGS.status;
const isAvail = (l: Any) => l.status === 'available';
const img = (p?: string) => p || '';
const findReview = (name: string) => C.reviews.find((r: Any) => r.who === name) || C.reviews.find((r: Any) => r.who.includes(name.split(' ')[0]));
const SVC_IMG: Record<string, string> = { '/renting': '/detail/palm.webp', '/letting': '/detail/red-door.webp', '/property-management': '/detail/taps.webp', '/buying': '/detail/planter.webp', '/b2b': '/detail/lamps.webp' };
const SVC_SHORT: Record<string, string> = { '/renting': 'Renting', '/letting': 'Letting', '/property-management': 'Property management', '/buying': 'Buying', '/b2b': 'For companies' };

// title + arrow where the arrow can never drop to a line of its own
const tNE = (t: Any) => { const w = String(t || '').trim().split(' '); const last = w.pop(); return (w.length ? esc(w.join(' ')) + ' ' : '') + '<span class="nw">' + esc(last) + '&nbsp;' + NE + '</span>'; };
const klbl = (t: Any) => (t ? '<span class="lbl">' + esc(t) + '</span>' : '');
const ktag = (t: Any, dot?: boolean) => '<span class="ktag">' + (dot === false ? '' : '<i></i>') + esc(t) + '</span>';
// reveal text: words light up as you scroll, the first one is always lit
export const krev = (str: Any, tag: string, cls?: string) => {
  const words = String(str || '').split(/\s+/).filter(Boolean);
  return '<' + tag + ' class="kh ' + (cls || 'kXL') + ' krev">' + words.map((w: Any, i: number) => '<span class="w' + (i === 0 ? ' on' : '') + '">' + esc(w) + '</span>').join(' ') + '</' + tag + '>';
};
const kh = (str: Any, tag?: string, cls?: string) => '<' + (tag || 'h2') + ' class="kh ' + (cls || 'kL') + '">' + esc(str) + '</' + (tag || 'h2') + '>';
const kparas = (arr: Any, cls?: string) => (arr && arr.length ? '<div class="kparas' + (cls ? ' ' + cls : '') + '">' + arr.map((p: Any) => '<p>' + esc(p) + '</p>').join('') + '</div>' : '');
const K: Record<string, (s: Any, ctx: Ctx) => string> = {};

K.pagetitle = (s: Any) => '<div class="kwrap kstate">' + '<div class="kmain">' + klbl(s.label) + krev(s.title, 'h1') + '</div>' +
  '<div class="kside">' + kparas(s.paras) + (s.cta ? kgo(s.cta) : '') + '</div></div>';

K.statement = (s: Any, ctx: Ctx) => {
  const go = s.cta ? kgo(s.cta) : (ctx.page === 'home' ? kgo({ label: 'Schedule a call', href: INTAKE_URL }) : '');
  return '<div class="kwrap kstate"><div class="kmain">' + klbl(s.label) + krev(s.title, 'h2') + '</div>' +
    '<div class="kside">' + (s.logo ? pic(img(s.logo.src), s.logo.alt, { attr: 'class="kplogo"' }) : '') + (s.dek ? '<p class="kdek">' + esc(s.dek) + '</p>' : '') + go + '</div></div>';
};

K.split = (s: Any, ctx: Ctx) => ctx.light
  ? '<div class="kwrap ksplitL"><h2 class="kh ktwo"><span>' + esc(s.label || 'Who we are') + '</span><br>' + esc(s.title) + '</h2>' +
    '<figure class="kfig">' + pic(img(s.img), s.alt) + '</figure>' +
    '<div class="ktxt">' + kparas(s.paras, 'small') + (s.quote ? '<p class="kpq">' + esc(s.quote.text) + (s.quote.who ? kmono(s.quote.who) : '') + '</p>' : '') + (s.link ? kgo(s.link) : '') + '</div></div>'
  :  '<div class="kwrap ksplit"><div class="ktxt">' + klbl(s.label) + kh(s.title, 'h2', 'kXL') + kparas(s.paras, 'small') +
  (s.quote ? '<p class="kpq">' + esc(s.quote.text) + (s.quote.who ? kmono(s.quote.who) : '') + '</p>' : '') + (s.link ? kgo(s.link) : '') + '</div>' +
  '<figure class="kfig">' + pic(img(s.img), s.alt) + '</figure></div>';

// staggered gallery card: picture, title with arrow, mono line, outline tag
const kcard = (href: Any, im: Any, alt: Any, title: Any, mono?: Any, tag?: Any, prose?: boolean) => a(href,
  '<span class="kim">' + pic(img(im), alt) + '</span>' +
  '<span class="kcap"><span class="kct"><span class="kname">' + tNE(title) + '</span>' + (mono ? (prose ? '<span class="kpr">' + esc(mono) + '</span>' : kmono(mono)) : '') + '</span></span>', 'kcard');

K.services = (s: Any) => {
  const items = s.items || [];
  return '<div class="kwrap"><div class="khead"><div>' + kmono('What we do') + kh(s.title || 'Our services', 'h2', 'kL') + '</div></div>' +
    '<div class="kstag">' + items.map((it: Any, i: number) => kcard(it.href, SVC_IMG[it.href], '', SVC_SHORT[it.href] || it.name, it.promise, 'Service 0' + (i + 1), true)).join('') + '</div></div>';
};

// photos of us: one wide picture, a large + small detail pair, or two portraits
const kfig = (src: Any, alt: Any, cls?: string) => '<figure class="kfig' + (cls ? ' ' + cls : '') + '">' + pic(img(src), alt) + '</figure>';
// On About this photo is the first thing you see, so it may not wait.
K.band = (s: Any, ctx: Ctx) => '<div class="kwrap kband"><figure class="kfig">' + pic(img(s.img), s.alt, { first: ctx.page === 'about', sizes: '100vw' }) + '</figure></div>';
K.duo = (s: Any) => '<div class="kwrap kduo' + (s.tall ? ' tall' : '') + (s.flip ? ' flip' : '') + '">' + kfig(s.img, s.alt, 'big') + kfig(s.img2, s.alt2, 'small') + '</div>';
K.pair = (s: Any) => '<div class="kwrap kduoP">' + (s.items || []).map((x: Any) => kfig(x.img, x.alt)).join('') + '</div>';

K.photos = (s: Any, ctx: Ctx) => {
  const items = s.items || [];
  if (s.guideTile && s.guide && ctx && ctx.light) {
    // home: one guide header, then compact article rows with small pictures
    const gl = s.guide.link || { href: '/blog' };
    return '<div class="kwrap kgRow"><div class="khead"><div>' + kh(s.guide.title, 'h2', 'kL') + '<p class="kdek">' + esc(s.guide.dek) + '</p></div>' + kgo({ label: 'Read all articles', href: gl.href }) + '</div>' +
      '<div class="kgLines">' + items.map((it: Any) => a(it.href, '<span class="kname">' + tNE(it.caption) + '</span>', 'kgLine')).join('') + '</div></div>';
  }
  const head = (s.label || s.title) ? (ctx && ctx.light
    ? '<div class="khead lft">' + kmono(s.label || 'Our Amsterdam guide') + (s.title ? kh(s.title, 'h2', 'kL') : '') + '</div>'
    : '<div class="khead center">' + kmono(s.label || 'Our Amsterdam guide') + (s.title ? '<p class="kcenter">' + esc(s.title) + '</p>' : '') + '</div>') : '';
  const cards = items.map((it: Any) => it.href ? kcard(it.href, it.img, it.alt, it.caption || '', '', it.href.startsWith('/blog') ? 'Amsterdam guide' : 'Read more')
    : '<div class="kcard"><span class="kim">' + pic(img(it.img), it.alt) + '</span>' + (it.caption ? '<span class="kcap"><span class="kname">' + esc(it.caption) + '</span></span>' : '') + '</div>').join('');
  const g = s.guideTile && s.guide ? '<div class="kgtile">' + kmono('The guide') + '<p class="kh kM">' + esc(s.guide.title) + '</p><p class="kdek">' + esc(s.guide.dek) + '</p>' + kgo(s.guide.link || { label: 'Read our guide', href: '/blog' }) + '</div>' : '';
  return '<div class="kwrap">' + head + '<div class="kpair' + (ctx && ctx.light ? ' kzig2' : '') + '">' + cards + g + '</div></div>';
};

K.guide = (s: Any, ctx: Ctx) => {
  const l = s.link || { label: 'Read our Amsterdam guide', href: '/blog' };
  if (ctx && ctx.light) return '<div class="kwrap kguideL"><div>' + kmono(s.label || 'Our Amsterdam guide') + kh(s.title, 'h2', 'kL') + '<p class="kdek">' + esc(s.dek) + '</p></div>' + kgo({ label: 'Read all articles', href: l.href }) + '</div>' +
    (s.items ? '<div class="kwrap kguideGo"><div class="kgLines">' + s.items.map((it: Any) => a(it.href, '<span class="kname">' + tNE(it.caption) + '</span>', 'kgLine')).join('') + '</div></div>' : '');
  return '<div class="kwrap kguide">' + kmono(s.label || 'Our Amsterdam guide') + '<p class="kcenter big">' + esc(s.title) + '</p><p class="kdek center">' + esc(s.dek) + '</p>' +
    '<div class="kright">' + kgo(l) + '</div></div>';
};

function krv(r: Any, tags?: boolean) {
  if (!r) return '';
  return '<figure class="krv"><blockquote>&ldquo;' + esc(r.quote) + '&rdquo;</blockquote><p>' + esc(r.body) + '</p><figcaption>' + kmono(r.who) + (tags && r.tags ? '<span class="kmono dim">' + r.tags.map(esc).join(' · ') + '</span>' : '') + '</figcaption></figure>';
}
// Whatever keeps moving by itself can be stopped (WCAG 2.2.2).
const kpause = (what: string, name: string) => '<button type="button" class="kpause" data-pause="' + what + '" data-name="' + esc(name) + '" aria-label="Pause ' + esc(name) + '">' +
  '<svg class="pause" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 0h2.4v10H1.5zM6.1 0h2.4v10H6.1z"/></svg><svg class="play" viewBox="0 0 10 10" aria-hidden="true"><path d="M1.8 0 9.5 5 1.8 10z"/></svg></button>';
function klogos(label: string) {
  const set = (alt: boolean) => C.logos.map((l: Any) => pic(img(l.file), alt && l.name, { attr: 'style="--h:' + (l.h || 26) + 'px"' })).join('');
  return '<div class="klogos"><div class="klogosH">' + kmono(label) + kpause('logos', 'the moving logos') + '</div><div class="win"><div class="trk">' + set(true) + set(false) + '</div></div></div>';
}
K.reviews = (s: Any) => {
  const list = (s.who || []).map(findReview).filter(Boolean);
  const [first, ...rest] = list;
  return '<div class="kwrap">' + kmono(s.label || 'In their words') +
    (first ? '<div class="kbigq">' + krev('“' + first.quote + '”', 'blockquote', 'kXL') + '<div class="kwho">' + kmono(first.who) + '</div></div>' : '') +
    '<div class="krow"><div class="kintro">' + kh(s.title, 'h2', 'kM') + '<p class="kdek">' + esc(s.dek) + '</p>' + (s.link ? kgo(s.link) : '') + '</div>' + (rest.length === 3 ? '<div class="kcol">' + krv(rest[0], s.showTags) + krv(rest[1], s.showTags) + '</div>' + krv(rest[2], s.showTags) : rest.map((r: Any) => krv(r, s.showTags)).join('')) + '</div>' +
    (s.logosLabel ? klogos(s.logosLabel) : '') + '</div>';
};
K.svcbar = (s: Any) => {
  const items = (shell.nav).filter((n: Any) => SVC_SHORT[n.href]);
  return '<div class="kwrap kgRow"><div class="khead"><div>' + kh(s.title || 'Our services', 'h2', 'kL') + (s.dek ? '<p class="kdek">' + esc(s.dek) + '</p>' : '') + '</div></div>' +
    '<div class="kgLines n5">' + items.map((n: Any) => a(n.href, '<span class="kname">' + tNE(n.label) + '</span>', 'kgLine')).join('') + '</div></div>';
};
K.logos = (s: Any) => '<div class="kwrap">' + klogos(s.label || 'Among others, our clients work at') + '</div>';

K.cells = (s: Any) => {
  const cells = s.cells || [];
  const head = (s.label || s.title || s.dek) ? '<div class="khead"><div>' + klbl(s.label) + (s.title ? kh(s.title, 'h2', 'kL') : '') + '</div>' + (s.dek ? '<p class="kdek">' + esc(s.dek) + '</p>' : '') + '</div>' : '';
  return '<div class="kwrap">' + head + '<div class="kcells n' + (cells.length === 6 ? 3 : Math.min(cells.length, 4)) + '">' + cells.map((c: Any, i: number) => {
    if (c.quote) return '<div class="kcell q">' + krev(c.quote, 'p', 'kM') + '</div>';
    // One block on its own needs no number.
    const tag = c.label || (cells.filter((x: Any) => !x.quote).length > 1 ? String(i + 1).padStart(2, '0') : '');
    return '<div class="kcell">' + (tag ? kmono(tag) : '') + (c.title ? kh(c.title, s.title ? 'h3' : 'h2', 'kM') : '') + kparas(c.paras, 'small') +
      (c.lines ? '<ul class="klines">' + c.lines.map((l: Any) => '<li>' + esc(l) + '</li>').join('') + '</ul>' : '') + (c.footnote ? '<p class="kfoot">' + esc(c.footnote) + '</p>' : '') + '</div>';
  }).join('') + '</div>' + (s.link ? '<div class="kcellsGo">' + kgo(s.link) + '</div>' : '') + '</div>';
};

K.steps = (s: Any) => '<div class="kwrap"><div class="khead"><div>' + klbl(s.label) + kh(s.title, 'h2', 'kL') + '</div>' + (s.dek ? '<p class="kdek">' + esc(s.dek) + '</p>' : '') + '</div>' +
  '<ol class="ksteps">' + (s.steps || []).map((x: Any, i: number) => '<li>' + kmono(x.n || String(i + 1).padStart(2, '0')) + '<h3 class="kh kM">' + esc(x.title) + '</h3><div><p>' + esc(x.text) + '</p>' +
    (x.note ? '<span class="kmono dim">' + esc(x.note) + '</span>' : '') + (x.link ? kgo(x.link, 'sm') : '') + '</div></li>').join('') + '</ol></div>';

// A process as a timeline: phases on the left, numbered steps on a line, and when
// each one happens on the right. The numbers run on through all phases.
K.journey = (s: Any) => {
  let n = 0;
  return '<div class="kwrap"><div class="khead"><div>' + klbl(s.label) + kh(s.title, 'h2', 'kL') + '</div>' + (s.dek ? '<p class="kdek">' + esc(s.dek) + '</p>' : '') + '</div>' +
    (s.phases || []).map((p: Any) => '<div class="kphase">' + kh(p.title, 'h3', 'kM') + '<ol start="' + (n + 1) + '">' + p.steps.map((x: Any) =>
      '<li' + (x.key ? ' class="key"' : '') + '><span class="kjn" aria-hidden="true">' + ++n + '</span><div><h4>' + esc(x.title) + '</h4><p>' + esc(x.text) + '</p></div>' + (x.when ? '<span class="kjw">' + esc(x.when) + '</span>' : '') + '</li>').join('') + '</ol></div>').join('') +
    (s.foot ? '<p class="kfoot">' + esc(s.foot) + '</p>' : '') + '</div>';
};

K.fee = (s: Any) => '<div class="kwrap kfee"><div>' + klbl(s.label) + kh(s.title, 'h2', 'kL') + (s.price ? '<p class="kprice">' + esc(s.price) + '</p>' : '') + kparas(s.paras, 'small') + (s.quote ? '<p class="kpq">' + esc(s.quote.text) + '</p>' : '') + '</div>' +
  '<div class="kfcards">' + (s.cards || []).map((c: Any) => '<div class="kfcard">' + (c.label ? kmono(c.label) : '') + (c.value ? '<span class="kfv">' + esc(c.value) + '</span>' : '') + (c.title ? '<span class="kft">' + esc(c.title) + '</span>' : '') +
    (c.text ? '<p>' + esc(c.text) + '</p>' : '') + (c.lines ? '<ul class="klines">' + c.lines.map((l: Any) => '<li>' + esc(l) + '</li>').join('') + '</ul>' : '') + '</div>').join('') + '</div></div>';

// Sliders for landlords: what is left of the rent. The first picture is complete
// without JavaScript; behaviour.ts recalculates it with the same sums.
// "i" next to a question: opens a short explanation right there.
const kinfo = (id: string, about: string, i: Any) => ({
  button: '<button class="kcI" type="button" aria-expanded="false" aria-controls="' + id + '-i" aria-label="' + esc(about) + '"><span aria-hidden="true">i</span></button>',
  panel: '<div class="kcInfo" id="' + id + '-i" hidden><p>' + esc(i.title) + '</p>' + (i.items.length > 1 ? '<ul>' + i.items.map((x: string) => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="one">' + esc(i.items[0]) + '</p>') + (i.after ? '<p class="one">' + esc(i.after) + '</p>' : '') + '</div>',
});

K.calc = (s: Any) => {
  const percent = parseFloat(facts.manageFee);
  const euros = (x: string) => Number(x.replace(/\D/g, ''));
  const rates = { assets: parseFloat(facts.box3Assets), debt: parseFloat(facts.box3Debt), rate: parseFloat(facts.box3Rate), exempt: euros(facts.box3Exempt), threshold: euros(facts.box3Threshold) };
  const start = Object.fromEntries(s.fields.map((f: Any) => [f.name, f.value])) as unknown as Amounts;
  const r = landlordSums({ ...start, manage: true }, percent, rates) as Record<string, number>;
  const T = s.text;
  const field = (f: Any) => {
    const id = 'calc-' + f.name;
    const p = Math.round(((f.value - f.min) / (f.max - f.min)) * 1000) / 10;
    const info = f.info ? kinfo(id, T.more + ' ' + f.label, f.info) : { button: '', panel: '' };
    return '<div class="kcF"><div class="kcTop"><span class="kcL"><label for="' + id + '">' + esc(f.label) + '</label>' + info.button + '</span><span class="kcNum' + (f.limit ? ' wide' : '') + '">' + (f.unit ? '' : '<i aria-hidden="true">€</i>') +
      '<input id="' + id + '" type="number" inputmode="numeric" min="0" max="' + (f.unit ? f.max : f.limit || 99999) + '" step="1" value="' + f.value + '" data-in="' + f.name + '"' + (f.help ? ' aria-describedby="' + id + '-h"' : '') + ' /></span></div>' + info.panel +
      '<input class="kcR" type="range" min="' + f.min + '" max="' + f.max + '" step="' + f.step + '" value="' + f.value + '" data-slide="' + f.name + '" aria-label="' + esc(f.label) + '" style="--p:' + p + '%" />' +
      (f.help ? '<p class="khelp" id="' + id + '-h">' + esc(f.help) + '</p>' : '') + '</div>';
  };
  const check = (c: Any, on = false) => '<label class="kcCheck"><input type="checkbox" data-in="' + c.name + '"' + (on ? ' checked' : '') + ' /><span>' + esc(c.label) + '<small>' + esc(c.help) + '</small></span></label>';
  const B = s.box3, box = kinfo('calc-box3', T.more + ' box 3', B.info);
  const row = (k: string, minus: boolean) => '<li data-row="' + k + '"><span>' + esc(T[k]) + '</span><b>' + (minus ? '&minus; ' : '') + '<span data-out="' + k + '">' + money(r[k]) + '</span></b></li>';
  return '<div class="kwrap"><div class="khead"><div>' + klbl(s.label) + kh(s.title, 'h2', 'kL') + '</div><p class="kdek">' + esc(s.dek) + '</p></div>' +
    '<div class="kcalc" data-calc data-percent="' + percent + '" data-rates="' + esc(JSON.stringify(rates)) + '" data-keep="' + esc(T.keep) + '" data-add="' + esc(T.add) + '"><div class="kcIn">' + s.fields.map(field).join('') +
    check({ name: 'manage', label: T.manage, help: T.manageHelp }, true) +
    '<div class="kcBox"><div class="kcBoxT">' + check({ name: 'box3', ...B }) + box.button + '</div>' + box.panel + '<div class="kcMore" data-tax hidden>' + B.fields.map(field).join('') + B.checks.map((c: Any) => check(c)).join('') + '</div></div></div>' +
    '<div class="kcOut"><div class="kcBig" aria-live="polite"><p data-word>' + esc(r.left < 0 ? T.add : T.keep) + '</p><strong data-out="perMonth">' + money(r.perMonth) + '</strong><p class="kcSub"><span data-notax>' + esc(T.sub) + '</span><span data-tax hidden>' + esc(T.subTax) + ' <span class="nb">' + esc(T.before) + ' <span data-minus="before" hidden>&minus; </span><span data-out="before">' + money(r.before) + '</span></span></span></p></div>' +
    '<ul class="kcRows">' + row('income', false) + row('fee', true) + row('mortgage', true) + row('vve', true) + row('other', true) +
    '<li><span>' + esc(T.tax) + '</span><b><span data-notax>' + esc(T.taxOff) + '</span><span data-tax hidden>&minus; <span data-out="tax">' + money(r.tax) + '</span></span></b></li>' +
    '<li class="sum"><span>' + esc(T.left) + '</span><b><span data-minus="left"' + (r.left < 0 ? '' : ' hidden') + '>&minus; </span><span data-out="left">' + money(r.left) + '</span></b></li></ul>' +
    '<p class="kcNeed">' + esc(T.need) + ' <b data-out="need">' + money(r.need) + '</b> ' + esc(T.needAfter) + '</p>' +
    '<p class="kfoot" data-with>' + esc(T.setup) + '</p><p class="kfoot" data-without hidden>' + esc(T.without) + '</p><p class="kfoot">' + esc(T.note) + '</p>' + kgo(s.link) + '</div></div></div>';
};

K.table = (s: Any) => {
  const th = s.head && s.head.length ? '<thead><tr>' + s.head.map((x: Any) => '<th>' + esc(x) + '</th>').join('') + '</tr></thead>' : '';
  const rows = (s.rows || []).map((r: Any) => '<tr>' + r.map((x: Any) => '<td>' + esc(x) + '</td>').join('') + '</tr>').join('');
  return '<div class="kwrap"><div class="khead"><div>' + klbl(s.label) + kh(s.title, 'h2', 'kL') + '</div>' + (s.dek ? '<p class="kdek">' + esc(s.dek) + '</p>' : '') + '</div><div class="ktbl"><table>' + th + '<tbody>' + rows + '</tbody></table></div>' + (s.foot ? '<p class="kfoot">' + esc(s.foot) + '</p>' : '') + '</div>';
};

// Travel times to a school: the list and the map light each other up (behaviour.ts).
// The darker the red, the shorter the ride. A neighborhood with its own guide
// links there by itself; the others link to the text that `href` names.
K.schoolmap = (s: Any) => {
  const rows = s.rows as Any[];
  const mins = rows.map((r) => r.min);
  const lo = Math.min(...mins), hi = Math.max(...mins);
  const FROM = [244, 208, 196], TO = [201, 45, 14];
  const shade = (m: number) => { const t = (1 - (m - lo) / (hi - lo)) ** 1.4; return 'rgb(' + FROM.map((v, i) => Math.round(v + (TO[i] - v) * t)).join(' ') + ')'; };
  const to = (r: Any) => (AREA_GUIDES[r.name] ? '/blog/' + AREA_GUIDES[r.name] : r.href);
  const [W, H] = schoolMap.viewBox.split(' ').slice(2).map(Number);
  const at = (x: number, y: number) => 'left:' + (x / W * 100).toFixed(2) + '%;top:' + (y / H * 100).toFixed(2) + '%';
  const byName = new Map(rows.map((r) => [r.name, r]));
  const shapes = schoolMap.areas.map((a) => {
    const r = byName.get(a.name);
    return r
      ? '<a href="' + esc(to(r)) + '" tabindex="-1" data-area="' + esc(a.name) + '"><path d="' + a.d + '" fill="' + shade(r.min) + '" fill-rule="evenodd"/></a>'
      : '<path d="' + a.d + '" fill="#e6dfd3" fill-rule="evenodd"/>';
  }).join('');
  const tips = schoolMap.areas.filter((a) => byName.has(a.name)).map((a) => {
    const r = byName.get(a.name);
    return '<div class="smTip' + (a.cx > W * 0.48 ? ' left' : '') + '" data-tip="' + esc(a.name) + '" style="' + at(a.cx, a.cy) + '"><b>' + esc(a.name) + '</b><span>' + r.min + ' min by bike</span></div>';
  }).join('');
  const list = rows.map((r) => '<li><a class="smRow" href="' + esc(to(r)) + '" data-area="' + esc(r.name) + '"><span class="smN">' + tNE(r.name) + '</span><span class="smT">' + r.min + ' min</span><span class="smD">' + esc(r.note) + '</span></a></li>').join('');
  return '<div class="kwrap"><div class="khead"><div>' + klbl(s.label) + kh(s.title, 'h2', 'kL') + '</div>' + (s.dek ? '<p class="kdek">' + esc(s.dek) + '</p>' : '') + '</div>' +
    '<div class="smap" data-smap><div class="smR"><div class="smBox"><svg viewBox="' + schoolMap.viewBox + '" aria-hidden="true" focusable="false">' + shapes + '</svg>' +
    '<span class="smDot" style="' + at(schoolMap.school[0], schoolMap.school[1]) + '" aria-hidden="true"><i>' + esc(s.school) + '</i></span><div aria-hidden="true">' + tips + '</div></div></div>' +
    '<div class="smL"><ul>' + list + '</ul>' + (s.cta ? kgo(s.cta) : '') + '</div></div>' + (s.foot ? '<p class="kfoot">' + esc(s.foot) + '</p>' : '') + '</div>';
};

K.faq = (s: Any) => '<div class="kwrap kfaq"><div>' + klbl(s.label) + kh(s.title, 'h2', 'kL') + (s.dek ? '<p class="kdek">' + esc(s.dek) + '</p>' : '') + '' + (s.img ? kfig(s.img, s.alt, 'side') : '') + '</div><div class="klist">' +
  (s.items || []).map((it: Any) => '<details><summary><span>' + esc(it.q) + '</span><i aria-hidden="true"></i></summary><p>' + esc(it.a) + '</p></details>').join('') + '</div></div>';

K.form = (s: Any) => {
  const fields = (s.fields || []).map((f: Any) => {
    const id = 'f-' + f.name;
    const req = f.required ? ' required' : '';
    const at = ' id="' + id + '" name="' + esc(f.name) + '"' + req;
    if (f.type === 'checkbox') {
      const label = f.name === 'privacy' ? s.lang === 'nl' ? 'Ik ga akkoord met het <a href="/legal/privacy-policy" target="_blank">privacybeleid</a>' : 'I agree to the <a href="/legal/privacy-policy" target="_blank">privacy policy</a>' : esc(f.label);
      return '<div class="kfld full kchk"><input type="checkbox" value="yes"' + at + '><label for="' + id + '">' + label + (f.required ? ' *' : '') + '</label></div>';
    }
    const full = f.type === 'textarea' || (f.type === 'options' && !f.half) ? ' full' : '';
    const chosen = f.value ?? s.defaultInterest;
    const ph = ' placeholder="' + esc(f.placeholder || '') + '"';
    const type = f.name === 'email' ? 'email' : f.name === 'phone' ? 'tel' : 'text';
    const ac = ({ firstName: 'given-name', lastName: 'family-name', email: 'email', phone: 'tel', company: 'organization' } as Any)[f.name];
    const ctl = f.type === 'options'
      ? '<select' + at + '>' + (f.options.includes(chosen) ? '' : '<option value="">Choose one</option>') + f.options.map((o: string) => '<option' + (o === chosen ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>'
      : f.type === 'textarea' ? '<textarea' + at + ph + ' maxlength="2000"></textarea>'
      : '<input type="' + type + '"' + at + ph + (ac ? ' autocomplete="' + ac + '"' : '') + ' maxlength="200">';
    return '<div class="kfld' + full + '"><label for="' + id + '">' + esc(f.label) + (f.required ? ' *' : '') + '</label>' + ctl + (f.help ? '<p class="khelp">' + esc(f.help) + '</p>' : '') + '</div>';
  }).join('');
  return '<div class="kwrap kform"><div>' + klbl(s.label) + kh(s.title, 'h2', 'kL') + kparas(s.points, 'small') +
    (s.intro ? '<p class="kdek">' + esc(s.intro) + '</p>' : '') +
    (s.contactLines ? '<div class="kcl">' + s.contactLines.map((c: Any) => '<p>' + (c.href ? a(c.href, esc(c.value)) : esc(c.value)) + '</p>').join('') + '</div>' : '') + (s.img ? kfig(s.img, s.alt, 'side') : '') + '</div>' +
    '<form data-lead data-interest="' + esc(s.defaultInterest || '') + '" data-sent="' + esc(s.messages.sent) + '"' + (s.lang ? ' data-sending="' + esc(s.messages.sending) + '" data-failed="' + esc(s.messages.error) + '"' : '') + '>' + fields +
    '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
    '<button type="submit" class="kgo"><span>' + esc(s.submit || 'Send') + '</span>' + NE + '</button><p class="sent" role="status"></p></form></div>';
};

K.wall = (s: Any) => '<div class="kwrap"><div class="kwall">' + C.reviews.map((r: Any) => krv(r, s.showTags)).join('') + '</div></div>';
K.contactLines = (s: Any) => '<div class="kwrap"><div class="khead"><div>' + kh(s.title, 'h2', 'kL') + '</div></div><div class="klist">' + (s.lines || []).map((l: Any) => '<div class="kln">' + kmono(l.label || '') + '<span>' + esc(l.value) + '</span></div>').join('') + '</div></div>';
K.prose = (s: Any) => '<div class="kwrap kstate"><div class="kmain">' + klbl(s.label) + krev(s.title, 'h2') + '</div><div class="kside">' + kparas(s.paras, 'small') + '</div></div>';
K.quote = (s: Any) => '<div class="kwrap">' + krev(s.text, 'p') + (s.who ? '<div class="kwho">' + kmono(s.who) + '</div>' : '') + '</div>';
K.close = (s: Any) => '<div class="kwrap kstate kclose"><div class="kmain">' + klbl(s.label) + krev(s.title, 'h2') + '<p class="kdek">' + esc(s.dek) + '</p></div>' +
  '<div class="kside">' + kgo(s.primary) + (s.secondary ? kgo(s.secondary) : '') + (s.fine ? kmono(s.fine) : '') + '</div></div>';

function kl(l: Any) {
  const meta = [l.area, l.size + ' m²', l.beds + (l.beds === 1 ? ' bedroom' : ' bedrooms')].join(' · ');
  return '<a data-cat="' + esc(l.cat) + '" data-av="' + (isAvail(l) ? 1 : 0) + '" href="/properties/' + esc(l.id) + '" class="kcard kl' + (isAvail(l) ? '' : ' off') + '"><span class="kim">' + pic(img(l.imgs[0]), l.title) + '</span>' +
    '<span class="kcap"><span class="kct"><span class="kname">' + tNE(l.title) + '</span>' + kmono(meta) + '<span class="kpr">' + esc(l.price) + (isAvail(l) ? '' : ' · ' + esc(l.when)) + '</span></span>' +
    '<span class="ktag' + (isAvail(l) ? ' on' : '') + '">' + (isAvail(l) ? '<i></i>' : '') + esc(STATUS[l.status]) + '</span></span></a>';
}
function klS(l: Any, i: number) {
  return '<a data-cat="' + esc(l.cat) + '" data-av="' + (isAvail(l) ? 1 : 0) + '" href="/properties/' + esc(l.id) + '" class="kcard kl kls' + (isAvail(l) ? '' : ' off') + '"><span class="kim">' + pic(img(l.imgs[0]), l.title) + '' +
    '<span class="ktag over' + (isAvail(l) ? '' : ' dimmed') + '"><i></i>' + esc(isAvail(l) ? (i === 0 ? 'New' : 'Available') : STATUS[l.status]) + '</span></span>' +
    '<span class="kcap"><span class="kct"><span class="kname">' + tNE(l.title) + '</span>' + kmono(l.area + ', Amsterdam') + '</span><span class="kmono kpm">' + esc(isAvail(l) ? l.price : l.when) + '</span></span></a>';
}
K.listings = (s: Any, ctx: Ctx) => {
  let list = LISTINGS.items.slice();
  const cat = s.filters ? 'all' : s.cat;
  if (cat && cat !== 'all') list = list.filter((l: Any) => l.cat === cat);
  if (s.exclude) list = list.filter((l: Any) => l.id !== s.exclude);
  
  list.sort((x: Any, y: Any) => Number(isAvail(y)) - Number(isAvail(x)));
  if (s.limit) list = list.slice(0, s.limit);
  let h = '<div class="kwrap">';
  if (s.label || s.title) h += '<div class="khead"><div>' + kmono(s.label || 'Selected homes') + (s.title ? kh(s.title, 'h2', 'kL') : '') + '</div>' + (s.link ? kgo(s.link) : '') + '</div>';
  if (s.filters) {
    const tabs = [['all', 'All properties']].concat(Object.entries(LISTINGS.cats));
    h += '<div class="kfilters" role="group" aria-label="Filter properties">' + tabs.map(([k, n]: Any) => '<button type="button" data-lf="' + k + '" aria-pressed="' + (k === 'all') + '">' + esc(n) + ' <sup>' + LISTINGS.items.filter((l: Any) => k === 'all' || l.cat === k).length + '</sup></button>').join('') +
      '<button type="button" class="lav" data-lf="avail" aria-pressed="false">Only available</button></div>';
  }
  if (ctx && ctx.light && !s.filters && list.length) {
    return '<div class="kwrap">' + (s.title ? '<div class="khead lft"><div>' + kh(s.title, 'h2', 'kL') + '</div><p class="kdek">' + esc(s.dek) + '</p></div>' : '') +
      '<div class="kzig">' + list.map(klS).join('') + (s.link ? '<div class="kzlink">' + kgo(s.link) + '</div>' : '') + '</div></div>';
  }
  h += list.length ? '<div class="kgrid n' + Math.min(list.length, 4) + '">' + list.map(kl).join('') + '</div><p class="kdek knone" hidden>No homes match this filter right now. Tell us what you are looking for and we will search for you.</p>' : '<p class="kdek">No homes match this filter right now. Tell us what you are looking for and we will search for you.</p>';
  return h + '</div>';
};
K.listingDetail = (s: Any) => {
  const l = LISTINGS.items.find((x: Any) => x.id === s.id);
  if (!l) return '';
  const facts = [['Size', l.size + ' m²'], ['Bedrooms', l.beds], ['Bathrooms', l.baths], ['Interior', l.furnished], ['Energy label', l.energy], ['Status', l.when]].filter((f: Any) => f[1] !== '' && f[1] != null);
  const side = isAvail(l)
    ? '<p>Available. Viewings in person or by video.</p>' + kgo({ label: 'Schedule a viewing', href: INTAKE_URL }) + kgo({ label: 'Ask about this home', href: '/contact#contact' })
    : '<p>This home is ' + esc(STATUS[l.status].toLowerCase()) + '. Tell us what you are looking for and we will find one like it.</p>' + kgo({ label: 'Schedule a call', href: INTAKE_URL });
  return '<div class="kwrap kld">' + a('/properties', '&larr; All properties', 'kmono kback') +
    '<div class="gal"><div class="gmain"><img id="galMain" src="' + img(l.imgs[0]) + '" alt="' + esc(l.title) + '"></div><div class="gthumbs">' +
    l.imgs.map((p: Any, i: number) => '<button type="button" data-gal="' + img(p) + '" aria-pressed="' + (i === 0) + '" aria-label="Photo ' + (i + 1) + '"><img src="' + img(p) + '" alt="" loading="lazy"></button>').join('') + '</div></div>' +
    '<div class="kldBody"><div><div class="kpills">' + ktag(LISTINGS.cats[l.cat], false) + '<span class="ktag' + (isAvail(l) ? ' on' : '') + '">' + (isAvail(l) ? '<i></i>' : '') + esc(STATUS[l.status]) + '</span></div>' +
    '<h1 class="kh kL">' + esc(l.title) + '</h1>' + kmono(l.area + ', Amsterdam') +
    '<dl class="kfacts">' + facts.map(([k, x]: Any) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(x) + '</dd></div>').join('') + '</dl>' + kparas(l.desc) +
    kmono('Highlights') + '<ul class="klines">' + l.feats.map((f: Any) => '<li>' + esc(f) + '</li>').join('') + '</ul><p class="kfoot">Example listing, for testing only. Photos and details are placeholders.</p></div>' +
    '<aside class="kldSide"><span class="kprice">' + esc(l.price) + '</span>' + side + kfig('/team/cofounder-smile.webp', 'One of our founders, happy to help', 'side') + '</aside></div></div>';
};
// The free guides: whoever wants one tells us enough to help with the home as well.
K.guideform = (s: Any) => {
  const text = (label: string, name: string, placeholder: string) => ({ label, name, type: 'text', placeholder, required: true });
  return K.form({
    ...s,
    fields: [
      { label: 'Which guide would you like?', name: 'guide', type: 'options', options: Object.keys(GUIDES), value: s.guide, required: true },
      text('First name', 'firstName', 'Your first name'),
      text('Last name', 'lastName', 'Your last name'),
      text('Email', 'email', 'you@email.com'),
      text('Phone or WhatsApp', 'phone', '+1 ...'),
      { label: 'I would like to', name: 'intent', type: 'options', half: true, options: ['Rent', 'Buy', 'I am not sure yet'], required: true },
      text('My budget', 'budget', 'Per month, or in total'),
      text('We want to move', 'moving', 'For example, in August'),
      text('Who is moving?', 'household', 'For example, two adults and a child of 5'),
      { label: 'What are you looking for?', name: 'notes', type: 'textarea', placeholder: 'Neighborhoods, bedrooms, school, pets, and what matters to you', required: true },
      { label: 'Subscribe to our Amsterdam newsletter', name: 'newsletter', type: 'checkbox' },
      { label: 'I agree to the privacy policy', name: 'privacy', type: 'checkbox', required: true },
    ],
    submit: 'Email me the guide',
    messages: { sent: 'Thank you. Your guide is on its way to your inbox. Nothing there after a few minutes? Please check your spam folder.' },
  }, {} as Ctx);
};
K.custom = (s: Any) => '<div class="kwrap">' + kparas(Object.values(s.fields || {}).filter((x: Any) => typeof x === 'string')) + '</div>';

export type PageKey = 'home' | 'renting' | 'buying' | 'letting' | 'management' | 'verhuren' | 'b2b' | 'about' | 'reviews' | 'contact' | 'properties' | 'bsa';
export const getPage = (key: PageKey): Any => C.pages[key];
export const getListing = (id: string): Any => LISTINGS.items.find((l: Any) => l.id === id);
export const listingIds = (): string[] => LISTINGS.items.map((l: Any) => l.id);
export const listingSections = (id: string): Any[] => {
  const l = getListing(id);
  return [
    { type: 'listingDetail', id },
    { type: 'listings', title: 'More homes like this', dek: '', cat: l.cat, exclude: id, limit: 3, link: { label: 'View all properties', href: '/properties-' + l.cat } },
  ];
};

export function heroHTML(h: Any) {
  if (!h) return '';
  const m = h.media;
  const media = m.type === 'video'
    ? '<video autoplay muted loop playsinline poster="' + esc(m.poster) + '" aria-hidden="true">' +
      // Phones held upright only see the middle of the picture, so they get an upright cut of a fifth of the size.
      (m.phone ? '<source media="(max-width: 767px) and (orientation: portrait)" src="' + esc(m.phone) + '" type="video/mp4">' : '') +
      '<source src="' + esc(m.src) + '" type="video/mp4"></video>'
    : pic(m.src, m.alt, { first: true, sizes: '100vw' });
  return '<header class="hero"' + (h.lang ? ' lang="' + esc(h.lang) + '"' : '') + '>' + media + (m.type === 'video' ? kpause('video', 'the video') : '') + '<div class="heroIn"><h1>' + lines(h.h1Lines, h.h1) + '</h1><div class="heroBtns">' +
    (h.sub ? '<p class="heroSub" style="margin-top:0">' + lines(h.subLines, h.sub) + '</p>' : (h.buttons || []).map((b: Any) => kgo(b, 'heroBtn')).join('')) +
    '</div></div><div class="heroStats">' + (h.stats || []).map(([n, l, href]: Any) => {
      const stat = '<div class="hsN">' + esc(n) + '</div><div class="hsL">' + esc(l) + '</div>';
      return href ? '<div class="hsG">' + a(href, stat) + '</div>' : '<div>' + stat + '</div>'; // our Google score: also on phones
    }).join('') + '</div></header>';
}

// Inner HTML of one section, for pages that build their own <section> (the guide).
export const sectionInner = (s: Any, page = 'blog') => (K[s.type] || K.custom)(s, { page, light: true });

export function sectionsHTML(sections: Any[], page: string, portfolio: boolean) {
  const ctx: Ctx = { page, light: true };
  return sections
    .filter((s) => portfolio || (s.type !== 'listings' && s.type !== 'listingDetail'))
    .map((s) => '<section class="sec ' + s.type + ' v-kobu v-kobul"' + (s.id && s.type !== 'listingDetail' ? ' id="' + esc(s.id) + '"' : '') + '>' + (K[s.type] || K.custom)(s, ctx) + '</section>')
    .join('');
}
