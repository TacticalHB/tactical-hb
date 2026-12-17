import { test } from "node:test";
import assert from "node:assert/strict";
import { CHRISTMAS_END, CHRISTMAS_START, christmasActive, christmasDaysLeft, christmasTotal } from "@/lib/christmas";
import { priceCart } from "@/lib/pricing";

/* Project KI 06, until 31 Dec 2026: one −5%, the second −20%, three −15%,
   a fourth at full price, nothing on top (Mario, 17 Dec 2026). */
const ON = CHRISTMAS_START + 3_600_000;
const r2 = (n: number) => Math.round(n * 100) / 100;
const bag = (qty: number, now = ON) => priceCart([{ slug: "incoming-hookah", qty }], "uk", now);

test("the four prices Mario agreed", () => {
  for (const [qty, eur, uah] of [[1, 254.6, 10621], [2, 482.4, 20124], [3, 683.4, 28509], [4, 951.4, 39689]] as const) {
    const p = bag(qty);
    assert.equal(r2(p.subtotal.eur), eur, `${qty} eur`);
    assert.equal(p.subtotal.uah, uah, `${qty} uah`);
    assert.deepEqual(christmasTotal({ eur: 268, uah: 11180 }, qty), { eur, uah });
    // Every stored unit price is a real amount of money: whole hryvnia, whole cents.
    for (const l of p.lines) {
      assert.ok(Number.isInteger(l.unit.uah));
      assert.equal(r2(l.unit.eur), l.unit.eur);
    }
    assert.equal(p.lines.reduce((n, l) => n + l.qty, 0), qty);
  }
});

test("splitting the hookahs over several lines buys nothing extra", () => {
  const split = priceCart([{ slug: "incoming-hookah", qty: 3 }, { slug: "incoming-hookah", qty: 3 }], "uk", ON);
  assert.equal(split.subtotal.uah, bag(6).subtotal.uah);
  assert.equal(split.subtotal.uah, 28509 + 3 * 11180);
});

test("no code or rank discount can come off a hookah on the offer", () => {
  assert.deepEqual(bag(4).discountable, { eur: 0, uah: 0 });
  const mixed = priceCart([{ slug: "incoming-hookah", qty: 1 }, { slug: "bowl-killer", qty: 1 }], "uk", ON);
  assert.equal(mixed.discountable.uah, 430);
});

test("ends at midnight in Kyiv on 31 December, by itself", () => {
  assert.ok(christmasActive(CHRISTMAS_END - 1));
  assert.ok(!christmasActive(CHRISTMAS_END));
  assert.equal(bag(3, CHRISTMAS_END).subtotal.uah, 33540);
  assert.equal(bag(1, CHRISTMAS_END).discountable.uah, 11180);
  assert.equal(christmasDaysLeft(Date.UTC(2026, 11, 29, 9)), 3);
  assert.equal(christmasDaysLeft(CHRISTMAS_END - 1), 1);
  assert.equal(christmasDaysLeft(CHRISTMAS_END), 0);
});

test("Black On Black keeps its own price", () => {
  const p = priceCart([{ slug: "black-on-black", qty: 1 }, { slug: "incoming-hookah", qty: 1 }], "uk", ON);
  assert.equal(p.subtotal.uah, 11961 + 10621);
});
