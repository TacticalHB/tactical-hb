"use client";

import Link from "next/link";
import { christmasCopy } from "./copy";
import { X } from "./style";
import { useChristmas } from "./useChristmas";

/** One red line linking to the offer: the homepage, and every product page in
    place of the rotating strip (Dec 2026). The top padding is the lights'. */
export default function ChristmasStrip({ locale, className = "" }: { locale: string; className?: string }) {
  if (!useChristmas()) return null;
  const L = christmasCopy(locale);
  return (
    <Link
      href={`/${locale}/products`}
      className={`flex flex-wrap items-center justify-center gap-x-2 text-center px-4 pt-[26px] pb-2.5 text-[13px] leading-snug font-semibold ${className}`}
      style={{ background: X.red, color: "#fff" }}
    >
      <span>{L.strip}</span>
      <span style={{ color: X.gold }}>{L.stripEnd} <span aria-hidden="true" className="inline-block rtl:-scale-x-100">→</span></span>
    </Link>
  );
}
