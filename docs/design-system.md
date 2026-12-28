# Website design ("Kobu Light")

How the ALH house style is built in this repo. The house style itself (logo, subtitle, colours, type, photos, print) lives in the Design Guide in the shared drive: `Claude Files/Rules/Design Guide.md`. If the two disagree, the Design Guide wins and this file gets corrected. The earlier Quiet System is retired; it is in the git history of this file.

## 0. Keep this alive
A change that adds, alters or retires something described here updates this file in the same commit. A change to the house style itself also updates the Design Guide.

## 1. The feel
Lots of space, big calm type, real photos, one red line. Light warm grounds, black text, colour comes from the photos. If a page feels busy, take something away.

## 2. Hard rules
1. One accent: `#c92d0e`. The line in the logo, the hover line, form errors, the times in a timeline, the map. Never a heading, button or background.
2. One typeface: Helvetica Neue, regular. The serif is only for the logo.
3. No filled buttons. Links are text with a line under it and an arrow.
4. No icons (except the small "i" that explains something), no badges, no yellow stars, no shadows except under the corner card and the open menu.
5. Photos in colour, never black and white, never lines or frames over them. At least one photo of us on every page.
6. Exactly one H1 per page. It says what the page is about, never the brand name.
7. "We" voice, no names of staff. Never an em dash. Sentence case.
8. Amounts as €2500 and €80.000. Shared figures come from `facts.json`.
9. Nothing scrolls sideways at 390px. Tap targets at least 24px, main links 44px.
10. No review or AggregateRating markup.
11. No new section type if an existing one can carry the content.

## 3. Values
| Variable | Value | Use |
| --- | --- | --- |
| `--k-bg` | `#fdfcf9` | ground |
| second ground | `#f6f3ee` | even sections, footer |
| photo placeholder | `#ece8e1` | behind a loading photo |
| `--k-fg` | `#141414` | headings, links |
| `--k-body` | ink at .8 | running text |
| `--k-dim` | ink at .61 | captions, notes (4.8:1 on both grounds, do not go lighter) |
| `--k-line` | ink at .11 | hairlines |
| on photos | `#fffcf9` | hero text, menu over the hero |

Type at 1440 / 390px: hero H1 77 / 42, two-line title 78 / 48, section title 72 / 44, statement 50 / 34, big link 32 / 20, card name 24 / 22, intro 16, body 15, menu 13, note 13, label 11 capitals. Line height 1 to 1.2 for titles, 1.6 to 1.65 for text. Letter spacing -0.015em to -0.025em for titles.

Layout: side margins 44 / 22px, sections 76 / 56px above and below, 12 columns with 24 to 28px between, at most 1350px wide. Square corners, except the corner card (4px) and the open menu (6px).

## 4. The logo and the underscore
- Source Serif 4 (free stand-in for Tiempos Headline), weight 400, optical size 60, -0.025em.
- The red line: gap .06em, width .5em, height .1em, from .02em to .12em below the baseline. `public/logo.svg` holds the same shape as outlines.
- "Creating space" (`footer.subtitle` in `shell.json`) stands under the logo in the footer. Not in the menu, and never with a second line behind it.
- The line is explained once, on /about.
- On hover the letter under the mouse becomes the same red line, scaled to the size of the text. It is an overlay: it never changes the text in the page and never moves it. Off on touch and with reduced motion.

## 5. Sections (`render.ts`)
`pagetitle`, `statement`, `split`, `services`, `band`, `duo`, `pair`, `photos`, `guide`, `reviews`, `svcbar`, `logos`, `cells`, `steps`, `journey`, `fee`, `calc`, `table`, `schoolmap`, `faq`, `form`, `guideform`, `wall`, `prose`, `quote`, `close`, `contactLines`, `listings`, `listingDetail`, `custom`. Copy lives in `pages.json`.

Fixed parts: hero (full width, full height, soft dark gradient under the text), menu (transparent over the hero text, white after it), corner card, footer.

## 6. Links and calls to action
- "Schedule a free video call" in heroes and endings, "Schedule a free video intake call" in the corner card. Both go to the Cal.com intake.
- The line under a link draws itself, the arrow moves 4px. Nothing else moves.

## 7. Movement
Fade in once, short and small. Everything stops with `prefers-reduced-motion`. The hero video has no sound track and has its own upright version for phones.

## 8. Photos
`node scripts/image-sizes.mjs` after adding or replacing one. Webp, reserved size, useful alt text. Mix 4:5, 1:1 and 3:2 and stagger them; not only wide ones. The map uses shades of red (`mapShades.ts`), neighbours clearly different, no legend.

## 9. Sharing and search
Share pictures in `public/og/`, set per page in `src/lib/og.ts`. Indexing is decided by the host (`site.config.json`), so there is nothing to switch at the cutover.
