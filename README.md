# Amsterdam Life Homes - website

The ALH website, migrated off Framer onto our own stack. Started as the blog
pilot ("The Amsterdam Guide"); now hosts the full site: the blog plus the
renting, letting, buying, b2b, about, reviews, contact and legal pages. Preview at
alh-website.vercel.app until the domain cutover, after which this app serves
`amsterdamlifehomes.com`. Every `*.vercel.app` address answers with
`X-Robots-Tag: noindex`, so nothing has to be switched at the cutover.

## Stack
- Next.js (App Router), deployed to Vercel (project `alh-website`, team `alh-wc`)
- Sanity as the CMS, with Studio embedded at `/studio`
- Plain CSS / CSS Modules with CSS variables for theming (no Tailwind)
- Fonts: Helvetica Neue from the device (fallback Helvetica, Arial); Source Serif 4 only for the logo

## Design system
Rules: `docs/design-system.md`. All pages use the approved Site Studio design ("Kobu Light"), in `src/site/`:
- `pages.json`, `shell.json`, `listings.json`: all copy, menu, footer, homes
- `facts.json`: figures and fees used in more than one place. The copy says
  `{{minRent}}`; change the value once and it changes everywhere
- `imageSizes.json` and `public/s/`: made by `node scripts/image-sizes.mjs`, run
  it after adding or replacing a picture
- `render.ts`, `shell.ts`: sections, menu and footer as server-rendered HTML
- `site.css`, `guide.css`: styles, scoped to `.alh`
- `behaviour.ts`: menu, scroll effects, hover underscore, forms

## Search engines and AI assistants
- `site.config.json`: the real domain, in one place. Every other address answers
  with noindex by itself, so there is nothing to switch at the cutover
- `src/lib/schema.ts`: structured data. Only what a visitor can also read
- `src/lib/liveMeta.json`: titles and descriptions of the old site, kept for the
  move. Delete an entry to let the CMS decide again
- `src/lib/chapters.json`: the eight chapter pages the old site had
- `scripts/indexnow.mjs`: tells Bing which pages changed, after the cutover

## Cookies and measuring
Nothing is measured until `NEXT_PUBLIC_GTM_ID` is set in Vercel (Production).
Then visitors get a question, and Google Tag Manager only loads after a yes, only
on the real domain. Look at the question on a test link with `?cookies=1`.
Approve the new text of the Cookie Policy first: it now says we do not track.

Events for Tag Manager, never with personal data: `form_sent` (form, interest),
`booking_click`, `whatsapp_click`, `phone_click` and `email_click` (page). Each needs
a GA4 event tag in Tag Manager and must be marked as a key event in Analytics.

## Map with travel times to a school

Section type `schoolmap` (on `/british-school-of-amsterdam`). The rows with minutes, notes and links are in
`src/site/pages.json`; the shapes and the dot for the school are in `src/lib/schoolMap.json`, made by
`scripts/build-city-map.mjs` together with the city map. A neighborhood that gets its own guide in
`src/lib/neighborhoods.ts` links there by itself.

## Free guides
Two PDFs in `guides/`, outside `public/`: one about renting and buying, one for
families. The section `guideform` asks for one (on /blog and on the page for The
British School of Amsterdam), `/api/lead` mails it to the visitor
(`src/lib/sendGuide.ts`) and our own mail says whether that worked. Names and files
live in `src/lib/guides.ts`. The amounts in the guides change every January: replace
the PDF under the same file name.

## Hidden portfolio
The homes in `listings.json` are examples, so visitors get a 404 on
`/properties` and see no links to it. To see it in your own browser, open
`/api/preview?key=<PREVIEW_KEY>`; `/api/preview?off=1` hides it again. On test
links and locally no key is needed. Real homes in? Set `PORTFOLIO_LIVE` to
`true` in `src/site/portfolio.ts` and add the pages to `src/app/sitemap.ts`.

## Forms
`/api/lead` and `/api/subscribe` send every request to two places: our inbox
(through Resend) and one Google Sheet (through the web app in
`scripts/leads-sheet.gs`). Nothing personal is kept in Sanity. Settings: see
`.env.local.example`. If both fail, the visitor sees an error, never a false
"thank you". The labels in the mail are read by our reply script in Gmail:
change them in both places.

Every field is mandatory, except the newsletter tick box (consent must be a free
choice). The budget question only shows for renting and buying.

Spam: an invisible captcha (Vercel BotID, free level) checks every request on the
server. A new form address must be added in `src/instrumentation-client.ts` and go
through `readForm`, otherwise every visitor is refused. It needs OIDC in the
Vercel project settings, and only really works on Vercel: locally requests pass.
There is also a hidden field, a 2 second minimum and a limit per address.

## Feedback mode

For our own remarks on the site. Open any page with `?feedback` behind the address: a small block appears, and that
browser remembers it. With feedback on, a click anywhere pins a text box to that spot. The notes stay in the browser
until "Verstuur" mails them all at once to `LEAD_EMAIL_TO`, as "Website feedback 1234". Tell Claude that number: anybody
can open the link, so only a number we name ourselves is ours. Visitors load none of it (`src/components/FeedbackMode.tsx`).

## Articles that are replaced or not ready
Replaced by a newer article: add the old and new address to
`src/lib/retired.json`. It redirects, leaves every list and its links follow. A
link to a guide that is still a draft shows as plain text until it is published.

## Client rules (non-negotiable)
- No em dashes anywhere (code, comments, copy, generated content)
- No author bylines, no avatars, no publish/updated dates on the page. Read time
  is the only article meta shown. The structured data names the agency as author
  and gives the dates, for search engines only.
- No fabricated statistics or testimonials. Verified stats only:
  250+ expats housed, 9+ yrs experience, 85% referrals.
- Service-page copy is verbatim from the client's approved pages; only obvious
  typos are corrected.

## Getting started
```bash
npm install
cp .env.local.example .env.local   # then fill in Sanity values
npm run dev
```
Open http://localhost:3000/blog and http://localhost:3000/studio

Until Sanity is configured (or while the dataset is empty), the blog renders
built-in sample content that mirrors the approved design prototypes, so the
pages always look right.

## Environment variables
See `.env.local.example`. Public values (`NEXT_PUBLIC_SANITY_PROJECT_ID`,
`NEXT_PUBLIC_SANITY_DATASET`) are safe to commit to Vercel env. The write token
(`SANITY_API_WRITE_TOKEN`) is server-only: never commit it, never prefix it with
`NEXT_PUBLIC`. Add all of them in Vercel > Project > Settings > Environment
Variables for Production, Preview, and Development.

## Content model (Sanity)
`article`: title, dek, slug, body (Portable Text, incl. a "steps" callout and a
"pull quote" block), category, stage (1 to 5), readMinutes, heroImage, audience
(`singles_couples` | `family` | `both`), featured, related (Keep reading
override).

Five journey stages (titles are fixed, do not rename): see
`src/sanity/schemaTypes/article.ts` and `src/lib/stages.ts`.

## Structure
- `src/app/blog/*` - blog index + article template + embedded Studio
- `src/app/renting/*` - the reference service page (own full layout)
- `src/app/letting|buying|b2b|contact/page.tsx` - composed service pages
- `src/components/service/ServiceShell.tsx` - nav, drawer, CTA pop-up, footer
- `src/components/service/bands.tsx` - stats, tag band, three-up, reviews,
  logo marquee, tiles, guide band, contact form
- `src/components/SiteNav.tsx` / `SiteFooter.tsx` - shared chrome
- `src/lib/renting|letting|buying|b2b.ts` - verbatim page copy
- `src/app/api/lead` and `src/app/api/subscribe` - email capture stubs (TODO: ESP)

## Deploy (Vercel)
Pushes to `main` deploy to production automatically. Add the env vars above.
The Studio at `/studio` uses the same env. Add your Vercel deploy URL (and later
the production domain) to Sanity > API > CORS origins so the Studio can connect.
`alh-blog.vercel.app` (the old name) 308-redirects to `alh-website.vercel.app`.
