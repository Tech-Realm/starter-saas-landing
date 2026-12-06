"use strict";
const test = require("node:test");
const assert = require("node:assert");
const C = require("../content.js");

test("every comparison row has one value per plan", () => {
  C.pricing.compare.rows.forEach((r) => assert.strictEqual(r.values.length, C.pricing.plans.length, r.label));
});

test("exactly one plan is featured and plan ids are unique", () => {
  assert.strictEqual(C.pricing.plans.filter((p) => p.featured).length, 1);
  assert.strictEqual(new Set(C.pricing.plans.map((p) => p.id)).size, C.pricing.plans.length);
});

test("every feature has a mock fragment id the build knows", () => {
  const known = ["prep", "par", "orders", "waste", "cost", "team"];
  C.features.items.forEach((f) => assert.ok(known.includes(f.id), f.id));
});

test("changelog is newest first", () => {
  const d = C.changelog.entries.map((e) => e.date);
  assert.deepStrictEqual([...d].sort().reverse(), d);
});
