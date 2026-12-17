"use client";

import { useCart } from "@/components/CartContext";
import { CHRISTMAS_SLUG } from "@/lib/christmas";
import { christmasCopy } from "./copy";
import { X } from "./style";
import { useChristmas } from "./useChristmas";

/** What the offer is doing to this bag, and what one more would do. */
export default function OfferNote({ locale, className = "" }: { locale: string; className?: string }) {
  const { lines } = useCart();
  const on = useChristmas();
  const n = lines.reduce((s, l) => s + (l.slug === CHRISTMAS_SLUG ? l.qty : 0), 0);
  if (!on || n < 1) return null;
  const L = christmasCopy(locale);
  return (
    <p className={`text-[13px] leading-snug px-3.5 py-2.5 rounded-lg ${className}`} style={{ background: "#FDECEA", color: X.ink }}>
      {n === 1 ? L.nudge1 : n === 2 ? L.nudge2 : n === 3 ? L.nudge3 : L.nudge4}
    </p>
  );
}
