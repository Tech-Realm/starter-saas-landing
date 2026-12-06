#!/usr/bin/env node
/*
 * Builds the static pages from content.js. No dependencies.
 *   node scripts/build.js          write index.html, pricing.html, changelog.html, privacy.html, terms.html, 404.html
 *   node scripts/build.js --check  exit 1 if the files on disk differ from what content.js would produce
 * The generated HTML is committed, so the site works with JavaScript off and needs no build step at deploy time.
 */
"use strict";
const fs = require("fs");
const path = require("path");
const C = require("../content.js");
const L = require("../assets/logic.js");

const ROOT = path.join(__dirname, "..");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; " +
  "connect-src 'self'; form-action 'none'; base-uri 'none'; manifest-src 'self'";

/* Cloudflare Pages headers: same CSP plus the extras that only a header can carry. */
const HEADERS = `/*
  Content-Security-Policy: ${CSP}; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  X-Frame-Options: DENY

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`;

/* ---------- icons: one inline sprite per page, referenced with <use> ---------- */
const ICONS = {
  layers: '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m3 13 9 5 9-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  repeat: '<path d="M4 11V9a3 3 0 0 1 3-3h11l-3-3"/><path d="M20 13v2a3 3 0 0 1-3 3H6l3 3"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
  gauge: '<path d="M4 17a8 8 0 1 1 16 0"/><path d="m12 17 4-5"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  bin: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5C14 8.5 13 8 12 8c-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5M12 6v2M12 16v2"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4 2 4 5"/>',
  register: '<path d="M6 4h12v6H6zM4 10h16v10H4zM8 14h2M12 14h2M8 17h2M12 17h2"/>',
  ledger: '<path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h3"/>',
  calendar: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>',
  chat: '<path d="M4 5h16v11h-9l-4 4v-4H4z"/>',
  sheet: '<path d="M4 4h16v16H4zM4 10h16M4 15h16M10 4v16"/>',
  bike: '<circle cx="6" cy="16" r="3"/><circle cx="18" cy="16" r="3"/><path d="m6 16 4-7h5l3 7M10 9H8"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  minus: '<path d="M7 12h10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  user: '<circle cx="12" cy="9" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
};
const sprite = () =>
  '<svg width="0" height="0" class="sprite" aria-hidden="true" focusable="false"><defs>' +
  Object.entries(ICONS)
    .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`)
    .join("") +
  "</defs></svg>";
const icon = (name, cls = "") => `<svg class="ico ${cls}" width="24" height="24" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;

/* ---------- logo mark (own drawing): a plate with a leaf and a spoon stem ---------- */
const logoMark = () =>
  '<svg class="mark" width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' +
  '<rect width="32" height="32" rx="9" fill="var(--accent)"/>' +
  '<path d="M11 24V8.5h5.2a4.6 4.6 0 0 1 0 9.2H11" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
  '<path d="M20.5 7.5c3 .3 4.6 2.3 4.6 4.8-3 0-4.9-1.7-4.6-4.8Z" fill="#fff" opacity=".9"/></svg>';

/* ---------- mock UI fragments (real HTML and CSS, no screenshots) ---------- */
const bar = (w, cls = "") => `<span class="bar ${cls}"><i data-w="${w}"></i></span>`;

const heroMock = () => {
  const rows = [
    ["Chicken stock", "L", 40, "8 / 20", "warn", "Prep 12 L"],
    ["Focaccia dough", "kg", 85, "26 / 30", "ok", "On par"],
    ["Pickled red onion", "jar", 15, "1 / 6", "low", "Low"],
    ["Basil oil", "L", 100, "4 / 4", "ok", "On par"],
    ["Braised short rib", "kg", 40, "7 / 18", "warn", "Prep 11 kg"],
  ];
  return `
<div class="mock" role="img" aria-label="Preview of the product: a prep list with stock levels and a supplier order draft">
  <div class="mock-in" aria-hidden="true">
    <div class="mock-bar"><span class="dots"><i></i><i></i><i></i></span><span class="mock-title">Prepwell / Tuesday prep</span><span class="mock-chip">Forecast: 86 covers</span></div>
    <div class="mock-body">
      <div class="mock-side">
        <span class="on">${icon("list")}Today</span><span>${icon("gauge")}Stock</span><span>${icon("truck")}Orders</span><span>${icon("coin")}Recipes</span><span>${icon("bin")}Waste</span>
      </div>
      <div class="mock-main">
        <div class="mock-head"><strong>Prep list</strong><span class="muted">5 of 12 items shown</span></div>
        <ul class="prep-rows">
          ${rows
            .map(
              (r, i) => `<li class="prep-row r${i}"><span class="chk"></span><span class="nm">${r[0]}<small>${r[1]}</small></span>${bar(r[2], r[4])}<span class="qty">${r[3]}</span><span class="pill ${r[4]}">${r[5]}</span></li>`
            )
            .join("")}
        </ul>
      </div>
      <div class="mock-aside">
        <div class="mock-head"><strong>Order draft</strong><span class="pill ok">Wed</span></div>
        <p class="muted sm">Fenwick Produce, cut-off 4 pm</p>
        <dl class="lines">
          <div><dt>Basil, 3 bunches</dt><dd>$9.60</dd></div>
          <div><dt>Shallots, 5 kg</dt><dd>$14.25</dd></div>
          <div><dt>Lemons, 1 case</dt><dd>$22.00</dd></div>
          <div class="tot"><dt>Total</dt><dd>$45.85</dd></div>
        </dl>
        <span class="mock-btn">Review order</span>
      </div>
    </div>
  </div>
</div>`;
};

const fragments = {
  prep: () => `<ul class="frag-list"><li><span class="chk done"></span>Stock, 12 L<span class="muted">Done</span></li><li><span class="chk"></span>Slice shallots<span class="muted">Due 10:30</span></li><li><span class="chk"></span>Proof focaccia<span class="muted">Due 11:00</span></li></ul>`,
  par: () => `<div class="frag-bars"><div><span>Basil</span>${bar(100, "ok")}</div><div><span>Lemons</span>${bar(60, "ok")}</div><div><span>Shallots</span>${bar(20, "low")}</div></div>`,
  orders: () => `<div class="frag-order"><div class="row"><strong>Fenwick Produce</strong><span class="pill ok">Wed</span></div><div class="row muted"><span>14 lines</span><span>$212.40</span></div><div class="row"><strong>Harbour Dairy</strong><span class="pill warn">Today 4 pm</span></div><div class="row muted"><span>6 lines</span><span>$96.10</span></div></div>`,
  waste: () => `<svg class="frag-chart" viewBox="0 0 220 88" width="220" height="88" role="img" aria-label="Sample bars of waste by weekday"><g fill="color-mix(in srgb, var(--accent) 28%, transparent)"><rect x="8" y="46" width="22" height="34" rx="4"/><rect x="42" y="30" width="22" height="50" rx="4"/><rect x="76" y="52" width="22" height="28" rx="4"/><rect x="110" y="22" width="22" height="58" rx="4"/><rect x="144" y="40" width="22" height="40" rx="4"/><rect x="178" y="56" width="22" height="24" rx="4"/></g><rect x="110" y="22" width="22" height="58" rx="4" fill="var(--accent)"/></svg>`,
  cost: () => `<div class="frag-cost"><div class="big">74%</div><div><strong>Margin on Short rib plate</strong><span class="muted sm">Plate cost $6.80, menu price $26</span></div><div class="stack"><i class="a" data-w="55"></i><i class="b" data-w="30"></i><i class="c" data-w="15"></i></div></div>`,
  team: () => `<ul class="frag-notes"><li><span class="av">A</span><span><strong>Opening</strong> Walk-in compressor is loud, check it.</span></li><li><span class="av alt">B</span><span><strong>Close</strong> 86 the lamb until Thursday.</span></li></ul>`,
};

/* ---------- shared page pieces ---------- */
const navLinks = () => C.nav.map((n) => `<li><a href="${n.href}">${esc(n.label)}</a></li>`).join("");

const header = (current) => `
<a class="skip" href="#main">Skip to content</a>
<div class="topbar"><p>${esc(C.site.topbar)}</p></div>
<header class="site-header">
  <div class="wrap bar-row">
    <a class="brand" href="index.html" aria-label="${esc(C.site.name)} home">${logoMark()}<span>${esc(C.site.name)}</span></a>
    <nav id="site-nav" class="nav" aria-label="Main">
      <ul>${navLinks()}</ul>
      <a class="btn btn-ink nav-cta" href="${C.navCta.href}">${esc(C.navCta.label)}</a>
    </nav>
    <button class="icon-btn" type="button" data-theme-toggle aria-label="Dark mode" aria-pressed="false">${icon("moon", "moon")}${icon("sun", "sun")}</button>
    <button class="icon-btn menu-btn" type="button" data-menu-button aria-expanded="false" aria-controls="site-nav" aria-label="Open menu">${icon("menu")}</button>
  </div>
</header>`;

const footer = () => `
<footer class="site-footer">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <a class="brand" href="index.html" aria-label="${esc(C.site.name)} home">${logoMark()}<span>${esc(C.site.name)}</span></a>
      <p>${esc(C.footer.blurb)}</p>
    </div>
    ${C.footer.columns
      .map(
        (col) => `<nav aria-label="${esc(col.title)}"><h2>${esc(col.title)}</h2><ul>${col.links
          .map((l) => `<li><a href="${l.href}"${/^https?:/.test(l.href) ? ' rel="noopener"' : ""}>${esc(l.label)}</a></li>`)
          .join("")}</ul></nav>`
      )
      .join("")}
  </div>
  <div class="wrap foot-base"><p>&copy; ${C.site.year} ${esc(C.site.name)}. Template placeholder, not a real company.</p></div>
</footer>`;

const page = ({ file, title, desc, body, noindex }) => `<!doctype html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="color-scheme" content="light dark">
<meta name="theme-color" content="#f6f8f4" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0e1512" media="(prefers-color-scheme: dark)">${noindex ? '\n<meta name="robots" content="noindex">' : ""}
<link rel="canonical" href="${C.site.url}${file === "index.html" ? "" : file}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${C.site.url}${file === "index.html" ? "" : file}">
<meta property="og:image" content="${C.site.url}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(C.site.name)}: ${esc(C.site.tagline)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preload" href="assets/fonts/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="assets/site.css">
<script src="assets/theme.js"></script>
</head>
<body>
${sprite()}
${header(file)}
<main id="main">
${body}
</main>
${footer()}
<script src="content.js" defer></script>
<script src="assets/logic.js" defer></script>
<script src="assets/app.js" defer></script>
</body>
</html>
`;

const sectionHead = (tag, title, lede, cls = "") =>
  `<div class="sec-head ${cls}" data-reveal><${tag}>${esc(title)}</${tag}>${lede ? `<p class="lede">${esc(lede)}</p>` : ""}</div>`;

/* ---------- sections ---------- */
const hero = () => `
<section class="hero">
  <div class="wrap hero-in">
    <p class="badge"><span class="dot"></span>${esc(C.hero.badge)}</p>
    <h1>${esc(C.hero.title)}</h1>
    <p class="lede hero-lede">${esc(C.hero.lede)}</p>
    <div class="cta-row">
      <a class="btn btn-ink btn-lg" href="${C.hero.primary.href}">${esc(C.hero.primary.label)}</a>
      <a class="btn btn-ghost btn-lg" href="${C.hero.secondary.href}">${esc(C.hero.secondary.label)}</a>
    </div>
    <p class="fine">${esc(C.hero.fine)}</p>
  </div>
  <div class="wrap hero-mock">${heroMock()}</div>
</section>`;

const logos = () => `
<section class="logos" aria-labelledby="logos-t">
  <div class="wrap">
    <p id="logos-t" class="logos-title">${esc(C.logos.title)}</p>
    <ul class="logo-row">${C.logos.items.map((l) => `<li class="wm wm-${l.style}">${esc(l.name)}</li>`).join("")}</ul>
  </div>
</section>`;

const problem = () => `
<section class="sec" id="why">
  <div class="wrap">
    ${sectionHead("h2", C.problem.title, C.problem.lede)}
    <ul class="grid3 problems">
      ${C.problem.items
        .map((p, i) => `<li class="card" data-reveal data-d="${i}">${icon(p.icon, "tile")}<h3>${esc(p.title)}</h3><p>${esc(p.body)}</p></li>`)
        .join("")}
    </ul>
    <ul class="stats" data-reveal>
      ${C.problem.stats.map((s) => `<li><strong>${esc(s.value)}</strong><span>${esc(s.label)}</span></li>`).join("")}
    </ul>
    <p class="sample-note">${esc(C.problem.statsNote)}</p>
    <p class="callout" data-reveal>${esc(C.problem.callout)}</p>
  </div>
</section>`;

const features = () => `
<section class="sec sec-tint" id="features">
  <div class="wrap">
    ${sectionHead("h2", C.features.title, C.features.lede)}
    <ul class="grid3 feats">
      ${C.features.items
        .map(
          (f, i) => `<li class="card feat" data-reveal data-d="${i % 3}"><div class="frag" aria-hidden="true">${fragments[f.id]()}</div><div class="feat-copy">${icon(f.icon, "tile sm")}<h3>${esc(f.title)}</h3><p>${esc(f.body)}</p></div></li>`
        )
        .join("")}
    </ul>
  </div>
</section>`;

const how = () => `
<section class="sec" id="how">
  <div class="wrap">
    ${sectionHead("h2", C.how.title, C.how.lede)}
    <ol class="steps">
      ${C.how.steps.map((s, i) => `<li data-reveal data-d="${i}"><span class="step-n" aria-hidden="true">${i + 1}</span><h3>${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`).join("")}
    </ol>
  </div>
</section>`;

const integrations = () => `
<section class="sec sec-tint" id="integrations">
  <div class="wrap">
    ${sectionHead("h2", C.integrations.title, C.integrations.lede)}
    <ul class="int-grid">
      ${C.integrations.items.map((x, i) => `<li data-reveal data-d="${i % 4}">${icon(x.icon, "tile")}<div><strong>${esc(x.name)}</strong><span>${esc(x.body)}</span></div></li>`).join("")}
    </ul>
    <p class="sample-note center">${esc(C.integrations.note)}</p>
  </div>
</section>`;

const cell = (v) =>
  v === true ? `<span class="yes">${icon("check")}<span class="sr">Included</span></span>` : v === false ? `<span class="no">${icon("minus")}<span class="sr">Not included</span></span>` : esc(v);

const pricing = (tag, withHead = true) => {
  const P = C.pricing;
  return `
<section class="sec" id="pricing">
  <div class="wrap">
    ${withHead ? sectionHead(tag, P.title, P.lede) : '<h2 class="sr">Plans</h2>'}
    <div class="billing" data-billing data-cycle="monthly" role="radiogroup" aria-label="Billing period" data-reveal>
      <button type="button" role="radio" aria-checked="true" data-cycle-btn="monthly">Monthly</button>
      <button type="button" role="radio" aria-checked="false" tabindex="-1" data-cycle-btn="yearly">Yearly <small>${esc(P.yearlyNote.replace("Yearly billing, ", ""))}</small></button>
    </div>
    <ul class="plans">
      ${P.plans
        .map((pl, i) => {
          const m = L.priceFor(pl, "monthly", P.currency);
          return `<li class="plan${pl.featured ? " featured" : ""}" data-plan="${pl.id}" data-reveal data-d="${i}">
        <div class="plan-top"><h3>${esc(pl.name)}</h3>${pl.badge ? `<span class="pill ok">${esc(pl.badge)}</span>` : ""}</div>
        <p class="muted">${esc(pl.blurb)}</p>
        <p class="price"><span class="amt" data-price>${esc(m.label)}</span> <span class="per" data-per>${esc(m.per)}</span></p>
        <p class="billed" data-billed>${esc(m.billed)}</p>
        <a class="btn ${pl.featured ? "btn-accent" : "btn-ghost"} block" href="${pl.cta.href}">${esc(pl.cta.label)}</a>
        <ul class="ticks">${pl.points.map((x) => `<li>${icon("check")}${esc(x)}</li>`).join("")}</ul>
      </li>`;
        })
        .join("")}
    </ul>
    <noscript><p class="sample-note center">Yearly pricing: ${P.plans.filter((p) => p.yearly).map((p) => `${esc(p.name)} ${L.formatMoney(p.yearly, P.currency)} a year`).join(", ")}.</p></noscript>
    <div class="table-wrap" data-reveal>
      <table class="compare">
        <caption>${esc(P.compare.title)}</caption>
        <thead><tr><th scope="col"><span class="sr">Feature</span></th>${P.plans.map((p) => `<th scope="col">${esc(p.name)}</th>`).join("")}</tr></thead>
        <tbody>${P.compare.rows.map((r) => `<tr><th scope="row">${esc(r.label)}</th>${r.values.map((v) => `<td>${cell(v)}</td>`).join("")}</tr>`).join("")}</tbody>
      </table>
    </div>
  </div>
</section>`;
};

const testimonials = () => `
<section class="sec sec-tint" id="testimonials">
  <div class="wrap">
    ${sectionHead("h2", C.testimonials.title, C.testimonials.lede)}
    <ul class="grid3 quotes">
      ${C.testimonials.items
        .map(
          (q, i) => `<li class="quote" data-reveal data-d="${i}"><p class="pill sample">${esc(C.testimonials.sampleLabel)}</p><blockquote><p>${esc(q.quote)}</p></blockquote><div class="who">${icon("user", "av-ico")}<div><strong>${esc(q.who)}</strong><span>${esc(q.role)}</span></div></div></li>`
        )
        .join("")}
    </ul>
  </div>
</section>`;

const faq = (title = C.faq.title) => `
<section class="sec" id="faq">
  <div class="wrap narrow">
    ${sectionHead("h2", title, "")}
    <div class="faq" data-reveal>
      ${C.faq.items.map((f) => `<details><summary>${esc(f.q)}<span class="pm" aria-hidden="true"></span></summary><p>${esc(f.a)}</p></details>`).join("")}
    </div>
  </div>
</section>`;

const cta = () => `
<section class="sec cta" id="waitlist">
  <div class="wrap narrow">
    <div class="cta-card" data-reveal>
      <h2>${esc(C.cta.title)}</h2>
      <p class="lede">${esc(C.cta.lede)}</p>
      <form class="wl" data-waitlist novalidate>
        <div class="field">
          <label for="wl-email">${esc(C.cta.emailLabel)}</label>
          <input id="wl-email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="you@yourkitchen.com" aria-describedby="wl-email-err" required>
          <p class="err" id="wl-email-err" data-error="email"></p>
        </div>
        <div class="field">
          <label for="wl-size">${esc(C.cta.sizeLabel)}</label>
          <select id="wl-size" name="size" aria-describedby="wl-size-err" required>
            <option value="">Choose one</option>
            ${C.cta.sizes.map((s) => `<option>${esc(s)}</option>`).join("")}
          </select>
          <p class="err" id="wl-size-err" data-error="size"></p>
        </div>
        <button class="btn btn-ink btn-lg" type="submit">${esc(C.cta.button)}</button>
        <p class="status" role="status" data-status></p>
      </form>
      <div class="result" data-result hidden><pre></pre></div>
      <noscript><p class="sample-note center">The form needs JavaScript. Without it, email ${esc(C.site.email)}.</p></noscript>
      <p class="fine">${esc(C.cta.fine)}</p>
    </div>
  </div>
</section>`;

const pageHead = (title, lede) => `
<section class="page-head"><div class="wrap narrow"><h1>${esc(title)}</h1>${lede ? `<p class="lede">${esc(lede)}</p>` : ""}</div></section>`;

/* ---------- pages ---------- */
const pages = {};
const TITLE = (t) => `${t} | ${C.site.name}`;

pages["index.html"] = page({
  file: "index.html",
  title: `${C.site.name}: ${C.site.tagline}`,
  desc: C.site.description,
  body: [hero(), logos(), problem(), features(), how(), integrations(), pricing("h2"), testimonials(), faq(), cta()].join("\n"),
});

pages["pricing.html"] = page({
  file: "pricing.html",
  title: TITLE("Pricing"),
  desc: `${C.pricing.title}. ${C.pricing.lede}`,
  body: [pageHead("Pricing", C.pricing.lede), pricing("h2", false), faq("Pricing questions"), cta()].join("\n"),
});

pages["changelog.html"] = page({
  file: "changelog.html",
  title: TITLE("Changelog"),
  desc: C.changelog.lede,
  body:
    pageHead(C.changelog.title, C.changelog.lede) +
    `\n<section class="sec tight"><div class="wrap narrow"><ol class="log">${C.changelog.entries
      .map(
        (e) => `<li data-reveal><div class="log-meta"><span class="ver">${esc(e.version)}</span><time datetime="${esc(e.date)}">${esc(e.date)}</time><span class="pill ${e.tag === "Fix" ? "warn" : "ok"}">${esc(e.tag)}</span></div><div><h2>${esc(e.title)}</h2><ul>${e.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></div></li>`
      )
      .join("")}</ol></div></section>`,
});

const legal = (key) => {
  const d = C.legal[key];
  return page({
    file: `${key}.html`,
    title: TITLE(d.title),
    desc: C.legal.banner,
    noindex: true,
    body:
      pageHead(d.title, d.updated) +
      `\n<section class="sec tight"><div class="wrap narrow prose"><p class="notice" role="note">${esc(C.legal.banner)}</p>${d.sections
        .map((s) => `<h2>${esc(s.h)}</h2><p>${esc(s.p)}</p>`)
        .join("")}</div></section>`,
  });
};
pages["privacy.html"] = legal("privacy");
pages["terms.html"] = legal("terms");

pages["404.html"] = page({
  file: "404.html",
  title: TITLE("Page not found"),
  desc: C.notFound.body,
  noindex: true,
  body: `<section class="page-head nf"><div class="wrap narrow"><p class="nf-code" aria-hidden="true">404</p><h1>${esc(C.notFound.title)}</h1><p class="lede">${esc(C.notFound.body)}</p><p><a class="btn btn-ink btn-lg" href="${C.notFound.cta.href}">${esc(C.notFound.cta.label)}</a></p></div></section>`,
});

/* ---------- write or check ---------- */
pages["_headers"] = HEADERS;
const check = process.argv.includes("--check");
let stale = 0;
for (const [name, html] of Object.entries(pages)) {
  const p = path.join(ROOT, name);
  if (check) {
    const cur = fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
    if (cur !== html) { console.error("stale: " + name + " (run npm run build)"); stale++; }
  } else fs.writeFileSync(p, html);
}
if (check) process.exit(stale ? 1 : 0);
console.log("built " + Object.keys(pages).join(", "));
