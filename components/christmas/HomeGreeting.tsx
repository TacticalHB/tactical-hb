"use client";

import { useLocale } from "next-intl";
import { christmasCopy } from "./copy";
import { hand, isDrawn, X } from "./style";
import { useChristmas } from "./useChristmas";

/* "Merry Christmas" above the homepage heading, until 31 December 2026. */
export default function HomeGreeting() {
  const locale = useLocale();
  if (!useChristmas()) return null;
  return (
    <p
      className={`${hand(locale)} leading-none mb-7 md:mb-9`}
      style={{ color: X.red, fontSize: isDrawn(locale) ? "clamp(3rem, 5vw, 4.5rem)" : "clamp(1.75rem, 3vw, 2.5rem)" }}
    >
      {christmasCopy(locale).greeting}
    </p>
  );
}
