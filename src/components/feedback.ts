// Feedback mode: click anywhere, type what should change, send everything at once.
// Everything lives in a shadow root, so the site's styles and ours never mix.

type Note = {
  id: string; path: string; sel: string; fx: number; fy: number;
  where: string; what: string; text: string; screen: string;
};
type State = { on: boolean; pos: [number, number] | null; notes: Note[]; last?: { code: string; notes: Note[] } };

const STORE = 'alh-feedback-notes';

const CSS_TEXT = `
:host { all: initial; position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; }
* { box-sizing: border-box; margin: 0; }
button, textarea, .bar, .box, .list, .msg { font: 400 14px/1.35 "Helvetica Neue", Helvetica, Arial, sans-serif; color: #fff; }
button { appearance: none; border: 0; background: none; cursor: pointer; padding: 0 12px; min-height: 44px; border-radius: 3px; white-space: nowrap; }
button:focus-visible, textarea:focus-visible { outline: 2px solid #fff; outline-offset: -4px; }
.wrap { position: fixed; left: 0; top: 0; pointer-events: auto; width: max-content; max-width: calc(100vw - 16px); }
.bar { display: flex; align-items: center; background: #141414; border-radius: 6px; box-shadow: 0 10px 34px rgba(0,0,0,.28); padding: 4px; touch-action: none; cursor: grab; user-select: none; -webkit-user-select: none; }
.grip { width: 22px; height: 44px; display: grid; place-items: center; opacity: .55; font-size: 15px; }
.tog { display: inline-flex; align-items: center; gap: 9px; }
.tog i { width: 30px; height: 18px; border-radius: 9px; background: #5b5b5b; position: relative; transition: background .2s; }
.tog i::after { content: ''; position: absolute; left: 2px; top: 2px; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: transform .2s; }
.tog[aria-pressed="true"] i { background: #c92d0e; } .tog[aria-pressed="true"] i::after { transform: translateX(12px); }
.send { background: #c92d0e; min-height: 36px; margin: 0 2px; } .send[disabled] { opacity: .6; cursor: default; }
.x { width: 40px; padding: 0; font-size: 18px; opacity: .7; }
.list, .msg { margin-top: 6px; background: #141414; border-radius: 6px; box-shadow: 0 10px 34px rgba(0,0,0,.28); width: min(340px, calc(100vw - 16px)); }
.list { max-height: min(44vh, 340px); overflow: auto; padding: 4px; }
.list button { display: block; width: 100%; text-align: left; white-space: normal; padding: 9px 12px; }
.list button + button { border-top: 1px solid #333; border-radius: 0; }
.list small { display: block; font-size: 12px; opacity: .62; }
.msg { padding: 14px 16px; } .msg b { display: block; font-weight: 500; font-size: 16px; margin: 3px 0; user-select: all; -webkit-user-select: all; }
.msg button { text-decoration: underline; text-underline-offset: 3px; padding: 0 14px 0 0; }
.up .wrapIn { display: flex; flex-direction: column-reverse; } .up .list, .up .msg { margin: 0 0 6px; }
.pin { position: fixed; left: 0; top: 0; width: 30px; height: 30px; min-height: 0; padding: 0; margin: -15px 0 0 -15px; border-radius: 50%; background: #c92d0e; border: 2px solid #fff; box-shadow: 0 3px 12px rgba(0,0,0,.35); font-size: 13px; pointer-events: auto; }
.box { position: fixed; left: 0; top: 0; width: min(300px, calc(100vw - 24px)); background: #141414; border-radius: 6px; box-shadow: 0 14px 44px rgba(0,0,0,.36); padding: 8px; pointer-events: auto; }
textarea { display: block; width: 100%; height: 104px; resize: none; border: 0; border-radius: 3px; background: #fff; color: #141414; font-size: 16px; padding: 10px 12px; }
textarea::placeholder { color: #6b6b6b; }
.row { display: flex; justify-content: space-between; margin-top: 4px; }
.row button:last-child { font-weight: 500; }
[hidden] { display: none !important; }`;

const tidy = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);

/** A path back to the element, short where an id allows it. */
function pathTo(el: Element): string {
  const parts: string[] = [];
  for (let e: Element | null = el; e && e !== document.body; e = e.parentElement) {
    if (e.id && document.querySelectorAll(`#${CSS.escape(e.id)}`).length === 1) return [`#${CSS.escape(e.id)}`, ...parts].join('>');
    parts.unshift(`${CSS.escape(e.localName)}:nth-child(${[...(e.parentElement?.children ?? [])].indexOf(e) + 1})`);
  }
  return ['body', ...parts].join('>');
}

function place(el: Element): string {
  if (el.closest('#ctapop')) return 'kaartje rechtsonder';
  if (el.closest('nav, #mnav')) return 'menu';
  if (el.closest('footer')) return 'footer';
  const part = el.closest('section, header, article, form, main');
  return tidy(part?.querySelector('h1, h2, h3')?.textContent ?? '', 90) || 'pagina';
}

function describe(el: Element): string {
  const h = el as HTMLElement;
  const words = tidy(h.innerText || h.getAttribute('alt') || h.getAttribute('aria-label') || h.getAttribute('placeholder') || '', 110);
  const src = el instanceof HTMLImageElement ? ` ${decodeURIComponent(el.currentSrc || el.src).split(/[?&]w=/)[0].split('/').pop()}` : '';
  return el.localName + src + (words ? ` "${words}"` : '');
}

let running = false;

export function startFeedback(flag: string) {
  if (running) return;
  running = true;
  let st: State = { on: false, pos: null, notes: [] };
  try { st = { ...st, ...JSON.parse(localStorage.getItem(STORE) ?? '{}') }; } catch { /* start empty */ }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(st)); } catch { /* full or off */ } };
  const kept = () => st.notes.filter((n) => n.text.trim());

  const host = document.createElement('div');
  host.id = 'alhFeedback';
  const root = host.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${CSS_TEXT}</style><div class="pins"></div>
    <div class="box" hidden role="dialog" aria-label="Feedback op dit punt"><textarea placeholder="Wat wil je hier anders?" aria-label="Wat wil je hier anders?"></textarea><div class="row"><button type="button" data-del>Verwijderen</button><button type="button" data-ok>Klaar</button></div></div>
    <div class="wrap"><div class="wrapIn"><div class="bar"><span class="grip" aria-hidden="true">⠿</span><button type="button" class="tog" aria-pressed="false">Feedback <i></i></button><button type="button" class="count" aria-expanded="false"></button><button type="button" class="send">Verstuur</button><button type="button" class="x" aria-label="Feedback sluiten">×</button></div><div class="list" hidden></div><div class="msg" hidden role="status"></div></div></div>`;
  document.body.append(host);
  const look = document.createElement('style');
  look.textContent = 'html.fbOn, html.fbOn * { cursor: crosshair !important; } html.fbOn iframe { pointer-events: none !important; }';
  document.head.append(look);
  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const wrap = $('.wrap'), bar = $('.bar'), tog = $('.tog'), count = $('.count'), send = $<HTMLButtonElement>('.send');
  const list = $('.list'), msg = $('.msg'), box = $('.box'), area = $<HTMLTextAreaElement>('textarea'), pins = $('.pins');
  // Nothing that happens in here may reach the page: a click would close its menu.
  for (const t of ['click', 'pointerdown', 'mousedown', 'keydown']) host.addEventListener(t, (e) => e.stopPropagation());

  let open: Note | null = null;
  let frame = 0;
  const cache = new Map<string, Element | null>();
  const find = (n: Note) => {
    let el = cache.get(n.id);
    if (!el?.isConnected) { try { el = document.querySelector(n.sel); } catch { el = null; } cache.set(n.id, el ?? null); }
    return el;
  };
  const spot = (n: Note) => {
    const r = n.path === location.pathname ? find(n)?.getBoundingClientRect() : null;
    return r && (r.width || r.height) ? { x: r.left + r.width * n.fx, y: r.top + r.height * n.fy } : null;
  };

  // The pins follow the page, also when something slides, folds open or stays in view.
  function follow() {
    frame = st.on ? requestAnimationFrame(follow) : 0;
    st.notes.forEach((n, i) => {
      let pin = pins.querySelector<HTMLElement>(`[data-id="${n.id}"]`);
      if (!pin) {
        pin = document.createElement('button');
        pin.className = 'pin'; pin.dataset.id = n.id; pin.setAttribute('type', 'button');
        pin.onclick = () => edit(open === n ? null : n);
        pins.append(pin);
      }
      const at = st.on ? spot(n) : null;
      pin.hidden = !at;
      if (pin.textContent !== String(i + 1)) { pin.textContent = String(i + 1); pin.setAttribute('aria-label', `Punt ${i + 1}`); }
      if (at) pin.style.transform = `translate(${at.x}px, ${at.y}px)`;
    });
    pins.querySelectorAll<HTMLElement>('.pin').forEach((p) => { if (!st.notes.some((n) => n.id === p.dataset.id)) p.remove(); });
    const at = open && st.on ? spot(open) : null;
    box.hidden = !at;
    if (at) {
      const v = window.visualViewport;
      const [L, T, W, H] = v ? [v.offsetLeft, v.offsetTop, v.width, v.height] : [0, 0, innerWidth, innerHeight];
      const x = Math.max(L + 12, Math.min(at.x + 22, L + W - box.offsetWidth - 12));
      const under = at.y + 22 + box.offsetHeight < T + H - 12;
      const y = Math.max(T + 12, Math.min(under ? at.y + 22 : at.y - 22 - box.offsetHeight, T + H - box.offsetHeight - 12));
      box.style.transform = `translate(${x}px, ${y}px)`;
    }
  }

  function edit(n: Note | null) {
    if (open && open !== n && !open.text.trim()) { const gone = open; st.notes = st.notes.filter((x) => x !== gone); }
    open = n;
    save(); draw(); follow1();
    if (n) { area.value = n.text; box.hidden = false; follow1(); area.focus({ preventScroll: true }); }
  }
  const follow1 = () => { cancelAnimationFrame(frame); follow(); };

  function draw() {
    const n = kept().length;
    document.documentElement.classList.toggle('fbOn', st.on);
    tog.setAttribute('aria-pressed', String(st.on));
    count.hidden = send.hidden = !n;
    count.textContent = `${n} ${n === 1 ? 'punt' : 'punten'}`;
    if (!n) { list.hidden = true; count.setAttribute('aria-expanded', 'false'); }
    list.replaceChildren(...st.notes.filter((x) => x.text.trim()).map((x) => {
      const b = document.createElement('button');
      const s = document.createElement('small');
      b.type = 'button';
      s.textContent = `${st.notes.indexOf(x) + 1}. ${x.path === '/' ? 'Home' : x.path}, ${x.where}`;
      b.append(s, tidy(x.text, 140));
      b.onclick = () => {
        st.on = true; save();
        if (x.path !== location.pathname) { sessionStorage.setItem('alh-feedback-open', x.id); location.href = x.path; return; }
        toNote(x);
      };
      return b;
    }));
    put();
  }
  function toNote(x: Note) {
    list.hidden = true; count.setAttribute('aria-expanded', 'false');
    find(x)?.scrollIntoView({ block: 'center', behavior: 'instant' });
    edit(x);
  }

  // The block stays inside the window, and opens upwards in the lower half.
  function put() {
    const small = innerWidth < 700;
    const h = bar.offsetHeight, w = bar.offsetWidth;
    const [x, y] = st.pos ?? (small ? [8, 76] : [20, innerHeight - h - 20]);
    const X = Math.max(8, Math.min(x, innerWidth - w - 8)), Y = Math.max(8, Math.min(y, innerHeight - h - 8));
    const up = Y > innerHeight / 2;
    wrap.classList.toggle('up', up);
    const wide = Math.max(w, wrap.offsetWidth);
    wrap.style.left = `${Math.max(8, Math.min(X, innerWidth - wide - 8))}px`;
    wrap.style.top = up ? 'auto' : `${Y}px`;
    wrap.style.bottom = up ? `${innerHeight - Y - h}px` : 'auto';
  }
  let drag: [number, number] | null = null;
  bar.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button')) return;
    const r = bar.getBoundingClientRect();
    drag = [e.clientX - r.left, e.clientY - r.top];
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener('pointermove', (e) => { if (drag) { st.pos = [e.clientX - drag[0], e.clientY - drag[1]]; put(); } });
  bar.addEventListener('pointerup', () => { if (drag) { drag = null; save(); } });
  window.addEventListener('resize', put);

  tog.onclick = () => { st.on = !st.on; msg.hidden = true; if (!st.on) edit(null); save(); draw(); follow1(); if (st.on && !kept().length) say(['Klik op de plek die je anders wilt. Links openen? Zet feedback even uit.']); };
  count.onclick = () => { list.hidden = !list.hidden; count.setAttribute('aria-expanded', String(!list.hidden)); msg.hidden = true; put(); };
  area.addEventListener('input', () => { if (open) { open.text = area.value; save(); draw(); } });
  area.addEventListener('keydown', (e) => { if (e.key === 'Escape' || (e.key === 'Enter' && (e.metaKey || e.ctrlKey))) edit(null); });
  $('[data-ok]').onclick = () => edit(null);
  $('[data-del]').onclick = () => { if (open) open.text = ''; edit(null); };
  $('.x').onclick = () => {
    st.on = false; edit(null); localStorage.removeItem(flag);
    say(['Gesloten. Je punten blijven bewaard. Terug? Zet ?feedback achter het adres van de pagina.']);
    bar.hidden = true;
    setTimeout(() => { host.remove(); }, 6000);
  };

  function say(lines: string[], copy?: string) {
    list.hidden = true;
    const parts: HTMLElement[] = lines.map((t, i) => { const e = document.createElement(i === 1 ? 'b' : 'p'); e.textContent = t; return e; });
    if (copy) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = 'Kopieer';
      b.onclick = () => navigator.clipboard.writeText(copy).then(() => { b.textContent = 'Gekopieerd'; });
      parts.push(b);
    }
    msg.replaceChildren(...parts);
    msg.hidden = false;
    put();
  }

  const report = (code: string, notes: Note[]) => [`Website feedback ${code}`, `Van ${location.host}`, ...notes.map((n, i) =>
    `${i + 1}. ${n.path} (${n.where})\n${n.text.trim()}\n- Geklikt op: ${n.what}\n- Plek: ${n.sel} op ${Math.round(n.fx * 100)}% x ${Math.round(n.fy * 100)}%\n- Scherm: ${n.screen}`)].join('\n\n');

  send.onclick = async () => {
    edit(null);
    const notes = kept();
    if (!notes.length || send.disabled) return;
    const batch = crypto.randomUUID();
    const code = String(1000 + (parseInt(batch.slice(0, 8), 16) % 9000));
    const text = report(code, notes);
    send.disabled = true; send.textContent = 'Bezig';
    let ok = false;
    try {
      const res = await fetch('/api/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: batch, code, count: notes.length, text }) });
      ok = res.ok && (await res.json()).ok === true;
    } catch { /* told below */ }
    send.disabled = false; send.textContent = 'Verstuur';
    if (!ok) { say(['Versturen lukte niet. Je punten staan er nog.', 'Kopieer ze en plak ze in de chat met Claude.'], text); return; }
    const sent = new Set(notes.map((n) => n.id));
    st.last = { code, notes }; st.notes = st.notes.filter((n) => !sent.has(n.id)); st.on = false;
    save(); draw(); follow1();
    say(['Verstuurd. Zeg nu tegen Claude:', `feedback ${code} staat klaar`], `feedback ${code} staat klaar`);
  };

  // With feedback on, the page itself does not react: a click only sets a point.
  const mine = (e: Event) => e.composedPath().includes(host);
  for (const t of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'dblclick', 'auxclick']) {
    window.addEventListener(t, (e) => { if (st.on && !mine(e)) { e.stopPropagation(); if (t === 'mousedown') e.preventDefault(); } }, true);
  }
  window.addEventListener('click', (e) => {
    if (!st.on || mine(e)) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (!(e.target instanceof Element)) return;
    const el = e.target, r = el.getBoundingClientRect();
    const n: Note = {
      id: crypto.randomUUID(), path: location.pathname, sel: pathTo(el),
      fx: r.width ? (e.clientX - r.left) / r.width : 0, fy: r.height ? (e.clientY - r.top) / r.height : 0,
      where: place(el), what: describe(el), text: '',
      screen: `${innerWidth} x ${innerHeight}, ${matchMedia('(pointer: coarse)').matches ? 'telefoon of tablet' : 'computer'}`,
    };
    if (open && !open.text.trim()) { const gone = open; st.notes = st.notes.filter((x) => x !== gone); open = null; }
    msg.hidden = true;
    st.notes.push(n);
    edit(n);
  }, true);

  draw(); follow1();
  const wanted = st.notes.find((n) => n.id === sessionStorage.getItem('alh-feedback-open'));
  sessionStorage.removeItem('alh-feedback-open');
  if (wanted && wanted.path === location.pathname) setTimeout(() => toNote(wanted), 400);
}
