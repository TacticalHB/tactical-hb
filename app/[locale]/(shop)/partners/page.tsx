import type { Metadata } from "next";
import { metadataFor } from "@/lib/seo";
import { pick } from "@/lib/i18n-text";
import Reveal from "@/components/Reveal";
import PartnersDirectory, { BecomePartner } from "@/components/partners/PartnersDirectory";
import { PARTNERS_LIVE, PUBLIC_PARTNERS, countryName, partnersByCountry } from "@/lib/partners";

/* ---------------------------------------------------------------------------
   /partners — where to find Tactical HB outside our own shop.

   Hidden until launch: see PARTNERS_LIVE in lib/partners.ts. While it is
   false this page is noindex and nothing links here; it exists only for
   review on a preview deployment.
--------------------------------------------------------------------------- */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return metadataFor({ locale, path: "/partners", key: "partners", noindex: !PARTNERS_LIVE });
}

export default async function PartnersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const countries = partnersByCountry(PUBLIC_PARTNERS);
  const names = Object.fromEntries(countries.map((c) => [c.code, countryName(c.code, locale)]));

  const L = pick(locale, {
    tag: { en: "Partners · Worldwide", uk: "Партнери · По всьому світу", ja: "パートナー · 世界各地", ar: "الشركاء · حول العالم" },
    title: {
      en: "Where to find Tactical HB",
      uk: "Де знайти Tactical HB",
      ja: "Tactical HB の取扱店",
      ar: "أين تجد Tactical HB",
    },
    intro: {
      en: "Our gear is stocked by shops and lounges we trust around the world. Choose a country to see who carries it and go straight to their Tactical HB page.",
      uk: "Нашу продукцію продають магазини й лаунжі, яким ми довіряємо, у різних країнах світу. Оберіть країну, щоб побачити, хто її продає, і перейти просто до сторінки Tactical HB у партнера.",
      ja: "Tactical HB の製品は、信頼できる世界各地のショップやラウンジで取り扱われています。国を選ぶと取扱店が表示され、各店の Tactical HB ページへ直接移動できます。",
      ar: "تتوفر منتجاتنا لدى متاجر ولاونجات نثق بها حول العالم. اختر دولة لترى من يبيعها وانتقل مباشرة إلى صفحة Tactical HB لديهم.",
    },
    countries: { en: "Countries", uk: "Країни", ja: "国", ar: "الدول" },
    partners: { en: "Partners", uk: "Партнери", ja: "パートナー", ar: "الشركاء" },
    direct: {
      en: "Not in your country yet? We ship worldwide from our own shop.",
      uk: "Вашої країни ще немає? Ми доставляємо з нашого магазину по всьому світу.",
      ja: "お住まいの国がまだない場合も、公式ショップから世界中へお届けします。",
      ar: "دولتك غير موجودة بعد؟ نشحن إلى جميع أنحاء العالم من متجرنا.",
    },
    shop: { en: "Shop direct", uk: "До магазину", ja: "ショップへ", ar: "تسوّق مباشرة" },
  });

  const stats = [
    { n: countries.length, label: L.countries },
    { n: PUBLIC_PARTNERS.length, label: L.partners },
  ];

  return (
    <div style={{ background: "var(--bg)" }}>
      <div
        className="relative overflow-hidden pt-36 pb-16 md:pb-20"
        style={{ background: "var(--bg-soft)", borderBottom: "1px solid var(--border)" }}
      >
        <div className="absolute inset-0 flex items-center justify-end pe-8 pointer-events-none overflow-hidden" aria-hidden="true">
          <span className="font-display text-[16vw] leading-none select-none" style={{ color: "rgba(23,22,15,0.035)" }} dir="ltr">
            PARTNERS
          </span>
        </div>
        <div className="page-container relative">
          <Reveal>
            <span className="text-xs tracking-[0.35em] uppercase block mb-4" style={{ color: "var(--accent-ink)" }}>
              {L.tag}
            </span>
            <h1 className="font-display text-5xl md:text-7xl max-w-3xl mb-6" style={{ color: "var(--text)" }}>
              {L.title}
            </h1>
            <p className="text-sm md:text-base leading-relaxed max-w-xl" style={{ color: "var(--text-muted)" }}>
              {L.intro}
            </p>
            <div className="flex gap-10 mt-10">
              {stats.map((s) => (
                <div key={s.label} className="border-t-2 pt-3 min-w-[96px]" style={{ borderColor: "var(--accent-ink)" }}>
                  <div className="font-display text-5xl leading-none mb-1" style={{ color: "var(--text)" }} dir="ltr">
                    {String(s.n).padStart(2, "0")}
                  </div>
                  <div className="text-[11px] tracking-[0.25em] uppercase" style={{ color: "var(--text-muted)" }}>
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      <section className="page-container py-16 md:py-24">
        <PartnersDirectory locale={locale} countries={countries} names={names} />
      </section>

      <section className="page-container pb-24 flex flex-col gap-5">
        <Reveal>
          <BecomePartner locale={locale} />
        </Reveal>
        <Reveal delay={100}>
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {L.direct}{" "}
            <a href={`/${locale}/products`} className="underline underline-offset-4" style={{ color: "var(--accent-ink)" }}>
              {L.shop}
            </a>
          </p>
        </Reveal>
      </section>
    </div>
  );
}
