"use client";

import Price from "@/components/Price";
import { scaleMoney, type Money } from "@/lib/currency";
import { christmasTotal } from "@/lib/christmas";
import { christmasCopy } from "./copy";
import { X, hand, isDrawn } from "./style";
import { useChristmasDaysLeft } from "./useChristmas";

/* One, two or three Project KI 06 — the offer as a choice on its own page
   (lib/christmas). Radio buttons underneath, so a keyboard and a screen reader
   get a plain group of three. */
export default function OfferPicker({ unit, qty, onQty, locale }: { unit: Money; qty: number; onQty: (n: number) => void; locale: string }) {
  const L = christmasCopy(locale);
  const days = useChristmasDaysLeft();
  const rows = [
    { n: 1, off: "−5%", note: "" },
    { n: 2, off: "−20%", note: L.second },
    { n: 3, off: "−15%", note: L.three },
  ];
  return (
    <fieldset className="mt-5">
      <legend className="text-[15px] font-medium mb-3" style={{ color: "#111" }}>{L.howMany}</legend>
      <div className="flex flex-col gap-2.5">
        {rows.map((r) => {
          const on = qty === r.n;
          const total = christmasTotal(unit, r.n);
          return (
            <label
              key={r.n}
              className="relative flex items-center gap-4 rounded-2xl px-4 py-3 cursor-pointer transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
              style={{ border: `1.5px solid ${on ? X.red : "#dcdcde"}`, background: on ? "#FFF5F3" : "#fff", outlineColor: X.red }}
            >
              <input type="radio" name="christmas-qty" value={r.n} checked={on} onChange={() => onQty(r.n)} className="sr-only" />
              <span className="text-[26px] font-semibold tabular-nums w-5 text-center" style={{ color: on ? X.red : "#111" }}>{r.n}</span>
              <span className="flex-1 min-w-0">
                <span dir="ltr" className={`${hand(locale)} block ${isDrawn(locale) ? "text-[32px]" : "text-[22px]"} leading-none`} style={{ color: X.red }}>{r.off}</span>
                {r.note && <span className="block text-[13px] mt-0.5" style={{ color: "#5f5f62" }}>{r.note}</span>}
              </span>
              <span className="text-end shrink-0">
                <span className="block text-[13px] line-through" style={{ color: "#707072" }}><Price money={scaleMoney(unit, r.n)} locale={locale} /></span>
                <span className="block text-[18px] font-semibold" style={{ color: "#111" }}><Price money={total} locale={locale} /></span>
                {r.n > 1 && (
                  <span className="block text-[12px]" style={{ color: "#5f5f62" }}>
                    <Price money={scaleMoney(total, 1 / r.n)} locale={locale} /> {L.each}
                  </span>
                )}
              </span>
              {r.n === 3 && (
                <span className="absolute -top-2.5 end-4 px-2 py-0.5 rounded-full text-[11px] font-semibold" style={{ background: X.gold, color: X.ink }}>{L.best}</span>
              )}
            </label>
          );
        })}
      </div>
      <p className="text-[13px] mt-3 font-semibold" style={{ color: X.red }}>{days === 1 ? L.lastDay : days <= 3 ? L.daysLeft(days) : L.until}</p>
      <p className="text-[12.5px] mt-1 leading-relaxed" style={{ color: "#707072" }}>{L.noStack}</p>
    </fieldset>
  );
}
