/* ---------------------------------------------------------------------------
   The public partner list: the /partners page ("Where to find Tactical HB").

   NOT THE CRM. Admin › Partners (wholesale_partners, migration 0017) is the
   private register of leads and accounts. This is the short list of partners
   who have agreed to be shown to customers, with the one link each that a
   customer should land on. Kept in code on purpose: six-odd rows that change
   a few times a year do not justify a migration. If partners start changing
   weekly, move this into the CRM as a "show on website" switch.

   HIDDEN UNTIL LAUNCH. While PARTNERS_LIVE is false the page still renders at
   /<locale>/partners (so it can be reviewed on a preview deployment), but it
   is noindex, it is not in the sitemap, and nothing on the site links to it.
   Going live is flipping this one constant.

   PLACEHOLDERS. Every row with `placeholder: true` is a design stand-in, not
   a real partner. The page shows "Partner name" for them and the button goes
   to example.com, so the design can be seen with a working button. Replace
   them with real rows before PARTNERS_LIVE goes true; the
   test in test/partners.test.ts refuses to let both be true at once.
--------------------------------------------------------------------------- */

export const PARTNERS_LIVE = false;

export type PartnerKind = "shop" | "lounge" | "online";

export type PublicPartner = {
  /** Shown as written, never translated (like product names). */
  name: string;
  /** ISO 3166-1 alpha-2, lower case. Must have a flag in /public/flags. */
  country: string;
  /** Optional, shown as written. Omit for online-only partners. */
  city?: string;
  kind: PartnerKind;
  /**
   * Where the button goes: ideally the partner's own Tactical HB brand or
   * collection page. Null while unknown — the button then renders inert.
   */
  url: string | null;
  /**
   * The partner has no Tactical HB page, only a page that mentions us
   * somewhere. Adds a text fragment (#:~:text=Tactical HB) so Safari, Chrome
   * and Firefox scroll to the words and highlight them. Harmless where it is
   * not supported: the page simply opens at the top.
   */
  highlight?: boolean;
  /** Instagram handle without the @, optional. */
  instagram?: string;
  /**
   * File name in /public/partners (e.g. "hookah-point.svg"). Shown on a light
   * plate so any logo colour works on the dark panel. SVG or a transparent
   * PNG at least 600 px wide. Without one the card shows a LOGO stand-in for
   * placeholders and nothing at all for real partners.
   */
  logo?: string;
  placeholder?: boolean;
};

export const PUBLIC_PARTNERS: PublicPartner[] = [
  { name: "Partner name", country: "pl", city: "City", kind: "shop", url: "https://example.com/", placeholder: true },
  { name: "Partner name", country: "us", kind: "online", url: "https://example.com/", placeholder: true },
  { name: "Partner name", country: "jp", city: "City", kind: "lounge", url: "https://example.com/", placeholder: true },
  { name: "Partner name", country: "de", city: "City", kind: "shop", url: "https://example.com/", placeholder: true },
  { name: "Partner name", country: "de", city: "City", kind: "lounge", url: "https://example.com/", placeholder: true },
  { name: "Partner name", country: "gb", city: "City", kind: "shop", url: "https://example.com/", instagram: "partner", placeholder: true },
  { name: "Partner name", country: "ae", city: "City", kind: "lounge", url: "https://example.com/", placeholder: true },
];

export type PartnerCountry = { code: string; partners: PublicPartner[] };

/** Partners grouped by country, countries in the order they first appear. */
export function partnersByCountry(list: PublicPartner[] = PUBLIC_PARTNERS): PartnerCountry[] {
  const map = new Map<string, PublicPartner[]>();
  for (const p of list) {
    const code = p.country.toLowerCase();
    if (!map.has(code)) map.set(code, []);
    map.get(code)!.push(p);
  }
  return [...map.entries()].map(([code, partners]) => ({ code, partners }));
}

/**
 * The outbound link: the partner's URL, tagged so their own analytics shows
 * the visit came from us, plus the highlight fragment when asked for. UTM
 * parameters go in the query, the fragment after it, so the two never clash.
 * A URL that already carries a #fragment keeps it and gets no highlight.
 */
export function partnerHref(p: Pick<PublicPartner, "url" | "highlight">): string | null {
  if (!p.url) return null;
  let u: URL;
  try {
    u = new URL(p.url);
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  if (!u.searchParams.has("utm_source")) {
    u.searchParams.set("utm_source", "tactical-hb");
    u.searchParams.set("utm_medium", "referral");
    u.searchParams.set("utm_campaign", "partners");
  }
  let href = u.toString();
  if (p.highlight && !u.hash) href += "#:~:text=Tactical%20HB";
  return href;
}

/** The country's name in the page's language, from the browser/Node's own data. */
export function countryName(code: string, locale: string): string {
  try {
    const dn = new Intl.DisplayNames([locale], { type: "region" });
    return dn.of(code.toUpperCase()) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

/**
 * Whether the menu and footer link to /partners. Live: yes. Before launch,
 * only on a Vercel preview deployment and in local dev, so the page can be
 * reviewed in context without production ever showing the link. Anything
 * unknown (no env var at all) counts as production: hidden.
 */
export const PARTNERS_LINKED =
  PARTNERS_LIVE ||
  process.env.NEXT_PUBLIC_VERCEL_ENV === "preview" ||
  process.env.NODE_ENV === "development";
