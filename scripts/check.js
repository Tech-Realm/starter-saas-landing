#!/usr/bin/env node
/* Dependency-free site checker. Run with `npm test` (or `node scripts/check.js`). Exits 1 on any problem. */
"use strict";
const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const problems = [];
const bad = (file, msg) => problems.push(file + ": " + msg);
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const exists = (f) => fs.existsSync(path.join(ROOT, f));

const htmlFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith(".html")).sort();
const need = ["index.html", "pricing.html", "changelog.html", "privacy.html", "terms.html", "404.html", "content.js",
  "favicon.svg", "og.png", "robots.txt", "_headers", "assets/site.css", "assets/app.js", "assets/logic.js", "assets/theme.js"];
need.forEach((f) => { if (!exists(f)) bad(f, "missing"); });

const ids = {};
htmlFiles.forEach((f) => { ids[f] = new Set([...read(f).matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])); });

const isExternal = (u) => /^(https?:)?\/\//i.test(u);
const attrs = (html, tag, attr) => {
  const src = tag === "link" ? html.replace(/<link\b[^>]*rel="canonical"[^>]*>/g, "") : html; /* canonical is a label, not a request */
  return [...src.matchAll(new RegExp("<" + tag + "\\b[^>]*?\\s" + attr + "=\"([^\"]*)\"", "gi"))].map((m) => m[1]);
};

for (const f of htmlFiles) {
  const html = read(f);

  /* CSP meta, strict */
  const csp = (html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)"/) || [])[1];
  if (!csp) bad(f, "no Content-Security-Policy meta");
  else {
    if (!/script-src 'self'(;|$)/.test(csp)) bad(f, "CSP script-src must be 'self' only");
    if (/unsafe-inline|unsafe-eval/.test(csp)) bad(f, "CSP allows unsafe-inline or unsafe-eval");
    if (/https?:/.test(csp)) bad(f, "CSP names an external origin");
  }

  /* no inline scripts, handlers or style attributes */
  for (const m of html.matchAll(/<script\b([^>]*)>/gi)) if (!/\ssrc="/.test(m[1])) bad(f, "inline <script>");
  if (/\son[a-z]+\s*=\s*["']/i.test(html.replace(/<pre[\s\S]*?<\/pre>/g, ""))) bad(f, "inline event handler");
  if (/<[a-z][^>]*\sstyle=/i.test(html)) bad(f, "inline style attribute");
  if (/<style\b/i.test(html)) bad(f, "<style> block");

  /* no external requests: every loaded resource is local */
  for (const [tag, attr] of [["script", "src"], ["link", "href"], ["img", "src"], ["source", "src"], ["iframe", "src"], ["form", "action"]])
    attrs(html, tag, attr).forEach((u) => { if (isExternal(u)) bad(f, "external " + tag + " " + u); });
  if (/url\(\s*["']?https?:/i.test(html)) bad(f, "external url()");

  /* links and assets resolve */
  const refs = [...attrs(html, "a", "href"), ...attrs(html, "link", "href"), ...attrs(html, "script", "src"), ...attrs(html, "img", "src")];
  for (const u of refs) {
    if (!u || isExternal(u) || /^(mailto|tel):/.test(u)) continue;
    const [p, hash] = u.split("#");
    const file = p.split("?")[0] || f;
    if (!exists(file)) { bad(f, "broken link " + u); continue; }
    if (hash && file.endsWith(".html") && ids[file] && !ids[file].has(hash)) bad(f, "missing anchor " + u);
  }
  for (const u of attrs(html, "use", "href")) if (u.startsWith("#") && !ids[f].has(u.slice(1))) bad(f, "missing sprite symbol " + u);
  for (const u of attrs(html, "a", "href")) if (u.startsWith("/") && !u.startsWith("//")) bad(f, "root-relative link " + u);
  for (const m of html.matchAll(/(?:aria-controls|aria-describedby|for)="([^"]+)"/g)) if (!ids[f].has(m[1])) bad(f, "dangling reference to id " + m[1]);

  /* images: alt + width + height */
  for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
    if (!/\salt="/.test(m[0])) bad(f, "img without alt");
    if (!/\swidth="\d+"/.test(m[0]) || !/\sheight="\d+"/.test(m[0])) bad(f, "img without width/height");
  }

  /* one h1, headings never skip a level going down the page */
  const hs = [...html.matchAll(/<h([1-6])\b/g)].map((m) => +m[1]);
  if (hs.filter((n) => n === 1).length !== 1) bad(f, "needs exactly one h1");
  hs.forEach((n, i) => { if (i === 0 ? n !== 1 : n > hs[i - 1] + 1) bad(f, "heading order: h" + (hs[i - 1] || 0) + " then h" + n); });

  if (!/<html lang="/.test(html)) bad(f, "no html lang");
  if (!/<title>[^<]+<\/title>/.test(html)) bad(f, "no title");
  if (!/name="description"/.test(html)) bad(f, "no meta description");
  /* every form field has a label */
  for (const m of html.matchAll(/<(?:input|select|textarea)\b[^>]*\sid="([^"]+)"/g)) if (!html.includes('for="' + m[1] + '"')) bad(f, "field without label: " + m[1]);
}

/* css: local urls only, resolves */
const css = read("assets/site.css");
for (const m of css.matchAll(/url\(\s*["']?([^"')]+)/g)) {
  if (isExternal(m[1])) bad("assets/site.css", "external url " + m[1]);
  else if (!exists(path.join("assets", m[1]))) bad("assets/site.css", "missing asset " + m[1]);
}
if (!/prefers-reduced-motion: reduce/.test(css)) bad("assets/site.css", "no reduced-motion block");

/* JS: nothing that talks to the network by default */
["assets/app.js", "assets/logic.js", "assets/theme.js"].forEach((f) => {
  const code = read(f).replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
  if (/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|importScripts/.test(code)) bad(f, "makes a network call outside a comment");
});

/* _headers carries the same CSP as the pages */
if (exists("_headers")) {
  const h = read("_headers");
  const metaCsp = (read("index.html").match(/Content-Security-Policy" content="([^"]+)"/) || [])[1];
  if (!metaCsp || !h.includes(metaCsp)) bad("_headers", "CSP differs from the meta tag");
  ["X-Content-Type-Options: nosniff", "Referrer-Policy: strict-origin-when-cross-origin", "X-Frame-Options: DENY", "Permissions-Policy:"].forEach((x) => { if (!h.includes(x)) bad("_headers", "missing " + x); });
}

/* weight budget (bytes on the wire are smaller; this is raw size of the first load) */
const sz = (f) => (exists(f) ? fs.statSync(path.join(ROOT, f)).size : 0);
const firstLoad = ["index.html", "content.js", "favicon.svg", "assets/site.css", "assets/app.js", "assets/logic.js", "assets/theme.js", "assets/fonts/bricolage-grotesque.woff2", "assets/fonts/geist.woff2"].reduce((a, f) => a + sz(f), 0);
if (firstLoad > 300 * 1024) bad("budget", "first load " + firstLoad + " bytes is over 300 KB");
if (sz("og.png") > 150 * 1024) bad("og.png", "over 150 KB");

/* the reference this design was studied from must not appear anywhere in the repo (patterns stored encoded) */
const banned = ["ZG9sZXNz", "ZG8gbGVzcyB3b3Jr"].map((b) => Buffer.from(b, "base64").toString());
const skip = new Set([".git", "node_modules", "docs"]);
const binary = /\.(png|woff2?|jpe?g|webp|ico)$/i;
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full);
    else if (!binary.test(e.name)) {
      const t = fs.readFileSync(full, "utf8").toLowerCase();
      banned.forEach((w) => { if (t.includes(w)) bad(path.relative(ROOT, full), "contains a banned reference name"); });
    }
  }
})(ROOT);

if (problems.length) {
  console.error("check failed:\n - " + problems.join("\n - "));
  process.exit(1);
}
console.log("check ok: " + htmlFiles.length + " pages, first load " + (firstLoad / 1024).toFixed(0) + " KB raw");
