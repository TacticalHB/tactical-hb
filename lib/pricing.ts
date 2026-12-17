import { products, isPurchasable, addonAvailable } from "@/lib/products";
import { materialUpcharge, materialWeightG } from "@/lib/hmd-options";
import { timerUpcharge, timerWeightG } from "@/lib/windcover-options";
import { addMoney, money, scaleMoney, subtractMoney, type Money } from "@/lib/currency";
import { bundleFor, type Bundle, type BundleItem } from "@/lib/bundle";
import { CHRISTMAS_SLUG, christmasLines, onChristmasOffer } from "@/lib/christmas";
import type { Dims } from "@/lib/parcel";
import { isSet, setAvailable, splitSetPrice, componentWeightG } from "@/lib/sets";

/* ---------------------------------------------------------------------------
   Authoritative cart pricing, computed on the server from the catalogue.

   The browser says WHAT is being bought — slug, quantity, options. It never
   says how much that costs. Every amount that matters (a voucher's minimum
   order, and shortly the sum sent to Monobank) is derived here, so a caller
   editing the price in devtools changes nothing.

   Mirrors linePrice() in CartContext, which exists for instant display. This
   one is the source of truth; that one is a preview.
--------------------------------------------------------------------------- */

export type PricedLineInput = {
  slug: string;
  qty: number;
  options?: { variant?: string; lid?: boolean; rubber?: boolean; timer?: boolean };
};

export type PricedLine = {
  slug: string;
  qty: number;
  name: string;
  unit: Money;
  total: Money;
  /** Per-unit packed weight in grams, add-ons included — drives shipping. */
  weightG: number;
  dims: Dims;
  /** The options this line was actually priced with, after validation: an
      unrecognised variant is null, and add-on flags are false on anything that
      cannot take them. Echoed back because the caller has to record WHAT was
      bought, not only what it cost — the persisted order line is the only
      place the chosen finish and add-ons survive, and stock is decremented
      from it. Trusting the raw request here instead would let a caller name a
      variant it never paid for. */
  options: { variant: string | null; lid: boolean; rubber: boolean; timer: boolean };
  /** Set only: the set this part was sold in (lib/sets). Its unit is the part's
      share of the set price, not its catalogue price. */
  set?: { slug: string; name: string };
};

export type PricedCart = {
  lines: PricedLine[];
  /**
   * What the goods actually cost — THE FULL-SETUP SAVING IS ALREADY OFF.
   *
   * Deliberately the reduced figure rather than an extra field the callers
   * have to remember to subtract. Every server path that touches money reaches
   * it through here — the invoice route, the voucher check, the shipping
   * quote, the customs value, the abandoned-cart mail — and a saving that had
   * to be applied by hand in six places is a saving that will be missed in
   * one. Anything that needs the pre-saving number reads `subtotalFull`.
   */
  subtotal: Money;
  /** The same basket before the setup was recognised — the "Was" figure. */
  subtotalFull: Money;
  /** Null unless a bowl, a device and a cover are all present. */
  bundle: Bundle | null;
  /**
   * The part of `subtotal` a gift code, voucher or rank discount may be taken
   * from — everything except sets and, while the Christmas offer runs, the
   * hookahs on it (lib/christmas): their price already is the reduction
   * (Mario, 13 Nov 2026). Equal to `subtotal` when the basket holds no set.
   */
  discountable: Money;
};

/** Quantities a real order can contain. Anything else is a mistake or an attack. */
const MAX_QTY = 99;
const MAX_LINES = 50;

export function priceCart(input: unknown, locale = "en", now: number = Date.now()): PricedCart {
  const uk = locale === "uk";
  const raw: PricedLineInput[] = Array.isArray(input) ? (input as PricedLineInput[]).slice(0, MAX_LINES) : [];

  const lines: PricedLine[] = [];
  /* Category travels alongside the priced line purely for the setup rule; it
     is not on PricedLine because nothing else needs it and the persisted order
     line should not grow a field it never reads. */
  const bundleItems: BundleItem[] = [];
  /* CHRISTMAS OFFER (lib/christmas; until 31 Dec 2026). The price depends on
     how many hookahs are in the WHOLE bag, so they are counted across every
     line first and priced once, where the first one appears — a request that
     splits six into two lines of three still gets the offer on three. */
  const offerOn = onChristmasOffer(CHRISTMAS_SLUG, now);
  const offerQty = offerOn
    ? Math.min(MAX_QTY, raw.reduce((n, l) => {
        const q = l?.slug === CHRISTMAS_SLUG ? Math.floor(Number(l.qty)) : 0;
        return n + (Number.isFinite(q) && q > 0 ? q : 0);
      }, 0))
    : 0;
  let offerPriced = false;
  let offerTotal = money(0, 0);
  for (const l of raw) {
    const product = products.find((p) => p.slug === l?.slug);
    // Unknown slug: drop the line rather than price it at zero.
    if (!product) continue;

    /* A LISTING THAT CANNOT BE SOLD IS NOT BUYABLE, AND THIS IS WHERE THAT IS
       TRUE — withheld, awaiting delivery, or sold out alike. The
       PDP renders no button for it, but the button was never the gate: every
       amount this shop charges comes through here, so dropping the line here
       is what makes a hand-made request for it come to nothing. Its price is
       zero because it has no price yet, and a zero that reached a basket would
       be a free order rather than a refused one. */
    if (!isPurchasable(product)) continue;

    const qty = Math.floor(Number(l.qty));
    if (!Number.isFinite(qty) || qty < 1) continue;
    const safeQty = Math.min(qty, MAX_QTY);

    /* A SET BECOMES ITS PARTS HERE (lib/sets). Each part is a normal line —
       stock, receipt, parcel and basket need nothing new — priced at its
       share of the set price and tagged with the set. Sold only when every
       part can be; never part of the full-setup saving below. */
    if (isSet(product)) {
      if (!setAvailable(product)) continue;
      const setName = uk ? product.nameUk : product.nameEn;
      for (const share of splitSetPrice(product)) {
        const it = share.item;
        const isHmd = share.product.category === "hmd";
        const isCover = share.product.category === "windcover";
        const partQty = safeQty * it.qty;
        lines.push({
          slug: share.product.slug,
          qty: partQty,
          name: uk ? share.product.nameUk : share.product.nameEn,
          unit: share.unit,
          total: scaleMoney(share.unit, partQty),
          weightG: componentWeightG(it),
          dims: share.product.dims,
          options: {
            variant: it.variant ?? null,
            lid: isHmd && !!it.lid,
            rubber: isHmd && !!it.rubber,
            timer: isCover && !!it.timer,
          },
          set: { slug: product.slug, name: setName },
        });
      }
      continue;
    }

    if (offerOn && product.slug === CHRISTMAS_SLUG) {
      if (offerPriced) continue;
      offerPriced = true;
      for (const part of christmasLines(money(product.price, product.priceUah), offerQty)) {
        const total = scaleMoney(part.unit, part.qty);
        offerTotal = addMoney(offerTotal, total);
        lines.push({
          slug: product.slug,
          qty: part.qty,
          name: uk ? product.nameUk : product.nameEn,
          unit: part.unit,
          total,
          weightG: product.weightG,
          dims: product.dims,
          options: { variant: null, lid: false, rubber: false, timer: false },
        });
      }
      continue;
    }

    const variant = l.options?.variant
      ? product.variants?.find((v) => v.name === l.options!.variant)
      : undefined;

    let unit = money(variant?.price ?? product.price, variant?.priceUah ?? product.priceUah);
    let weightG = product.weightG;
    // Add-ons are per-family; ignore stray flags on anything else. A `timer` on
    // an HMD or a `lid` on a wind cover is priced at nothing and recorded as
    // absent, so a crafted request cannot conjure an upcharge or a discount.
    /* AND AN ADD-ON THAT CANNOT BE SENT IS NOT AN ADD-ON. The tick box is
       disabled and the defaults are off, but neither is the gate: a request
       can arrive with any flags at all, and charging for a lid that is still
       on a lorry would sell it. Cleared here, so the line is priced and
       recorded as the device alone — which is exactly what would ship. */
    const material = product.category === "hmd"
      ? {
          lid: !!l.options?.lid && addonAvailable("lid"),
          rubber: !!l.options?.rubber && addonAvailable("rubber"),
        }
      : { lid: false, rubber: false };
    if (product.category === "hmd") {
      unit = addMoney(unit, materialUpcharge(material));
      weightG += materialWeightG(material);
    }
    // The timer belongs to the wind covers, which are their own category now
    // rather than tagged accessories.
    const isWindcover = product.category === "windcover";
    const windcover = { timer: isWindcover && !!l.options?.timer };
    if (isWindcover) {
      unit = addMoney(unit, timerUpcharge(windcover));
      weightG += timerWeightG(windcover);
    }

    lines.push({
      slug: product.slug,
      qty: safeQty,
      name: uk ? product.nameUk : product.nameEn,
      unit,
      total: scaleMoney(unit, safeQty),
      weightG,
      dims: product.dims,
      // `variant?.name`, not the requested string: an unknown variant was not
      // priced, so it must not be recorded as sold either.
      options: { variant: variant?.name ?? null, lid: material.lid, rubber: material.rubber, timer: windcover.timer },
    });
    bundleItems.push({ category: product.category, unit });
  }

  const subtotalFull = lines.reduce<Money>((s, l) => addMoney(s, l.total), money(0, 0));

  /* THE SAVING IS SERVER-SIDE AND IS NEVER READ FROM THE REQUEST. The browser
     says what is in the basket; whether that is a full setup, and what it is
     therefore worth, is decided here from the catalogue. A caller claiming a
     bundle it does not have gets priced as if it had not. */
  const bundle = bundleFor(bundleItems);
  const subtotal = bundle ? subtractMoney(subtotalFull, bundle.saved) : subtotalFull;
  const setTotal = lines.filter((l) => l.set).reduce<Money>((s, l) => addMoney(s, l.total), money(0, 0));
  const discountable = subtractMoney(subtotal, addMoney(setTotal, offerTotal));

  return { lines, subtotal, subtotalFull, bundle, discountable };
}
