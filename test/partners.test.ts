import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { PARTNERS_LIVE, PUBLIC_PARTNERS, partnerHref, partnersByCountry } from "@/lib/partners";

/* The public partner list (/partners). Built 19 Dec 2026 with placeholders,
   to go live a few days later once Mario sends the real partners. */

test("never launch with placeholder partners", () => {
  if (PARTNERS_LIVE) {
    assert.deepEqual(PUBLIC_PARTNERS.filter((p) => p.placeholder), []);
    for (const p of PUBLIC_PARTNERS) assert.ok(p.url, `${p.name} has no link`);
  }
});

test("every country has a flag file", () => {
  for (const c of partnersByCountry()) {
    assert.ok(existsSync(`public/flags/${c.code}.svg`), `missing public/flags/${c.code}.svg`);
  }
});

test("grouping keeps first-seen country order and puts two partners under one flag", () => {
  const g = partnersByCountry([
    { name: "A", country: "de", kind: "shop", url: null },
    { name: "B", country: "pl", kind: "shop", url: null },
    { name: "C", country: "DE", kind: "lounge", url: null },
  ]);
  assert.deepEqual(g.map((c) => c.code), ["de", "pl"]);
  assert.deepEqual(g[0].partners.map((p) => p.name), ["A", "C"]);
});

test("outbound links are tagged, highlighted only when asked, and never javascript:", () => {
  assert.equal(
    partnerHref({ url: "https://shop.example/brands/tactical-hb" }),
    "https://shop.example/brands/tactical-hb?utm_source=tactical-hb&utm_medium=referral&utm_campaign=partners",
  );
  assert.equal(
    partnerHref({ url: "https://shop.example/hookahs?page=2", highlight: true }),
    "https://shop.example/hookahs?page=2&utm_source=tactical-hb&utm_medium=referral&utm_campaign=partners#:~:text=Tactical%20HB",
  );
  // An existing #section wins over the highlight.
  assert.equal(
    partnerHref({ url: "https://shop.example/brands#tactical", highlight: true }),
    "https://shop.example/brands?utm_source=tactical-hb&utm_medium=referral&utm_campaign=partners#tactical",
  );
  assert.equal(partnerHref({ url: null }), null);
  assert.equal(partnerHref({ url: "javascript:alert(1)" }), null);
  assert.equal(partnerHref({ url: "not a url" }), null);
});
