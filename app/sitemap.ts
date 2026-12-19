import type { MetadataRoute } from "next";
import { products } from "@/lib/products";
import { SITE_URL, alternatesFor } from "@/lib/seo";
import { PARTNERS_LIVE } from "@/lib/partners";

/* ---------------------------------------------------------------------------
   The sitemap.

   EVERY ENTRY CARRIES BOTH LANGUAGES. A bilingual site that lists only one
   version of each page is asking Google to pick a winner and drop the other,
   which for this catalogue would mean either the Ukrainian or the English
   storefront quietly failing to rank at all. alternatesFor() builds the same
   hreflang set the pages themselves declare, from the same helper, so the two
   cannot disagree.

   ONE URL PER PAGE, NOT ONE PER LOCALE. The canonical listed is the Ukrainian
   one, with English as its alternate — listing both as top-level entries would
   describe sixteen pages where there are eight.

   WHAT IS DELIBERATELY ABSENT: /cart, /checkout, /account, /login, /register
   and /newsletter/preferences. They are transactional or private, they have
   nothing a search result could usefully show, and half of them are unique to
   one signed-in person. /admin is absent for the same reason plus a better
   one. A sitemap is a list of pages worth finding, not an inventory.

   ROBOTS IS OPEN AS OF 30 AUGUST 2026, so this file is finally doing something:
   for its whole life until then app/robots.ts said `Disallow: /` and no crawler
   was permitted to read a line of it.
--------------------------------------------------------------------------- */

/** Locale-less paths, in rough order of how much they matter. */
const STATIC_PATHS = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" as const },
  { path: "/products", priority: 0.9, changeFrequency: "weekly" as const },
  /* /flagship is gone: it redirects to Project KI 06 since 6 Oct 2026, and a
     sitemap must not list a URL that redirects. */
  { path: "/setup", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/wholesale", priority: 0.8, changeFrequency: "monthly" as const },
  // /partners joins when it launches (PARTNERS_LIVE in lib/partners.ts).
  ...(PARTNERS_LIVE ? [{ path: "/partners", priority: 0.7, changeFrequency: "monthly" as const }] : []),
  { path: "/about", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/mr-hb", priority: 0.6, changeFrequency: "monthly" as const },
  { path: "/contact", priority: 0.6, changeFrequency: "yearly" as const },
  { path: "/delivery", priority: 0.5, changeFrequency: "yearly" as const },
  { path: "/newsletter", priority: 0.4, changeFrequency: "yearly" as const },
  { path: "/offer", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticEntries = STATIC_PATHS.map(({ path, priority, changeFrequency }) => ({
    url: `${SITE_URL}/uk${path === "/" ? "" : path}`,
    lastModified,
    changeFrequency,
    priority,
    alternates: { languages: alternatesFor(path) },
  }));

  /* Products come from the catalogue rather than a hand-kept list, so a new
     SKU appears in the sitemap the moment it appears in lib/products.ts. */
  const productEntries = products.map((p) => {
    /* AN UNPHOTOGRAPHED PRODUCT GETS NO IMAGE FIELD, not an empty one.
       `${SITE_URL}${""}` is "https://tactical-hb.com" — the live sitemap
       listed exactly that against fear-9e418 and lid-9e418, which is not an
       image URL at all and invalidates the entry it sits in. Omitted until
       the photographs exist. */
    const photo = p.gridImage || p.image;
    return {
      url: `${SITE_URL}/uk/products/${p.slug}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      alternates: { languages: alternatesFor(`/products/${p.slug}`) },
      ...(photo ? { images: [`${SITE_URL}${photo}`] } : {}),
    };
  });

  return [...staticEntries, ...productEntries];
}
