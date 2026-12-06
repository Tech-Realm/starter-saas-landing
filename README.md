# starter-saas-landing

[![Edit this app](https://logicpacks.io/badge/edit.svg)](https://logicpacks.io/Tech-Realm/starter-saas-landing/edit)

A static SaaS product landing page you can restyle in an afternoon: sticky nav, hero with a product mock built in HTML and CSS, placeholder logo strip, problem and solution, six feature blocks, how it works, integrations, pricing with a monthly and yearly toggle and a comparison table, sample testimonials, FAQ, waitlist form, footer, plus pricing, changelog, privacy, terms and 404 pages. Light and dark themes. Plain HTML, CSS and a little vanilla JavaScript: no framework, no dependencies.

The product in it, Prepwell (prep lists and supplier orders for small kitchens), is a fictional placeholder. Every word, price and link lives in one file, `content.js`.

![starter-saas-landing screenshot](docs/screenshot.png)

Live demo: https://saas-landing.demo.logicpacks.io/

Open as a pack: https://logicpacks.io/Tech-Realm/starter-saas-landing

## Run it (one command, no keys)

```bash
./dev.sh
```

Then open http://127.0.0.1:5370. `npm run dev` does the same. It needs only `python3` (or Node for `npx serve`). Set `PORT` to change the port.

## Test

```bash
npm test
```

Runs three things in a couple of seconds, with no network and no dependencies:

1. the generated pages are up to date with `content.js`,
2. a site checker (`scripts/check.js`): every link, anchor and asset resolves, no external requests, a strict CSP meta tag on every page, no inline scripts, handlers or style attributes, images have alt text and size, headings never skip a level, form fields have labels, `_headers` matches the CSP, and the first load stays under 300 KB,
3. `node --test` logic tests: pricing toggle maths (monthly, yearly, free, savings) and waitlist form validation.

## Deploy

Upload the folder as is to any static host (Cloudflare Pages, GitHub Pages, Netlify, S3). There is no build step at deploy time because the generated HTML is committed. The `_headers` file carries the same CSP plus `nosniff`, referrer, permissions and frame headers for Cloudflare Pages and Netlify.
`docker build -t site . && docker run -p 8080:8080 site` serves it on `$PORT` (default 8080).

Links are all relative, so it also works from a sub-path. One exception: a host that serves `404.html` for deep, unknown URLs will load its stylesheet from the wrong folder; keep unknown URLs one level deep or host at a domain root.

## Make it yours

1. Open `content.js`. Change `site.name`, `site.url`, the nav, hero, problem, features, steps, integrations, plans, FAQ, changelog and footer. Plans take `monthly` and `yearly` totals; the yearly card shows the per-month equivalent and the toggle does the maths.
2. Run `npm run build` to regenerate `index.html`, `pricing.html`, `changelog.html`, `privacy.html`, `terms.html`, `404.html` and `_headers`. Do not hand-edit the generated HTML.
3. Recolour in `assets/site.css`: the tokens at the top (`:root` for light, `[data-theme="dark"]` for dark). One accent, one ink, one paper tone. Change the logo mark in `scripts/build.js` (`logoMark`) and `favicon.svg`.
4. Swap the product mock. The hero mock is `heroMock` in `scripts/build.js` and the six feature fragments are in `fragments`. They are HTML and CSS, so they stay sharp and weigh nothing. Bar widths use `data-w` in steps of 5.
5. Replace the placeholder logos, the sample figures and the three sample quotes with real ones, or delete those sections. Sample quotes are labelled on purpose: do not publish invented people.
6. Write real privacy and terms text. Those pages carry a visible notice that they are templates.
7. Regenerate `og.png` (1200x630, under 150 KB) and set `site.url` so Open Graph links are absolute.
8. Run `npm test`.

Section order, from the top: announcement bar, nav, hero with product mock, logos, problem and solution, features, how it works, integrations, pricing, testimonials, FAQ, waitlist, footer.

## What is mocked

- The waitlist form validates the email and the number of kitchens, then shows the request body it would send. Nothing is sent. The seam for a real endpoint is a commented block in `assets/app.js` (search for SEAM). If you add an endpoint, add its origin to `connect-src` in `CSP` inside `scripts/build.js` and rebuild.
- Prices, plans, figures, quotes, logos, integrations and the changelog are placeholders.
- No analytics, cookies or third-party requests. The only storage is the theme choice in localStorage.

## What is inside

```
content.js          the one data file: copy, nav, plans, FAQ, changelog, legal text
scripts/build.js    generates the HTML pages and _headers from content.js (no dependencies)
scripts/check.js    the site checker used by npm test
assets/site.css     tokens, layout, product mock, motion, reduced-motion
assets/logic.js     pricing and validation maths (tested)
assets/app.js       theme toggle, menu, scroll reveals, pricing toggle, waitlist form
assets/theme.js     tiny head script: applies the saved or system theme before paint
assets/fonts/       Bricolage Grotesque and Geist (woff2, OFL)
tests/              node --test files
.logicpacks/        repo pack: pack.yaml, rules.yaml, Super Skill make-it-look-great
```

Content shows with JavaScript off. With it on you also get the theme toggle, mobile menu, scroll reveals, the yearly price toggle and the form demo.

## Start from this template

```bash
uvx logicpacks@latest remix github.com/Tech-Realm/starter-saas-landing
```

`remix` is in logicpacks 1.0.22 and later. With an older logicpacks, do it by hand:

```bash
gh repo fork Tech-Realm/starter-saas-landing --clone=false
gh repo clone <you>/starter-saas-landing && cd starter-saas-landing
uvx logicpacks@latest add github.com/Tech-Realm/starter-saas-landing --clone
```

Credit line for your copy:

```markdown
[![Edit this app](https://logicpacks.io/badge/edit.svg)](https://logicpacks.io/<you>/starter-saas-landing/edit)

Remixed from [Tech-Realm/starter-saas-landing](https://github.com/Tech-Realm/starter-saas-landing) ([original on LogicPacks](https://logicpacks.io/Tech-Realm/starter-saas-landing)). Make your own flavour: https://logicpacks.io/<you>/starter-saas-landing/edit
```

## Make it look great

The repo carries a Super Skill for agents: `.logicpacks/skills/make-it-look-great/SKILL.md`. Ask your agent to restyle or extend the page and point it there. It holds the design rules (colour, type, composition, motion, mobile, speed).

## License

MIT. Fonts (Bricolage Grotesque, Geist) are under the SIL Open Font License 1.1, see `assets/fonts/LICENSE.txt`.

## Deploy in one command

`./deploy.sh` publishes the site to Cloudflare Pages in your own account (it copies only the served files into `dist/`). Any static host works too.
