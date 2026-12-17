import { addMoney, scaleMoney, type Money } from "@/lib/currency";

/* ---------------------------------------------------------------------------
   CHRISTMAS OFFER 2026 — PROJECT KI 06 ONLY (Mario, 17 Dec 2026).

     1 hookah    5% off
     2 hookahs   20% off the second            (10% each, on average)
     3 hookahs   15% off all three
     4 and up    the first three as above, every further one at full price

   Until 31 December, midnight in Kyiv (UTC+2 in winter). The window is the
   switch: nothing has to be pushed on the night, and outside it every function
   here is a no-op. DELETE THIS FILE AND ITS CALLERS IN JANUARY
   (grep -ri "christmas").

   NOTHING STACKS. Every KI 06 in the bag — the fourth one included — is
   outside gift codes, vouchers and the rank discount while the offer runs
   (`discountable` in lib/pricing and CartContext), the same way a set is.

   PRICED PER UNIT, SO THE LINES STAY HONEST. Two hookahs are stored as two at
   the average price, three at 85%: both divide exactly in cents and in whole
   hryvnia at today's price. A fourth is its own line at full price, rather
   than an average that would not divide. Monobank, the fiscal receipt and the
   order email then need to know nothing about an offer.

   NOT Black On Black (a set has its own price) and NEVER WHOLESALE (partners
   price from their own books, which never come through here).
--------------------------------------------------------------------------- */

export const CHRISTMAS_SLUG = "incoming-hookah";
export const CHRISTMAS_START = Date.UTC(2026, 11, 17, 0, 0, 0);
export const CHRISTMAS_END = Date.UTC(2026, 11, 31, 22, 0, 0); // 1 Jan 2027, 00:00 Kyiv
/** The most hookahs one order can have at the offer price. */
export const CHRISTMAS_MAX = 3;

/** Average share of the price taken off each hookah, by how many are bought. */
const RATE: Record<1 | 2 | 3, number> = { 1: 0.05, 2: 0.1, 3: 0.15 };

export function christmasActive(now: number = Date.now()): boolean {
  return now >= CHRISTMAS_START && now < CHRISTMAS_END;
}

export function onChristmasOffer(slug: string, now: number = Date.now()): boolean {
  return slug === CHRISTMAS_SLUG && christmasActive(now);
}

/** `qty` hookahs as one or two priced lines. `unit` is the full price of one. */
export function christmasLines(unit: Money, qty: number): { qty: number; unit: Money }[] {
  if (qty < 1) return [];
  const n = Math.min(qty, CHRISTMAS_MAX) as 1 | 2 | 3;
  const k = 1 - RATE[n];
  const reduced = { eur: Math.round(unit.eur * k * 100) / 100, uah: Math.round(unit.uah * k) };
  const out = [{ qty: n as number, unit: reduced }];
  if (qty > n) out.push({ qty: qty - n, unit });
  return out;
}

/** What `qty` hookahs cost with the offer. */
export function christmasTotal(unit: Money, qty: number): Money {
  const sum = christmasLines(unit, qty).reduce<Money>((s, l) => addMoney(s, scaleMoney(l.unit, l.qty)), { eur: 0, uah: 0 });
  return { eur: Math.round(sum.eur * 100) / 100, uah: Math.round(sum.uah) };
}

/** Whole days left, counting today — "3" from the 29th, "1" on the 31st, 0 once over. */
export function christmasDaysLeft(now: number = Date.now()): number {
  return christmasActive(now) ? Math.ceil((CHRISTMAS_END - now) / 86_400_000) : 0;
}
