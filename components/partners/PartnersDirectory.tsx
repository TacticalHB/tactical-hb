"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { pick } from "@/lib/i18n-text";
import {
  partnerHref,
  type PartnerCountry,
  type PartnerKind,
} from "@/lib/partners";

/* ---------------------------------------------------------------------------
   The flags and the partner cards.

   A FLAG OPENS A CARD, NOT ANOTHER SITE. Sending someone straight off the
   site from a flag means they leave without knowing whose shop they are
   about to land in, and it breaks the day a country has two partners. The
   flag selects; the card says who, where and what kind; its button leaves.

   The card panel sits under the whole grid rather than inside a row, so the
   grid never reflows when something is selected. On a phone the panel is
   below the fold, so selecting scrolls it into view.

   Flags are SVGs from flag-icons (MIT, lipis/flag-icons) in /public/flags,
   not emoji: Windows has no emoji flags and shows "PL" instead.
--------------------------------------------------------------------------- */

const KIND: Record<PartnerKind, { en: string; uk: string; ja: string; ar: string }> = {
  shop: { en: "Shop", uk: "Магазин", ja: "ショップ", ar: "متجر" },
  lounge: { en: "Lounge", uk: "Лаунж", ja: "ラウンジ", ar: "لاونج" },
  online: { en: "Online store", uk: "Онлайн-магазин", ja: "オンラインストア", ar: "متجر إلكتروني" },
};

export default function PartnersDirectory({
  locale,
  countries,
  names,
}: {
  locale: string;
  countries: PartnerCountry[];
  /** Country names, resolved on the server so the two ICU builds can't disagree at hydration. */
  names: Record<string, string>;
}) {
  const L = pick(locale, {
    choose: {
      en: "Choose a country",
      uk: "Оберіть країну",
      ja: "国を選んでください",
      ar: "اختر دولة",
    },
    hint: {
      en: "Tap a flag to see our partners there.",
      uk: "Натисніть на прапор, щоб побачити наших партнерів у цій країні.",
      ja: "国旗をタップすると、その国のパートナーが表示されます。",
      ar: "اضغط على العلم لرؤية شركائنا هناك.",
    },
    partnersIn: {
      en: "Our partners in",
      uk: "Наші партнери",
      ja: "パートナー",
      ar: "شركاؤنا في",
    },
    visit: {
      en: "Visit their Tactical HB page",
      uk: "Перейти до Tactical HB у партнера",
      ja: "Tactical HB のページへ",
      ar: "زيارة صفحة Tactical HB لديهم",
    },
    soon: {
      en: "Link coming soon",
      uk: "Посилання незабаром",
      ja: "リンクは近日公開",
      ar: "الرابط قريبًا",
    },
    opensNew: {
      en: "opens their website in a new tab",
      uk: "відкриває їхній сайт у новій вкладці",
      ja: "新しいタブで相手のサイトを開きます",
      ar: "يفتح موقعهم في علامة تبويب جديدة",
    },
    close: { en: "Close", uk: "Закрити", ja: "閉じる", ar: "إغلاق" },
    placeholder: {
      en: "Design preview: partner details to follow.",
      uk: "Макет: дані партнерів буде додано.",
      ja: "デザインプレビュー：パートナー情報は後日追加されます。",
      ar: "معاينة التصميم: ستتم إضافة بيانات الشركاء لاحقًا.",
    },
  });

  const [selected, setSelected] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const active = countries.find((c) => c.code === selected) ?? null;

  // Bring the cards into view when they open below the fold (phones).
  useEffect(() => {
    if (!selected || !panelRef.current) return;
    const r = panelRef.current.getBoundingClientRect();
    if (r.top > window.innerHeight - 120) {
      panelRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selected]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 mb-8">
        <h2 className="font-display text-4xl md:text-5xl" style={{ color: "var(--text)" }}>
          {L.choose}
        </h2>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>{L.hint}</p>
      </div>

      <ul className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5" role="list">
        {countries.map((c, i) => {
          const on = c.code === selected;
          const name = names[c.code] ?? c.code.toUpperCase();
          const cities = [...new Set(c.partners.map((p) => p.city).filter(Boolean))].join(" · ");
          return (
            <li key={c.code}>
              <button
                type="button"
                aria-pressed={on}
                aria-controls="partner-panel"
                onClick={() => setSelected(on ? null : c.code)}
                className="group relative w-full h-full flex flex-col justify-start text-start p-3 sm:p-5 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-0.5"
                style={{
                  background: "var(--bg-card)",
                  border: `1px solid ${on ? "var(--accent-ink)" : "var(--border)"}`,
                  boxShadow: on ? "inset 0 0 0 1px var(--accent-ink)" : "none",
                }}
              >
                <span
                  className="absolute top-3 end-3 sm:top-5 sm:end-5 font-display text-sm sm:text-base"
                  style={{ color: on ? "var(--accent-ink)" : "var(--text-faint)" }}
                  aria-hidden="true"
                  dir="ltr"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span
                  className="block w-[54%] sm:w-[56%] md:w-[38%] lg:w-[32%] aspect-[4/3] overflow-hidden mb-3 sm:mb-6 transition-transform duration-300 group-hover:scale-[1.02]"
                  style={{ boxShadow: "0 0 0 1px rgba(17,17,20,0.12), 0 10px 24px -14px rgba(17,17,20,0.45)" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`/flags/${c.code}.svg`} alt="" className="w-full h-full object-cover block" />
                </span>
                <span className="block font-display text-2xl sm:text-3xl leading-none mb-2" style={{ color: "var(--text)" }}>
                  {name}
                </span>
                <span className="block text-[11px] sm:text-xs tracking-[0.18em] uppercase truncate" style={{ color: "var(--text-muted)" }}>
                  {cities || pickKinds(c, locale)}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute start-0 bottom-0 h-[3px] transition-[width] duration-300"
                  style={{ width: on ? "100%" : "0%", background: "var(--accent)" }}
                />
              </button>
            </li>
          );
        })}
      </ul>

      <div ref={panelRef} id="partner-panel" aria-live="polite" className="scroll-mt-28">
        {active && (
          <div className="mt-5 p-6 sm:p-9" style={{ background: "var(--ink)", color: "#f4f3f0" }}>
            <div className="flex items-start justify-between gap-6 mb-7">
              <div className="flex items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/flags/${active.code}.svg`}
                  alt=""
                  className="w-12 aspect-[4/3] object-cover shrink-0"
                  style={{ boxShadow: "0 0 0 1px rgba(255,255,255,0.15)" }}
                />
                <div>
                  <div className="text-[11px] tracking-[0.28em] uppercase mb-1" style={{ color: "var(--accent)" }}>
                    {L.partnersIn}
                  </div>
                  <div className="font-display text-3xl sm:text-4xl leading-none">{names[active.code] ?? active.code.toUpperCase()}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-11 h-11 -m-2 flex items-center justify-center shrink-0 transition-opacity hover:opacity-70"
                aria-label={L.close}
                style={{ color: "rgba(255,255,255,0.6)" }}
              >
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="1.6" />
                </svg>
              </button>
            </div>

            <div className={`grid gap-4 ${active.partners.length > 1 ? "md:grid-cols-2" : ""}`}>
              {active.partners.map((p, i) => {
                const href = partnerHref(p);
                const kind = pick(locale, { k: KIND[p.kind] }).k;
                return (
                  <div
                    key={`${p.name}-${i}`}
                    className="flex flex-col gap-5 p-5 sm:p-6"
                    style={{ border: "1px solid rgba(255,255,255,0.12)", background: "rgba(255,255,255,0.03)" }}
                  >
                    <div className="flex items-start gap-4 sm:gap-5">
                      {(p.logo || p.placeholder) && (
                        <div
                          className="w-[88px] sm:w-[112px] aspect-[3/2] shrink-0 flex items-center justify-center p-2.5"
                          style={{ background: "#f4f3f0" }}
                        >
                          {p.logo ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img
                              src={`/partners/${p.logo}`}
                              alt={p.name}
                              className="max-w-full max-h-full object-contain"
                              loading="lazy"
                            />
                          ) : (
                            <span className="font-display text-lg tracking-[0.2em]" style={{ color: "rgba(17,17,20,0.25)" }}>
                              LOGO
                            </span>
                          )}
                        </div>
                      )}
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span
                          className="text-[10px] tracking-[0.22em] uppercase px-2.5 py-1"
                          style={{ background: "var(--accent-soft)", color: "var(--accent)" }}
                        >
                          {kind}
                        </span>
                        {p.city && (
                          <span className="text-[11px] tracking-[0.18em] uppercase" style={{ color: "rgba(255,255,255,0.5)" }}>
                            {p.city}
                          </span>
                        )}
                      </div>
                      <div
                        className="font-display text-3xl leading-none"
                        style={{ color: p.placeholder ? "rgba(255,255,255,0.45)" : "#f4f3f0" }}
                      >
                        {/* Latin in every locale; bdi keeps it whole on the Arabic page. */}
                        <bdi>{p.name}</bdi>
                      </div>
                      {p.instagram && (
                        <a
                          href={`https://instagram.com/${p.instagram}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block mt-2 text-sm transition-opacity hover:opacity-70"
                          style={{ color: "rgba(255,255,255,0.6)" }}
                          dir="ltr"
                        >
                          @{p.instagram}
                        </a>
                      )}
                    </div>
                    </div>

                    {href ? (
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener"
                        className="mt-auto inline-flex items-center justify-center gap-3 px-6 py-4 text-[12px] font-semibold tracking-[0.2em] uppercase transition-colors"
                        style={{ background: "var(--accent)", color: "var(--ink)" }}
                      >
                        {L.visit}
                        <span aria-hidden="true" className="rtl:-scale-x-100">↗</span>
                        <span className="sr-only">({L.opensNew})</span>
                      </a>
                    ) : (
                      <span
                        className="mt-auto inline-flex items-center justify-center gap-3 px-6 py-4 text-[12px] font-semibold tracking-[0.2em] uppercase"
                        style={{ border: "1px dashed rgba(255,255,255,0.25)", color: "rgba(255,255,255,0.45)" }}
                      >
                        {p.placeholder ? L.visit : L.soon}
                        <span aria-hidden="true" className="rtl:-scale-x-100">↗</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {active.partners.some((p) => p.placeholder) && (
              <p className="mt-6 text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{L.placeholder}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/** For a country whose partners have no city (online-only): the kinds instead. */
function pickKinds(c: PartnerCountry, locale: string): string {
  return [...new Set(c.partners.map((p) => p.kind))]
    .map((k) => pick(locale, { k: KIND[k] }).k)
    .join(" · ");
}

export function BecomePartner({ locale }: { locale: string }) {
  const L = pick(locale, {
    kicker: { en: "For shops and lounges", uk: "Для магазинів і лаунжів", ja: "ショップ・ラウンジの方へ", ar: "للمتاجر واللاونجات" },
    title: { en: "Want to stock Tactical HB?", uk: "Хочете продавати Tactical HB?", ja: "Tactical HB を取り扱いませんか？", ar: "هل ترغب في بيع Tactical HB؟" },
    body: {
      en: "Partner accounts are approved by our team. Send a request and we'll come back to you with terms.",
      uk: "Партнерські акаунти затверджує наша команда. Надішліть заявку, і ми повернемося до вас з умовами.",
      ja: "パートナーアカウントは当社チームが審査します。お申し込みいただければ、条件をご案内します。",
      ar: "يوافق فريقنا على حسابات الشركاء. أرسل طلبك وسنعود إليك بالشروط.",
    },
    cta: { en: "Become a partner", uk: "Стати партнером", ja: "パートナーになる", ar: "كن شريكًا" },
  });
  return (
    <Link
      href={`/${locale}/wholesale`}
      className="group flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-8 p-7 sm:p-9 transition-opacity hover:opacity-90"
      style={{ background: "var(--bg-card)", border: "1px solid var(--border)" }}
    >
      <div className="flex-1 min-w-0">
        <div className="text-[11px] tracking-[0.28em] uppercase mb-1.5" style={{ color: "var(--accent-ink)" }}>
          {L.kicker}
        </div>
        <div className="font-display text-3xl leading-none mb-2" style={{ color: "var(--text)" }}>{L.title}</div>
        <p className="text-[14px] leading-relaxed max-w-lg" style={{ color: "var(--text-muted)" }}>{L.body}</p>
      </div>
      <span
        className="shrink-0 inline-flex items-center gap-3 text-[12px] font-semibold tracking-[0.2em] uppercase whitespace-nowrap"
        style={{ color: "var(--accent-ink)" }}
      >
        {L.cta}
        <span aria-hidden="true" className="transition-transform group-hover:translate-x-1 rtl:-scale-x-100">&rarr;</span>
      </span>
    </Link>
  );
}
