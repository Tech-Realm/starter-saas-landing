"use strict";
const test = require("node:test");
const assert = require("node:assert");
const L = require("../assets/logic.js");
const C = require("../content.js");

const kitchen = C.pricing.plans.find((p) => p.id === "kitchen");
const free = C.pricing.plans.find((p) => p.id === "pantry");

test("monthly price is shown as is", () => {
  const p = L.priceFor(kitchen, "monthly", "$");
  assert.strictEqual(p.label, "$29");
  assert.strictEqual(p.per, "/ month");
  assert.strictEqual(p.billed, "Billed monthly");
});

test("yearly price is the per-month equivalent with the yearly total underneath", () => {
  const p = L.priceFor(kitchen, "yearly", "$");
  assert.strictEqual(p.amount, 24.17);
  assert.strictEqual(p.label, "$24.17");
  assert.strictEqual(p.billed, "$290 billed yearly");
});

test("a free plan stays free in both cycles", () => {
  ["monthly", "yearly"].forEach((c) => {
    const p = L.priceFor(free, c, "$");
    assert.strictEqual(p.free, true);
    assert.strictEqual(p.label, "Free");
    assert.strictEqual(p.per, "");
  });
});

test("savings: yearly 290 against 12 x 29 is 17 percent; free plans save nothing", () => {
  assert.strictEqual(L.savingsPct(kitchen), 17);
  assert.strictEqual(L.savingsPct(free), 0);
  assert.strictEqual(L.savingsPct({ monthly: 10, yearly: 130 }), 0);
});

test("every paid plan is cheaper per month on yearly billing", () => {
  C.pricing.plans.filter((p) => p.monthly).forEach((p) => {
    assert.ok(L.priceFor(p, "yearly").amount < L.priceFor(p, "monthly").amount, p.id);
  });
});

test("formatMoney drops .00 and keeps cents", () => {
  assert.strictEqual(L.formatMoney(79, "$"), "$79");
  assert.strictEqual(L.formatMoney(24.1666, "$"), "$24.17");
  assert.strictEqual(L.formatMoney(5, "EUR "), "EUR 5");
});

test("sign-up: valid input produces a normalised payload", () => {
  const r = L.validateSignup({ email: "  Chef@Example.COM ", size: "2 to 5" }, C.cta.sizes);
  assert.strictEqual(r.ok, true);
  assert.deepStrictEqual(r.payload, { email: "chef@example.com", kitchens: "2 to 5", source: "landing-waitlist" });
});

test("sign-up: empty form reports both fields and no payload", () => {
  const r = L.validateSignup({ email: "", size: "" }, C.cta.sizes);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.email && r.errors.size);
  assert.strictEqual(r.payload, null);
});

test("sign-up: rejects malformed emails", () => {
  ["plain", "a@b", "a@b.c", "@x.com", "a b@c.com", "a@@c.com"].forEach((email) => {
    assert.ok(L.validateSignup({ email, size: "1" }, C.cta.sizes).errors.email, email);
  });
});

test("sign-up: rejects a size that is not in the list, accepts the listed ones", () => {
  assert.ok(L.validateSignup({ email: "a@b.co", size: "99" }, C.cta.sizes).errors.size);
  C.cta.sizes.forEach((s) => assert.ok(L.validateSignup({ email: "a@b.co", size: s }, C.cta.sizes).ok));
});

test("sign-up: tolerates missing values object", () => {
  assert.strictEqual(L.validateSignup(undefined, C.cta.sizes).ok, false);
});
