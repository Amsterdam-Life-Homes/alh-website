// @ts-nocheck: DOM behaviour carried over one to one from the approved Site Studio.
// Runs once per page load on server-rendered HTML; it never changes the text itself.
import { landlordSums, money } from './calc';

export function startSite({ staticNav = false } = {}) {
  const root = document.querySelector('.alh');
  if (!root) return () => {};
  const off = new AbortController();
  const on = (t, e, f, o = {}) => t.addEventListener(e, f, { ...o, signal: off.signal });

  function kReveal() {
    const vh = window.innerHeight;
    document.querySelectorAll('.kgo').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      if (r.top < vh * 0.5) el.classList.add('uDraw');
    });
    document.querySelectorAll('.v-kobu .kcard:not(.kin), .v-kobu .kgtile:not(.kin), .v-kobu .kls:not(.kin), .v-kobu .kl:not(.kin), .v-kobu .kfig:not(.kin)').forEach((el) => {
      const r = el.getBoundingClientRect(); if (r.top < vh * 0.88 && r.bottom > 0) el.classList.add('kin');
    });
    document.querySelectorAll('.krev').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const ws = el.querySelectorAll('.w');
      const p = Math.max(0, Math.min(1, (vh * 0.92 - r.top) / (r.height + vh * 0.38)));
      const n = Math.max(1, Math.round(p * ws.length));
      ws.forEach((w, i) => w.classList.toggle('on', i < n));
    });
  }
  function kFit() {
    const m = document.querySelector('.kfMark'); if (!m) return;
    const sp = m.firstElementChild; sp.style.fontSize = '100px';
    const inner = sp.querySelector('.lg') || sp;
    const w = inner.getBoundingClientRect().width; if (w) sp.style.fontSize = (100 * m.clientWidth / w * 0.998) + 'px';
  }
  // The text itself is never changed: the letter is hidden with a CSS highlight and a "_" is drawn on top.
  const HL = window.CSS && CSS.highlights && window.Highlight ? new Highlight() : null;
  if (HL) {
    CSS.highlights.set('alhU', HL);
    const st = document.createElement('style');
    st.textContent = '::highlight(alhU){color:transparent}'; // here, because the CSS build does not know this selector yet
    root.appendChild(st);
    off.signal.addEventListener('abort', () => st.remove());
  }
  let uCur = null, uRaf = 0, uX = 0, uY = 0;
  const caretAt = (x, y) => {
    if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(x, y); return c ? { node: c.offsetNode, off: c.offset } : null; }
    if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); return r ? { node: r.startContainer, off: r.startOffset } : null; }
    return null;
  };
  function uRelease(u) {
    if (!u) return;
    if (HL) HL.delete(u.range);
    u.el.remove();
    if (u.ov) u.ov.remove();
  }
  function uClearAll() { document.querySelectorAll('.uMark, .uWord').forEach((m) => m.remove()); if (HL) HL.clear(); uCur = null; }
  function uFind(x, y) {
    const c = caretAt(x, y);
    if (!c || !c.node || c.node.nodeType !== 3) return null;
    const pe = c.node.parentElement;
    if (!pe || !pe.closest('.alh') || pe.closest('input, textarea, select, .kar, .uMark, .uWord')) return null;
    for (const off of [c.off, c.off - 1]) {
      if (off < 0 || off >= c.node.data.length || /\s/.test(c.node.data[off])) continue;
      const r = document.createRange(); r.setStart(c.node, off); r.setEnd(c.node, off + 1);
      const b = r.getBoundingClientRect();
      if (x >= b.left - 0.5 && x <= b.right + 0.5 && y >= b.top && y <= b.bottom) return { range: r, rect: b, node: c.node, off, pe };
    }
    return null;
  }
  const uZoom = (el) => { if (typeof el.currentCSSZoom === 'number') return el.currentCSSZoom; let z = 1; for (let e = el; e && e.nodeType === 1; e = e.parentElement) z *= parseFloat(getComputedStyle(e).zoom) || 1; return z; };
  const uCv = document.createElement('canvas').getContext('2d'); const uCache = {};
  function uMetrics(cs) {
    const k = cs.fontFamily + '|' + cs.fontSize;
    if (uCache[k]) return uCache[k];
    uCv.font = '700 ' + cs.fontSize + ' ' + cs.fontFamily;
    const m = uCv.measureText('_');
    const fs = parseFloat(cs.fontSize) || 16;
    const t = Math.max(1, (m.actualBoundingBoxDescent + m.actualBoundingBoxAscent) || fs * 0.07);
    return (uCache[k] = { asc: m.fontBoundingBoxAscent || fs * 0.9, top: -m.actualBoundingBoxAscent || fs * 0.1, t: t, w: Math.max(fs * 0.45, (m.actualBoundingBoxRight + m.actualBoundingBoxLeft) || m.width) });
  }
  // Exact baseline of the hovered letter's line: drop a zero-size inline-block right after the letter,
  // read where the browser puts it, and take it out again in the same frame (nothing is painted in between).
  const uBaseCache = new Map();
  function uBaseline(hit) {
    const key = hit.rect.top.toFixed(1) + '|' + hit.rect.height.toFixed(1);
    const c = uBaseCache.get(hit.node);
    if (c && c.key === key) return c.base;
    const node = hit.node, cut = hit.off + 1;
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;margin:0;padding:0;border:0;vertical-align:baseline;';
    let tail = null;
    if (cut < node.data.length) tail = node.splitText(cut);
    node.parentNode.insertBefore(probe, tail || node.nextSibling);
    const base = probe.getBoundingClientRect().bottom;
    probe.remove();
    if (tail) { node.appendData(tail.data); tail.remove(); }
    uBaseCache.set(hit.node, { key, base });
    return base;
  }
  function uTick() {
    uRaf = 0;
    const hit = uFind(uX, uY);
    if (hit && uCur && uCur.node === hit.node && uCur.off === hit.off) return;
    uRelease(uCur); uCur = null;
    if (!hit) return;
    const cs = getComputedStyle(hit.pe);
    const m = document.createElement('span');
    // same shape as the logo underscore (.lgU): .5em wide, .1em thick, from .02em to .12em below the baseline
    const em = (parseFloat(cs.fontSize) || 16) * uZoom(hit.pe);
    const base = uBaseline(hit);
    m.className = 'uMark bar';
    m.style.cssText = 'left:' + (hit.rect.left + em * 0.06) + 'px;top:' + (base + em * 0.02) + 'px;width:' + (em * 0.5) + 'px;height:' + (em * 0.1) + 'px;';
    // Hide the whole word and redraw it on top with only the hovered letter left out.
    // Hiding just one letter clips neighbours that reach into its space (the arm of an f, a j, italics).
    let hideRange = hit.range, ov = null;
    const t = hit.node.data;
    let ws = hit.off, we = hit.off + 1;
    while (ws > 0 && !/\s/.test(t[ws - 1])) ws--;
    while (we < t.length && !/\s/.test(t[we])) we++;
    const wr = document.createRange(); wr.setStart(hit.node, ws); wr.setEnd(hit.node, we);
    const wrs = wr.getClientRects();
    if (wrs.length === 1) {
      const b = wrs[0], z = uZoom(hit.pe);
      ov = document.createElement('span');
      ov.className = 'uWord'; ov.setAttribute('aria-hidden', 'true');
      const ls = parseFloat(cs.letterSpacing);
      ov.style.cssText = 'left:' + b.left + 'px;top:' + b.top + 'px;height:' + b.height + 'px;line-height:' + b.height + 'px;' +
        'font-family:' + cs.fontFamily.replace(/"/g, "'") + ';font-size:' + ((parseFloat(cs.fontSize) || 16) * z) + 'px;font-weight:' + cs.fontWeight +
        ';font-style:' + cs.fontStyle + ';font-stretch:' + cs.fontStretch + ';letter-spacing:' + (isNaN(ls) ? 'normal' : (ls * z) + 'px') +
        ';text-transform:' + cs.textTransform + ';font-feature-settings:' + cs.fontFeatureSettings + ';font-variation-settings:' + cs.fontVariationSettings +
        ';font-kerning:' + cs.fontKerning + ';color:' + cs.color + ';-webkit-text-fill-color:' + cs.webkitTextFillColor + ';';
      const gap = document.createElement('span'); gap.style.color = 'transparent'; gap.style.webkitTextFillColor = 'transparent';
      gap.textContent = t.slice(hit.off, hit.off + 1);
      ov.append(t.slice(ws, hit.off), gap, t.slice(hit.off + 1, we));
      hideRange = wr;
      root.appendChild(ov);
    }
    root.appendChild(m);
    if (HL) HL.add(hideRange);
    uCur = { el: m, ov: ov, range: hideRange, node: hit.node, off: hit.off };
  }

  if (window.matchMedia('(hover: hover)').matches) {
    on(document, 'mousemove', (e) => { uX = e.clientX; uY = e.clientY; if (!uRaf) uRaf = requestAnimationFrame(uTick); }, { passive: true });
    on(document, 'mouseleave', () => uClearAll());
  }

  /* menu and corner card */
  const nav = document.getElementById('nav');
  const heroless = !document.querySelector('.hero');
  // Pause buttons. The video can also stop by itself (battery saver), so its button follows the video.
  function setStill(b, still) {
    b.classList.toggle('still', still);
    b.setAttribute('aria-label', (still ? 'Play ' : 'Pause ') + b.dataset.name);
    if (b.dataset.pause === 'logos') b.closest('.klogos').classList.toggle('still', still);
  }
  const vid = document.querySelector('.hero video'), vb = document.querySelector('[data-pause="video"]');
  if (vid && vb) { on(vid, 'play', () => setStill(vb, false)); on(vid, 'pause', () => setStill(vb, true)); if (vid.paused) setStill(vb, true); }
  // Asked for less movement: the hero video stands still, and so do the logos.
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll('video').forEach((v) => { v.removeAttribute('autoplay'); v.pause(); });
    document.querySelectorAll('.klogos .kpause').forEach((b) => { b.hidden = true; });
  }
  let lastY = 0;
  function onScroll() {
    if (uCur || document.querySelector('.uMark')) uClearAll();
    kReveal();
    const y = window.scrollY;
    if (nav && !staticNav) {
      const t = document.querySelector('.heroIn h1');
      nav.classList.toggle('solid', !(t && nav.getBoundingClientRect().bottom <= t.getBoundingClientRect().top));
      if (y <= 80 || y < lastY - 2) nav.classList.remove('hide');
      else if (y > lastY + 2 && y > 120) nav.classList.add('hide');
    }
    lastY = y;
    const pop = document.getElementById('ctapop');
    const foot = document.querySelector('footer');
    if (pop) {
      const nearFoot = foot && foot.getBoundingClientRect().top < window.innerHeight - 60;
      // never on top of a form or the closing call to action: it would cover the button it points to
      const atForm = [...document.querySelectorAll('form[data-lead], .kclose, .kcalc, .smap')].some((x) => { const r = x.getBoundingClientRect(); return r.top < window.innerHeight && r.bottom > 0; });
      const show = y > (heroless ? 300 : window.innerHeight * 0.8) && !nearFoot && !atForm;
      pop.classList.toggle('show', show);
      pop.setAttribute('aria-hidden', String(!show));
      pop.inert = !show;
    }
  }
  on(window, 'scroll', onScroll, { passive: true });
  on(window, 'resize', () => { kFit(); onScroll(); });
  if (document.fonts) document.fonts.ready.then(kFit);

  const drawer = document.getElementById('mnav');
  const setDrawer = (open) => {
    if (!drawer) return;
    drawer.hidden = !open;
    document.getElementById('burger')?.setAttribute('aria-expanded', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
  };
  const setDd = (open) => {
    const dd = document.getElementById('kdd'); if (!dd) return;
    dd.classList.toggle('open', open); dd.querySelector('.kddBtn').setAttribute('aria-expanded', String(open));
  };
  on(document, 'keydown', (e) => { if (e.key === 'Escape') { setDrawer(false); setDd(false); } });

  /* portfolio (test view only for now): filters and gallery */
  const filter = { cat: new URLSearchParams(location.search).get('type') || 'all', avail: false };
  function applyFilter() {
    const box = document.querySelector('.kfilters'); if (!box) return;
    let n = 0;
    document.querySelectorAll('.kgrid [data-cat]').forEach((c) => {
      const show = (filter.cat === 'all' || c.dataset.cat === filter.cat) && (!filter.avail || c.dataset.av === '1');
      c.hidden = !show; if (show) n++;
    });
    box.querySelectorAll('[data-lf]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lf === 'avail' ? filter.avail : b.dataset.lf === filter.cat)));
    const none = document.querySelector('.knone'); if (none) none.hidden = n > 0;
  }

  on(document, 'click', (e) => {
    const t = e.target;
    const btn = t.closest('.kddBtn');
    if (btn) { setDd(!document.getElementById('kdd').classList.contains('open')); return; }
    if (!t.closest('#kdd') || t.closest('.kddPanel a')) setDd(false);
    if (t.closest('#burger')) return setDrawer(true);
    if (t.closest('#mnavClose') || t.closest('#mnav a')) return setDrawer(false);
    const pb = t.closest('[data-pause]');
    if (pb) {
      const v = pb.dataset.pause === 'video' && document.querySelector('.hero video');
      if (v) { if (v.paused) v.play(); else v.pause(); } else setStill(pb, !pb.classList.contains('still'));
      return;
    }
    const lf = t.closest('[data-lf]');
    if (lf) { if (lf.dataset.lf === 'avail') filter.avail = !filter.avail; else filter.cat = lf.dataset.lf; applyFilter(); kReveal(); return; }
    const g = t.closest('[data-gal]');
    if (g) {
      document.getElementById('galMain').src = g.dataset.gal;
      document.querySelectorAll('[data-gal]').forEach((b) => b.setAttribute('aria-pressed', String(b === g)));
    }
  });

  /* calculator for landlords: slider and number field move together, nothing is sent */
  document.querySelectorAll('[data-calc]').forEach((box) => {
    const rates = JSON.parse(box.dataset.rates);
    const num = (k) => box.querySelector('input[type="number"][data-in="' + k + '"]');
    const slide = (k) => box.querySelector('[data-slide="' + k + '"]');
    const read = (k) => { const n = num(k); return Math.min(Number(n.max), Math.max(k === 'months' ? 1 : 0, Math.round(Number(n.value) || 0))); };
    const paint = (k) => {
      const s = slide(k), v = read(k);
      s.value = String(v);
      s.style.setProperty('--p', ((Number(s.value) - Number(s.min)) / (Number(s.max) - Number(s.min))) * 100 + '%');
      s.setAttribute('aria-valuetext', k === 'months' ? String(v) : money(v));
    };
    const names = [...box.querySelectorAll('[data-slide]')].map((s) => s.dataset.slide);
    const update = () => {
      const ticks = Object.fromEntries([...box.querySelectorAll('input[type="checkbox"]')].map((c) => [c.dataset.in, c.checked]));
      const { manage, box3 } = ticks;
      const r = landlordSums({ ...Object.fromEntries(names.map((k) => [k, read(k)])), ...ticks }, Number(box.dataset.percent), rates);
      box.querySelectorAll('[data-out]').forEach((o) => { o.textContent = money(r[o.dataset.out]); });
      box.querySelector('[data-word]').textContent = r.left < 0 ? box.dataset.add : box.dataset.keep;
      box.querySelectorAll('[data-minus]').forEach((m) => { m.hidden = r[m.dataset.minus] >= 0; });
      box.querySelectorAll('[data-tax]').forEach((x) => { x.hidden = !box3; });
      box.querySelectorAll('[data-notax]').forEach((x) => { x.hidden = box3; });
      box.querySelector('[data-row="fee"]').hidden = !manage;
      box.querySelector('[data-with]').hidden = !manage;
      box.querySelector('[data-without]').hidden = manage;
    };
    on(box, 'input', (e) => {
      const t = e.target;
      if (t.dataset.slide) num(t.dataset.slide).value = t.value;
      const k = t.dataset.slide || t.dataset.in;
      if (t.type !== 'checkbox') paint(k);
      update();
    });
    // an empty or impossible number becomes the number we calculate with
    on(box, 'change', (e) => { if (e.target.type === 'number') e.target.value = String(read(e.target.dataset.in)); });
    on(box, 'click', (e) => {
      const b = e.target.closest('.kcI');
      if (!b) return;
      const open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      document.getElementById(b.getAttribute('aria-controls')).hidden = !open;
    });
    names.forEach(paint);
    update(); // the browser may bring back earlier amounts after "back"
  });

  /* forms: only say "thank you" when the request really arrived */
  const started = Date.now();
  // Every field is mandatory, so the budget question may only show to people who rent or buy.
  const fitBudget = (f) => {
    const want = f.elements.interest?.value, b = f.elements.budget;
    if (!want || !b) return;
    const box = b.closest('.kfld'), label = box.querySelector('label'), help = box.querySelector('.khelp');
    b.dataset.label ??= label.textContent; b.dataset.ph ??= b.placeholder;
    const own = want === f.dataset.interest, fits = want === 'Renting' || want === 'Buying';
    box.hidden = b.disabled = !fits;
    label.textContent = own ? b.dataset.label : want === 'Buying' ? 'Budget for your home *' : 'Maximum monthly rent I can pay *';
    b.placeholder = own ? b.dataset.ph : want === 'Buying' ? '€...' : 'Per month';
    if (help) help.hidden = !own;
  };
  document.querySelectorAll('form[data-lead]').forEach(fitBudget);
  on(document, 'change', (e) => { if (e.target.name === 'interest') fitBudget(e.target.form); });
  on(document, 'submit', async (e) => {
    const f = e.target.closest('form[data-lead], form[data-newsletter]');
    if (!f) return;
    e.preventDefault();
    if (!f.reportValidity()) return;
    const news = f.hasAttribute('data-newsletter');
    const msg = f.querySelector('.sent'), b = f.querySelector('button[type="submit"]');
    const data = Object.fromEntries(new FormData(f).entries());
    if (!data.interest && f.dataset.interest) data.interest = f.dataset.interest;
    data.newsletter = data.newsletter === 'yes';
    data.page = location.pathname; data.elapsed = Date.now() - started;
    b.disabled = true; msg.textContent = f.dataset.sending || 'Sending...';
    try {
      // The captcha waits for ever when a browser blocks it, so stop after 30 seconds.
      const res = await Promise.race([
        fetch(news ? '/api/subscribe' : '/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }),
        new Promise<never>((_, no) => { setTimeout(() => no(new Error('')), 30_000); }),
      ]);
      const out = await res.json().catch(() => ({}));
      if (!res.ok || !out.ok) throw new Error(out.error || '');
      msg.textContent = news ? 'Thank you. Our next article will land in your inbox.' : out.message || f.dataset.sent;
      f.reset(); fitBudget(f);
      window.dispatchEvent(new CustomEvent('alh:sent', { detail: { form: news ? 'newsletter' : data.guide ? 'guide' : 'contact', interest: data.interest || data.guide || '' } }));
    } catch (err) {
      msg.textContent = f.dataset.failed || (err.message && err.message !== 'Failed to fetch' ? err.message : 'Something went wrong and your message was not sent. Please try again, or use the email address on this page.');
    }
    b.disabled = false;
  });

  /* map with travel times: list and map light each other up */
  document.querySelectorAll('[data-smap]').forEach((box) => {
    const map = box.querySelector('.smR'), rows = [...box.querySelectorAll('.smRow')];
    const small = window.matchMedia('(max-width: 900px)');
    let now = '', touch = false;
    const light = (name) => {
      if (name === now) return;
      now = name;
      box.classList.toggle('on', !!name);
      box.querySelectorAll('[data-area]').forEach((x) => x.classList.toggle('on', x.dataset.area === name));
      box.querySelectorAll('[data-tip]').forEach((x) => x.classList.toggle('on', x.dataset.tip === name));
    };
    on(box, 'pointerdown', (e) => { touch = e.pointerType !== 'mouse'; });
    on(box, 'pointerover', (e) => { if (e.pointerType === 'mouse') light(e.target.closest('[data-area]')?.dataset.area || ''); });
    on(box, 'pointerleave', (e) => { if (e.pointerType === 'mouse') light(''); });
    on(box, 'focusin', (e) => { const a = e.target.closest('.smRow'); if (a?.matches(':focus-visible')) light(a.dataset.area); });
    on(box, 'focusout', () => { if (!touch) light(''); });
    // a finger cannot hover: the first tap on the map shows the name, the second one opens the guide
    on(map, 'click', (e) => { const a = e.target.closest('[data-area]'); if (touch && a && a.dataset.area !== now) { e.preventDefault(); light(a.dataset.area); } });
    // on a phone the map stays in view, and the line you are reading lights up on it
    on(window, 'scroll', () => {
      if (!small.matches || getComputedStyle(map).position !== 'sticky') return;
      const m = map.getBoundingClientRect(), b = box.getBoundingClientRect();
      if (b.top > m.top - 8 || b.bottom < m.bottom) { light(''); return; }
      const y = m.bottom + 56;
      light(rows.find((r) => r.getBoundingClientRect().bottom > y)?.dataset.area || '');
    }, { passive: true });
  });

  applyFilter(); kFit(); onScroll();
  return () => { off.abort(); uClearAll(); document.documentElement.style.overflow = ''; };
}
