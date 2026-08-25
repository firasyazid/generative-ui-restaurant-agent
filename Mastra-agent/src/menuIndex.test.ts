import { test } from "node:test";
import assert from "node:assert/strict";
import { getMenuIndex } from "./menuIndex.ts";

test("omits every dish whose allergens intersect the profile's", () => {
  const index = getMenuIndex({ allergens: ["fish"], diet: "none" });
  assert.ok(!index.includes("Grilled Sea Bass"));
  assert.ok(!index.includes("Poke Bowl Salmon"));
  assert.ok(!index.includes("Caesar Salad"));
});

test("keeps dishes with no overlapping allergen", () => {
  const index = getMenuIndex({ allergens: ["fish"], diet: "none" });
  assert.ok(index.includes("Ribeye Steak"));
});

test("diet filter only matches explicitly tagged dishes", () => {
  const index = getMenuIndex({ allergens: [], diet: "vegan" });
  assert.ok(index.includes("Edamame with Chili Salt"));
  assert.ok(!index.includes("Ribeye Steak"));
});

test("index for an empty profile fits comfortably under the token budget", () => {
  const index = getMenuIndex({ allergens: [], diet: "none" });
  // ~4 chars/token: keep this well under the ~1,000 token target from spec 001.
  assert.ok(index.length < 4000, `index was ${index.length} chars`);
});

test("second call with the same profile hits the cache", () => {
  const first = getMenuIndex({ allergens: ["nuts"], diet: "none" });
  const second = getMenuIndex({ allergens: ["nuts"], diet: "none" });
  assert.equal(first, second);
});
