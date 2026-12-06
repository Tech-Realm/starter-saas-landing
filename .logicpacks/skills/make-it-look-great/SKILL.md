---
name: make-it-look-great
description: Restyle or extend the starter-saas-landing page in its own look (paper-white and ink, one basil-green accent, Bricolage Grotesque headlines over Geist, a product mock built in HTML and CSS) while keeping it static, CSP-strict and LCP under 1.5 s on mobile. Use before changing content.js, scripts/build.js or assets/.
---
# Make it look great (starter-saas-landing)

Use this when you restyle, extend or add a section. The page is a calm, light, product-led SaaS landing: the product mock is the
hero asset, one green accent does the work, everything else is ink on paper. Dark theme is a token swap, not a second design.

## Where the look lives

- `content.js`: every word, price, link and list. Change copy here, never in the generated HTML.
- `scripts/build.js`: generates `index.html`, `pricing.html`, `changelog.html`, `privacy.html`, `terms.html`, `404.html` and `_headers`. The product mock is `heroMock` (lines 76-116) and the feature fragments are `fragments`.
- `assets/site.css` lines 19-43: colour tokens, fonts, easing, radii, section spacing (`:root`, with `[data-theme="dark"]` right below).
- `assets/site.css` lines 151-167: hero layout. Lines 401-407: scroll reveal motion.
- `assets/logic.js` (`priceFor`, lines 14-26) and `assets/app.js` (waitlist form, lines 92-125): the only behaviour. Both are covered by `node --test`.

After any change: `npm run build`, then `npm test`, then look at it at 1440 px and 390 px (`./dev.sh`, http://127.0.0.1:5370).

## Colour (use the tokens, never new hex values)

| token | light | dark | use |
|---|---|---|---|
| `--bg` | `#f6f8f4` | `#0e1512` | page |
| `--surface` | `#ffffff` | `#151f1a` | cards, mock window, inputs on hover |
| `--tint` | `#edf2ea` | `#121b17` | alternate sections, mock chrome, fragment backdrops |
| `--ink` | `#12201a` | `#e8efe9` | text and the primary button |
| `--muted` | `#54625b` | `#9bada2` | secondary text (AA on bg and tint) |
| `--line` | `#dde4da` | `#243029` | 1 px borders |
| `--accent` | `#0b7a53` | `#4cc38a` | the one accent: numbers, ticks, the featured plan, focus ring |

- One accent. Status colours (amber, red) appear only inside the mock UI and small pills, always with a text label, never alone.
- Depth is a soft shadow on `--surface` over `--bg` or `--tint`. No gradient text, no glass, no coloured glows beyond the hero wash.
- Contrast stays AA in both themes. Check a new colour pair before using it.

## Type

- Headlines and big numbers: **Bricolage Grotesque** (`var(--display)`), weight 600-650, tight tracking (-0.03 to -0.045em), line-height 1 to 1.1. h1 is `clamp(2.7rem, 1.3rem + 6.2vw, 4.6rem)`, h2 `clamp(1.9rem, 1.2rem + 3vw, 3.1rem)`.
- Body and UI: **Geist** (`var(--sans)`), 16-17 px, line-height 1.6, paragraphs at most about 58 characters wide.
- Both are self-hosted woff2 (OFL) in `assets/fonts/`, preloaded, `font-display: swap`. Never add a font CDN or a third family. Headlines carry no coloured word: emphasis comes from size and weight.
- No all-caps eyebrows. Numbers are used only where the content is a sequence (the three steps).

## Composition

- The hero is centred: badge, one two-line headline, a two-line lede, two buttons, one fine-print line, then the product mock. Keep the headline to at most 8 words.
- The mock (`.mock`) is real HTML and CSS: window bar, a prep list with bars and status pills, an order draft. It is `role="img"` with an aria-label and its inside is `aria-hidden`, so it never adds tab stops. Swap its rows for your product's real screen.
- Sections are 64 px apart on phones and up to 120 px on desktop (`--sec`). Alternate `--bg` and `--tint`. One 1160 px column, 20 px gutters.
- Features are cards with a mock fragment on top and copy below. Fragment height is fixed so a row lines up. Keep to six.
- Placeholder content is always labelled: logos ("Placeholder logos"), stats ("Sample figures"), quotes ("Sample quote: replace with a real one"), legal pages (visible notice). Never add invented people or real company logos.

## Motion explains, it does not decorate

- One orchestrated moment: when the page loads, the mock's bars grow and its pills settle, staggered by row (`@keyframes grow`, `pop`).
- Everything else is a quiet 14 px rise and fade on scroll, once (`[data-reveal]`, IntersectionObserver). Feature bars fill when their card enters. Buttons and toggles change colour over 250 ms.
- Elements are visible by default; the hidden state only exists when JavaScript has run (`.js`). The hero text is never animated, so it is the LCP element.
- `prefers-reduced-motion: reduce` turns all of it off and shows final states. Keep that block working when you add motion.

## Mobile first (390 px)

- No horizontal scroll (`document.documentElement.scrollWidth <= 390`). Tap targets 44 px or more. Inputs 16 px so iOS does not zoom.
- Below 900 px the nav collapses to a menu button (works with Escape, closes on link tap). Without JavaScript the nav simply shows under the logo.
- The mock drops its sidebar below 980 px and its order panel below 700 px; rows keep their bars on a second line.
- The comparison table keeps three columns at 390 px with smaller type instead of scrolling sideways.

## Speed and safety

- LCP element is the h1. First load is about 160 KB with two preloaded fonts; keep it under 300 KB. JS is about 8 KB plus `content.js`.
- CSP: scripts and styles from `self` only. No inline `<script>`, no `on*=` handlers, no `style=` attributes: widths use `data-w` (steps of 5) and CSS rules. `npm test` fails on any of these.
- Images, if you add any: WebP or SVG, explicit width and height, `loading="lazy"` below the fold, alt text always.
- Forms: visible labels, inline errors tied with `aria-describedby`, focus moves to the first invalid field.
