// Menu, drawer, footer and corner card. Kept apart from the page content so
// the blog (a client component) can use it without loading every page's copy.
import { shell } from './content';
import { a, esc, kgo, kmono, INTAKE_URL, type Any } from './html';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;
const SERVICES = ['/buying', '/renting', '/letting', '/property-management', '/b2b'];
const LOGO =
  '<span class="lg lg-stack"><span>Amsterdam Life</span><span class="lg-acc">Homes<span class="lgU" aria-hidden="true"></span></span></span>';

export interface ShellOptions {
  current?: string;
  hasForm?: boolean;
  portfolio?: boolean;
}

export function navHTML({ current = '/', hasForm = false, portfolio = false }: ShellOptions) {
  const items = shell.nav.filter((n: Any) => !n.right && (portfolio || n.href !== '/properties'));
  const services = items.filter((n) => SERVICES.includes(n.href));
  const rest = items.filter((n) => !SERVICES.includes(n.href));
  const item = (n: { href: string; label: string }) => a(n.href, esc(n.label), n.href === current ? 'cur' : '');
  const contact = hasForm ? '#contact' : '/contact#contact';
  return (
    `<nav class="nav knav" id="nav" aria-label="Primary">${a('/', LOGO, 'navLogo').replace('<a ', '<a aria-label="Amsterdam Life Homes, home" ')}` +
    `<div class="navLinks"><div class="kdd" id="kdd"><button type="button" class="kddBtn${services.some((n) => n.href === current) ? ' cur' : ''}" aria-expanded="false" aria-controls="kddPanel">Services <i aria-hidden="true"></i></button>` +
    `<div class="kddPanel" id="kddPanel"><div class="kddIn">${services.map(item).join('')}</div></div></div>${rest.map(item).join('')}</div>` +
    `<div class="navLinks r">${a(contact, 'Contact', 'navBtn')}</div>` +
    '<button type="button" class="burger" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="mnav"><span></span><span></span></button></nav>' +
    `<div class="mnav" id="mnav" hidden><div class="mnavHead">${a('/', LOGO, 'mnavLogo')}` +
    '<button type="button" class="mnavClose" id="mnavClose" aria-label="Close menu"><span></span><span></span></button></div>' +
    `<div class="mnavLinks">${items.map((n) => a(n.href, esc(n.label))).join('')}</div>` +
    `<div class="mnavBtns">${a(contact, 'Contact us', 'mnavBtn')}${a(shell.footer.whatsapp.href, esc(shell.footer.whatsapp.label), 'mnavBtn alt')}${a(INTAKE_URL, 'Schedule a Free Video Intake Call &rarr;', 'mnavBtn alt')}</div></div>`
  );
}

export function footerHTML({ portfolio = false }: ShellOptions = {}) {
  const f = shell.footer;
  const contact = (c: string) =>
    c.includes('@') ? a(`mailto:${c}`, esc(c), 'fLine') : c.startsWith('+') ? a(`tel:${c.replace(/\s/g, '')}`, esc(c), 'fLine') : `<span class="fLine">${esc(c)}</span>`;
  const first = portfolio ? { label: 'View our properties', href: '/properties' } : { label: 'Read our reviews', href: '/reviews' };
  // Company details appear as soon as they are filled in in shell.json.
  const { kvk, vat, street, postcode } = f.company;
  const company = [street && `${street}, ${postcode} Amsterdam`, kvk && `CoC ${kvk}`, vat && `VAT ${vat}`].filter(Boolean).join(' · ');
  return (
    '<footer class="footer kfooter">' +
    '<div class="kfHead"><p class="kfAboutBig">A boutique housing agency run by expats, for expats. One point of contact from the first video call to the keys, and long after.</p>' +
    `<div class="kfCta">${kgo(first)}${kgo({ label: 'Read our Amsterdam guide', href: '/blog' })}${kgo({ label: 'Work with us', href: INTAKE_URL })}</div></div>` +
    `<div class="kfCols">${f.columns
      .map((c) => `<div>${kmono(c.label)}${c.links.filter((l) => portfolio || l.href !== '/properties').map((l) => a(l.href, esc(l.label), 'fLink')).join('')}</div>`)
      .join('')}` +
    `<div>${kmono('Contact')}${f.contact.map(contact).join('')}${a(f.whatsapp.href, esc(f.whatsapp.label), 'fLine')}<span class="fLine dim">${esc(f.hours)}</span></div>` +
    `<div>${kmono('Follow')}${f.socials.map((x) => a(x.href, esc(x.name), 'fLink')).join('')}</div>` +
    `<form class="kfNews" data-newsletter novalidate>${kmono(f.newsletter.label)}<input class="fEmail" name="email" type="email" autocomplete="email" required placeholder="${esc(f.newsletter.placeholder)}" aria-label="${esc(f.newsletter.placeholder)}">` +
    `<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="fSub kmono" type="submit">${esc(f.newsletter.button)} &nearr;</button><p class="sent" role="status"></p></form></div>` +
    `<div class="kfMark" aria-hidden="true"><span>${LOGO}</span></div>` +
    `<p class="kfSub">${esc(f.subtitle)}</p>` +
    `<div class="kfBottom">${f.legalLinks.map((l) => a(l.href, esc(l.label), 'kmono')).join('')}${GTM_ID ? '<button type="button" class="kmono ckOpen" data-cookies>Cookie settings</button>' : ''}<span class="kmono dim">${esc(f.legal)}</span>${company ? `<span class="kmono dim">${esc(company)}</span>` : ''}</div></footer>`
  );
}

export function popHTML(formHref: string) {
  const p = shell.popup;
  return (
    `<div class="ctapop kpop" id="ctapop" aria-hidden="true"><span class="kpopNote">${esc(p.note)}</span>` +
    `${kgo(p.secondary)}${kgo({ label: p.primary.label, href: formHref }, 'sm')}</div>`
  );
}
