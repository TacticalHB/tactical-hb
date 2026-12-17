"use client";

import Image from "next/image";
import Link from "next/link";
import Price from "@/components/Price";
import { money, scaleMoney } from "@/lib/currency";
import { CHRISTMAS_SLUG, christmasTotal } from "@/lib/christmas";
import { products } from "@/lib/products";
import { christmasCopy } from "./copy";
import { X, hand, isDrawn } from "./style";
import { useChristmas, useChristmasDaysLeft } from "./useChristmas";

/* ---------------------------------------------------------------------------
   The Christmas poster at the top of the catalogue (Mario, 17 Dec 2026):
   "clearly state the offer, be bright, appealing, and include all of the
   hookah pictures that we've got on our regular offering", plus a strip for
   the 5% on a single hookah.

   THE SAME PICTURE AS THE INSTAGRAM POSTER, on purpose: one real Project KI 06
   between two drawn ones, Mr HB overhead — somebody arriving from the video
   recognises where they have landed.

   THE PHOTOGRAPHS COME FROM THE PRODUCT, not from a list here, so adding one
   to the hookah's gallery adds it to the strip. They drift; hovering or
   focusing holds them, and with less motion asked for they simply scroll.
   Delete with lib/christmas in January.
--------------------------------------------------------------------------- */

export default function ChristmasBanner({ locale }: { locale: string }) {
  const on = useChristmas();
  const days = useChristmasDaysLeft();
  const p = products.find((x) => x.slug === CHRISTMAS_SLUG);
  if (!on || !p) return null;

  const L = christmasCopy(locale);
  const H = hand(locale), drawn = isDrawn(locale);
  const unit = money(p.price, p.priceUah);
  const photos = p.pdp?.photos ?? [p.image];
  const href = (n: number) => `/${locale}/products/${p.slug}?qty=${n}`;
  const name = locale === "uk" ? p.nameUk : p.nameEn;

  const tiers = [
    { n: 2, buy: L.buy2, off: "−20%", note: L.second },
    { n: 3, buy: L.buy3, off: "−15%", note: L.three },
  ];

  return (
    <section className="relative overflow-hidden" style={{ background: `radial-gradient(ellipse 70% 90% at 68% 45%, #DE2431 0%, ${X.red} 55%, #9A0916 100%)`, color: X.cream }}>
      <style>{`
        @keyframes thb-fly{0%,100%{transform:translate(0,0) rotate(-3deg)}50%{transform:translate(-14px,-9px) rotate(-1.5deg)}}
        @keyframes thb-run{to{transform:translateX(-50%)}}
        .thb-fly{animation:thb-fly 7s ease-in-out infinite}
        .thb-run{animation:thb-run 70s linear infinite}
        .thb-strip:hover .thb-run,.thb-strip:focus-within .thb-run{animation-play-state:paused}
        @media (prefers-reduced-motion:reduce){.thb-fly,.thb-run{animation:none}.thb-strip{overflow-x:auto}.thb-run [data-copy]{display:none}}
      `}</style>

      <div className="page-container relative grid lg:grid-cols-[1.02fr_1fr] gap-x-10 pt-11 lg:pt-12">
        {/* ---- The words ---- */}
        <div className="relative z-10 text-center lg:text-start lg:pb-14">
          <p className={`${H} ${drawn ? "text-[34px] md:text-[42px]" : "text-[20px]"} leading-none`} style={{ color: X.gold }}>{L.greeting}</p>
          <h2 className={`${H} mt-1 ${drawn ? `${locale === "uk" ? "text-[50px]" : "text-[62px]"} sm:text-[78px] xl:text-[92px] leading-[.92]` : "text-[34px] md:text-[46px] leading-[1.15]"}`}>
            <span className="block">{L.line1}</span>
            <span className="block" style={{ color: X.gold }}>{L.line2}</span>
          </h2>
          <p className="mt-2 text-[15px] font-medium"><bdi>{name}</bdi></p>

          <div className="mt-5 grid grid-cols-2 gap-3 max-w-[520px] mx-auto lg:mx-0">
            {tiers.map((x) => (
              <Link
                key={x.n}
                href={href(x.n)}
                className="group flex flex-col rounded-2xl px-3 sm:px-4 pt-3.5 pb-4 text-center transition-transform hover:-translate-y-1"
                style={{ background: X.cream, color: X.ink, boxShadow: "0 10px 26px rgba(90,0,10,.28)" }}
              >
                <span className="block text-[13px] font-semibold">{x.buy}</span>
                <span dir="ltr" className={`${H} block ${drawn ? "text-[68px] sm:text-[80px] leading-[.86]" : "text-[44px] leading-none my-1.5"}`} style={{ color: X.red }}>{x.off}</span>
                <span className="block text-[14px] font-semibold leading-tight">{x.note}</span>
                <span className="flex flex-wrap items-baseline justify-center gap-x-2 mt-2 mb-2.5">
                  <Price money={scaleMoney(unit, x.n)} locale={locale} className="line-through text-[13px] opacity-70" />
                  <Price money={christmasTotal(unit, x.n)} locale={locale} className="text-[18px] font-bold" />
                </span>
                <span className="mt-auto inline-flex items-center justify-center h-11 w-full rounded-full text-[14px] font-semibold transition-opacity group-hover:opacity-90" style={{ background: X.red, color: "#fff" }}>{L.choose}</span>
              </Link>
            ))}
          </div>

          <p className="mt-5">
            <span className={`${H} inline-block px-5 ${drawn ? "pt-0.5 pb-1.5 text-[32px] md:text-[36px]" : "py-2 text-[17px]"} leading-none rounded-xl -rotate-1`} style={{ border: `2px solid ${X.gold}`, color: X.gold }}>
              {days === 1 ? L.lastDay : days <= 3 ? L.daysLeft(days) : L.until}
            </span>
          </p>
        </div>

        {/* ---- The picture: one real, two still drawings ---- */}
        <div aria-hidden="true" dir="ltr" className="relative h-[270px] sm:h-[430px] lg:h-auto lg:min-h-[560px] mt-5 lg:mt-0 pointer-events-none select-none">
          <div className="absolute inset-x-0 bottom-0 top-[16%]" style={{ background: "radial-gradient(closest-side, rgba(255,214,138,.85), rgba(255,150,70,.35) 55%, transparent)" }} />
          <Image src="/images/christmas/sleigh.webp" alt="" width={1300} height={478} priority className="thb-fly absolute top-0 left-1/2 w-[230px] -ml-[128px] sm:w-[380px] sm:-ml-[205px] lg:w-[440px] lg:-ml-[240px] h-auto" />
          <Image src="/images/christmas/sketch.webp" alt="" width={420} height={839} className="absolute bottom-[4%] left-[4%] sm:left-[12%] lg:left-0 h-[58%] w-auto" />
          <Image src="/images/christmas/sketch.webp" alt="" width={420} height={839} className="absolute bottom-[4%] right-[2%] sm:right-[10%] lg:right-0 h-[58%] w-auto" />
          <Image src="/images/christmas/hookah.webp" alt="" width={477} height={962} priority className="absolute bottom-[1%] left-1/2 -translate-x-1/2 h-[78%] w-auto z-10" />
        </div>
      </div>

      {/* ---- The 5% strip ---- */}
      <Link
        href={href(1)}
        className="relative z-20 flex flex-wrap items-center justify-center gap-x-4 gap-y-0.5 px-5 py-2.5 -rotate-1 -mx-3 transition-[filter] hover:brightness-105"
        style={{ background: X.gold, color: X.ink, boxShadow: "0 6px 18px rgba(90,0,10,.25)" }}
      >
        <span className="text-[16px] font-semibold">{L.justOne}</span>
        <span className="flex items-center gap-2">
          <span dir="ltr" className={`${H} ${drawn ? "text-[44px]" : "text-[28px]"} leading-none`} style={{ color: X.red }}>−5%</span>
          <span className="text-[16px] font-semibold">{L.oneToo}</span>
        </span>
        <span className="flex items-baseline gap-2">
          <Price money={unit} locale={locale} className="line-through text-[14px] opacity-70" />
          <Price money={christmasTotal(unit, 1)} locale={locale} className="text-[18px] font-bold" />
          <span aria-hidden="true" className="inline-block rtl:-scale-x-100">→</span>
        </span>
      </Link>

      {/* ---- Every photograph of it, drifting over the snow ---- */}
      <div className="relative z-10 -mt-3 pt-8 pb-5 md:pt-9 md:pb-7" style={{ background: X.cream }}>
        <p className="sr-only">{L.gallery}</p>
        <div className="thb-strip overflow-hidden" dir="ltr">
          <div className="thb-run flex w-max">
            {[0, 1].map((copy) => (
              <div key={copy} className="flex" aria-hidden={copy === 1 || undefined} {...(copy ? { "data-copy": "" } : {})}>
                {photos.map((src, i) => (
                  <Link
                    key={src}
                    href={href(1)}
                    tabIndex={copy || i ? -1 : undefined}
                    aria-label={copy || i ? undefined : name}
                    className="block shrink-0 mx-2 p-2 pb-2 bg-white rounded-xl transition-transform hover:scale-105"
                    style={{ boxShadow: "0 5px 16px rgba(90,20,20,.16)", rotate: `${[-2, 1.4, -1, 2.2, -1.6, 0.9][i % 6]}deg` }}
                  >
                    <Image src={src} alt={copy || i ? "" : name} width={190} height={190} className="w-[112px] h-[112px] md:w-[172px] md:h-[172px] object-cover rounded-lg" style={{ background: "#f5f5f5" }} />
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
