import { Amatic_SC } from "next/font/google";

/* The hand-drawn lettering of the Christmas poster and video (Dec 2026). It
   has Latin and Cyrillic only; Japanese and Arabic fall back to the site's own
   face in bold, which is why sizes come from `hand()` and not from one class. */
const amatic = Amatic_SC({ weight: "700", subsets: ["latin", "cyrillic"], preload: false });

export const X = { red: "#C2101E", deep: "#A20B18", cream: "#FFF8EE", gold: "#FFC94D", ink: "#7A0913" } as const;

/** Lettering class for a locale: the drawn face, or the site's face in bold. */
export function hand(locale: string): string {
  return locale === "ja" || locale === "ar" ? "font-bold" : amatic.className;
}
/** True where the drawn face is in use — it is narrow, so it is set larger. */
export const isDrawn = (locale: string) => locale !== "ja" && locale !== "ar";
