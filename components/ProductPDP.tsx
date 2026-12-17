"use client";

import Image from "next/image";
import SetContents from "./SetContents";
import { CHRISTMAS_SLUG, christmasTotal } from "@/lib/christmas";
import { useChristmas } from "./christmas/useChristmas";
import OfferPicker from "./christmas/OfferPicker";
import ChristmasStrip from "./christmas/ChristmasStrip";
import { christmasCopy } from "./christmas/copy";
import SantaHat from "./christmas/SantaHat";
import { setFullPrice } from "@/lib/sets";
import { colourName } from "@/lib/colour-names";
import Link from "next/link";
import { t, pickList } from "@/lib/i18n-text";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import {
  ADDON_PRODUCT,
  type AddonKey,
  Product,
  addonProduct,
  availabilityOf,
  availabilityText,
  isPurchasable,
} from "@/lib/products";
import { useCart } from "./CartContext";
import { useFavourites } from "@/hooks/useFavourites";
import HmdMaterialSelector, { ConfigSelector, WINDCOVER_OPTIONS } from "./HmdMaterialSelector";
import ProductFaq from "./ProductFaq";
import CompleteTheSet from "./CompleteTheSet";
import BackInStockForm from "./BackInStockForm";
import { materialUpcharge, type HmdMaterial } from "@/lib/hmd-options";
import { timerUpcharge, type WindcoverOptions } from "@/lib/windcover-options";
import Price from "./Price";
import { addMoney, money } from "@/lib/currency";
import { buildFieldCard } from "@/lib/field-card";
import MaterialsTable from "@/components/hookah/MaterialsTable";
import CaseContents from "@/components/hookah/CaseContents";
import View3DButton from "@/components/hmd/View3DButton";
import { usePrefersReducedMotion } from "@/hooks/useBrowserState";

/* Brand slogan — shown as the statement band on every product page */
const SITE_SLOGAN = "IT'S FOOL TO MAKE A WAR ON US.";

/* ---------- Announcement banner — four lines, each flying through ----------

   The line holds, leaves to the right, and the next one arrives from the left.
   It replaced a straight cross-fade, which had no travel in it at all: both
   lines sat at half opacity in the same spot for the length of the fade, which
   reads as the text hanging rather than leaving.

   NOTHING EVER UNMOUNTS, so there is no exit animation to lose. The usual bug
   here is a keyed swap tearing the outgoing node out of the DOM the moment the
   state changes, leaving the exit to play on an element nobody can see. All
   four lines are mounted for the life of the component and only their phase
   changes, so an exit is just a style the element already has time to reach.

   THREE PHASES, and the third is the one that matters:

     active   centred and opaque, transitioned  — on stage
     exiting  pushed right, transparent, transitioned  — leaving
     parked   pushed LEFT, transparent, NO TRANSITION  — waiting in the wings

   Parked has transitions off on purpose. A line that has just flown off to the
   right has to get back to the left to be ready for its next turn, and if that
   reset were transitioned it would slide backwards across the bar in full view
   of everyone. Untransitioned, it snaps home while already invisible.

   OUT FINISHES BEFORE IN BEGINS. The stage is deliberately empty for a beat
   between the two rather than crossing them over, which is what keeps it from
   reading as two lines fighting for the same spot.

   THE BAR CANNOT RESIZE. Every line is absolutely positioned in the same 40px
   box, so the longest never pushes the shortest around, and overflow-hidden
   keeps the travel from spilling into the page.

   Screen readers get the lines ONCE, as ordinary static text, and are never
   told about a change: no aria-live anywhere. This is decorative marketing
   copy on a timer, and announcing it on a loop would talk over whatever the
   visitor was actually reading. aria-hidden is deliberately NOT used either —
   the words are real content, they just are not news.
------------------------------------------------------------------------- */
/* ---- The strip's own colours -------------------------------------------

   #ffee8c, asked for by name, and it decided the ground under it. On the
   off-white the bar used to be it measured 1.08:1 — pale yellow on near-white,
   which is not a low-contrast style, it is text nobody can read. On the brand
   ink it is 16.03:1.

   ONLY THE 40px STRIP IS DARK. It is a band across the top of an otherwise
   white page, which is what the colour was always going to require: a light
   line on a light page has nowhere to live. Every other surface on the PDP is
   untouched.

   Not tokens, because this bar is deliberately its own thing rather than a
   dark-mode surface — the console's token set would drag the whole page's
   palette in behind it.

   HEAVIER TYPE (Mario, 14 Oct 2026: "make the yellow font thicker"): the
   lines are semibold, not medium. A softer charcoal ground was tried the same
   day and reverted — he wants the black. */
const BANNER_BG = "#111114";
/* White since 15 Oct 2026 (Mario: "try making the text … white instead of
   yellow, keep the thickness"). Was #ffee8c; the semibold weight stays. */
const BANNER_FG = "#ffffff";

/* Kept in step with the keyframe durations in globals.css (.promo-in/.promo-out
   are 360ms each). The travel distance lives there too. */
const BANNER_IN_MS = 360;
const BANNER_HOLD_MS = 3500;
const BANNER_OUT_MS = 360;

/* WHERE EACH LINE GOES (Mario, 15 Oct 2026 — the strip said "look at this"
   and went nowhere). By position, because banner_lines is the same five lines
   in the same order in every locale:
     0 new arrivals → the catalogue
     1 "Precision. Built to last." → About
     2 premium accessories → the catalogue on its Accessories filter
     3 "Something new is incoming" → Project KI 06
     4 the 10% set → the set builder
     5 free delivery from ₴5 000 → the delivery page — /uk ONLY: the other
       locales carry five lines, because the offer is Ukraine's (15 Oct 2026)
   A line past the end of this list (a sixth one added later) simply renders
   as text until it is given a destination. */
const BANNER_HREFS = ["/products", "/about", "/products?category=accessory", "/products/incoming-hookah", "/setup", "/delivery"];

/* The orange of the wordmark's HB on the dark bar — the one spot of colour
   that draws the eye along the strip. */
const BANNER_ACCENT = "#F48140";

function Banner({ locale }: { locale: string }) {
  const t = useTranslations("pdp");
  const lines = t.raw("banner_lines") as string[];
  /* Held while the pointer or keyboard focus is on the strip, so a line can
     be read and clicked without it sliding away mid-reach. */
  const [paused, setPaused] = useState(false);
  /* Arabic is cursive: letter-spacing pulls the joined letters apart, so the
     tracked-out uppercase look stops at the Arabic storefront. Japanese has
     no case and reads better untracked too. */
  const tracked = locale === "en" || locale === "uk";

  /* Which line owns the stage, and whether it is still on it. Together these
     are the whole state machine: onStage true means arriving-then-holding,
     false means leaving, and the index only advances once it has left. */
  const [i, setI] = useState(0);
  const [onStage, setOnStage] = useState(true);
  /* Read straight from the media query rather than mirrored into state by a
     mount effect. The effect version painted once with motion allowed before
     correcting itself, which on this component meant the banner started
     travelling for a frame in front of somebody who asked it not to. It also
     never noticed the setting being changed while the page was open. */
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    /* Reduced motion never schedules anything and holds line one. The timer is
       the motion here, so declining to start it is the accommodation. */
    if (reduced) return;

    if (onStage) {
      if (paused) return;
      /* Arrive, then stand still. The hold is measured from the end of the
         entrance, so 3.5s is time fully visible rather than time on screen. */
      const t = setTimeout(() => setOnStage(false), BANNER_IN_MS + BANNER_HOLD_MS);
      return () => clearTimeout(t);
    }

    /* Off it goes. Only once it is gone does the next line take its place —
       swapping the index any earlier would put two lines on stage together. */
    const t = setTimeout(() => {
      setI((v) => (v + 1) % lines.length);
      setOnStage(true);
    }, BANNER_OUT_MS);
    return () => clearTimeout(t);
  }, [onStage, reduced, lines.length, paused]);

  return (
    <div
      className="h-10 relative overflow-hidden"
      style={{ background: BANNER_BG }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {lines.map((line, k) => {
        const isActive = k === i && onStage;
        const isExiting = k === i && !onStage;

        /* One class does the whole job. An idle line is simply invisible and
           carries no animation, so it holds no position that would have to be
           reset behind the scenes — which is what the old transform parking
           was for, and what made the arrival unreliable. */
        const motion = isActive ? "promo-in" : isExiting ? "promo-out" : "";
        const href = BANNER_HREFS[k];

        /* ALL FOUR AT ONCE (Mario, 15 Oct 2026, to draw more attention):
           a link, an orange arrow, uppercase tracked-out type like the main
           menu, and a size up to 13px on wider screens. */
        const body = (
          <>
            {/* One row, always: the strip is 40px tall, and the set line
                wrapped onto two at 375px, so on phones the caps go untracked
                (the Ukrainian set line is the longest; it fits with ~10px to
                spare). */}
            <span className="whitespace-nowrap">{line}</span>
            {href && (
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke={BANNER_ACCENT}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 rtl:-scale-x-100"
              >
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            )}
          </>
        );
        const cls = `promo-line ${motion} group absolute inset-0 flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 text-center font-semibold text-[11px] sm:text-[13px] ${
          tracked ? "uppercase tracking-normal sm:tracking-[0.14em]" : ""
        }`;
        const style = {
          color: BANNER_FG,
          /* Only the line on stage may take the pointer, or the stack would
             put three invisible paragraphs over the top of it. */
          pointerEvents: isActive ? undefined : ("none" as const),
        };

        return href ? (
          <Link
            key={line}
            href={`/${locale}${href}`}
            className={`${cls} hover:underline underline-offset-4 decoration-1`}
            style={style}
            /* Off stage, out of the tab order: an invisible link that takes
               focus is a trap. Screen readers still read every line. */
            tabIndex={isActive ? undefined : -1}
          >
            {body}
          </Link>
        ) : (
          <p key={line} className={cls} style={style}>
            {body}
          </p>
        );
      })}
    </div>
  );
}

/* ---------- Accordion ---------- */
function Accordion({ title, children, extra }: { title: string; children: React.ReactNode; extra?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-t" style={{ borderColor: "#e5e5e5" }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-5 text-left"
        aria-expanded={open}
      >
        <span className="text-lg font-medium" style={{ color: "#111" }}>{title}</span>
        <span className="flex items-center gap-4">
          {extra}
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="#111" strokeWidth="1.6"
            className="transition-transform duration-[var(--motion-base)]" style={{ transform: open ? "rotate(180deg)" : "none" }}>
            <path d="M4 7l6 6 6-6" />
          </svg>
        </span>
      </button>
      <div className="grid transition-[grid-template-rows] duration-[var(--motion-base)] ease-out"
        style={{ gridTemplateRows: open ? "1fr" : "0fr" }}>
        <div className="overflow-hidden">
          <div className="pb-6 text-[15px] leading-relaxed" style={{ color: "#707072" }}>{children}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Feature icons ---------- */
function FeatureIcon({ name }: { name: string }) {
  const common = { width: 44, height: 44, viewBox: "0 0 44 44", fill: "none", stroke: "#111", strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "flame":
      return <svg {...common}><path d="M22 8c1 5-6 8-6 15a8 8 0 0 0 16 0c0-4-2-6-4-9-1 3-2 4-4 5 0-4-1-8-2-11Z" /></svg>;
    case "clock":
      return <svg {...common}><circle cx="22" cy="22" r="13" /><path d="M22 14v8l6 4" /></svg>;
    case "hands":
      return <svg {...common}><circle cx="22" cy="22" r="13" /><path d="M16 22l4 4 8-9" /></svg>;
    case "wave":
      return <svg {...common}><path d="M8 26c4-8 8-8 12 0s8 8 12 0" /><path d="M8 18c4-8 8-8 12 0s8 8 12 0" opacity="0.4" /></svg>;
    case "cloud":
      return <svg {...common}><path d="M15 31a6 6 0 0 1 .5-12 8.5 8.5 0 0 1 16 1 5.5 5.5 0 0 1-1.5 11H15Z" /></svg>;
    case "user":
      return <svg {...common}><circle cx="22" cy="16" r="6" /><path d="M11 34c0-6.1 4.9-10 11-10s11 3.9 11 10" /></svg>;
    case "droplet":
      return <svg {...common}><path d="M22 9c4.5 6 7.5 9.5 7.5 14a7.5 7.5 0 0 1-15 0c0-4.5 3-8 7.5-14Z" /><path d="M18.5 24.5a3.5 3.5 0 0 0 3.5 3.5" opacity="0.45" /></svg>;
    case "mesh":
      return <svg {...common}><circle cx="22" cy="22" r="13" /><circle cx="22" cy="22" r="1.7" /><circle cx="16" cy="22" r="1.7" /><circle cx="28" cy="22" r="1.7" /><circle cx="22" cy="16" r="1.7" /><circle cx="22" cy="28" r="1.7" /></svg>;
    case "layers":
      return <svg {...common}><path d="M22 8l13 6.5-13 6.5-13-6.5Z" /><path d="M9 22l13 6.5 13-6.5" /><path d="M9 28.5l13 6.5 13-6.5" opacity="0.45" /></svg>;
    case "shield":
      return <svg {...common}><path d="M22 8l12 4v8c0 8-5.5 13-12 16-6.5-3-12-8-12-16v-8Z" /><path d="M16.5 22l4 4L28 18" /></svg>;
    case "sparkle":
      return <svg {...common}><path d="M22 9l2.6 8.4L33 20l-8.4 2.6L22 31l-2.6-8.4L11 20l8.4-2.6Z" /><path d="M31.5 28l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" opacity="0.6" /></svg>;
    default:
      return null;
  }
}

/* ---------- Page ---------- */
export default function ProductPDP({ product, locale }: { product: Product; locale: string }) {
  const uk = locale === "uk";
  const status = availabilityOf(product);
  const { addToCart } = useCart();
  const mainImgRef = useRef<HTMLDivElement>(null);
  const a11y = useTranslations("a11y");

  const pdp = product.pdp;
  const variants = product.variants;
  /* If arriving with ?variant=<name>, open that colour (e.g. Purple), not the default */
  const searchParams = useSearchParams();
  const initialVariant = variants
    ? Math.max(0, variants.findIndex((v) => v.name.toLowerCase() === (searchParams.get("variant") ?? "").toLowerCase()))
    : 0;
  const [variantIdx, setVariantIdx] = useState(initialVariant);

  /* THREE WAYS A GALLERY CAN BE BUILT, in priority order:

       1. pdp.photos          an explicit list — the single-finish products
       2. the chosen VARIANT'S own photos, when that colour has more than one
       3. one image per variant, which is the original behaviour

     Rule 2 is the new one and it is deliberately per-colour. A variant product
     normally has no pdp.photos precisely so the swatch drives the picture;
     giving the whole product a flat photo list would sever that and leave
     Purple showing a black device. This way Black can carry two photographs
     while Purple keeps the single-image behaviour it already had, and neither
     colour is ever shown the other's pictures. */
  const variantPhotos = variants?.[variantIdx]?.photos;
  const photos =
    pdp?.photos ??
    variantPhotos ??
    (variants ? variants.map((v) => v.image) : product.gridImage ? [product.gridImage] : []);

  /* Only in case 3 does the photo index mean "which variant". In case 2 the
     gallery belongs to one colour and the index is a position within it. */
  const galleryIsVariants = !!variants && !pdp?.photos && !variantPhotos;

  const [idx, setIdx] = useState(galleryIsVariants ? initialVariant : 0);

  /* HMD material add-ons — additive, and BOTH PRE-SELECTED here, on every
     device without exception.
     Browsing shows the base price (see NikeProductCard) so a customer scanning
     the catalogue is never quoted the fully-loaded figure; by the time they
     open a product they are choosing a specific device, so the complete
     configuration is offered and they opt out of it rather than into it.

     This holds even where the base price is the bare device, as it is on the
     Classic: the card quotes €23 and the page opens at €29.50 with both
     add-ons ticked, exactly as the A.Craft and the OP do. */
  const isHmd = product.category === "hmd";
  /* THE PAGE OPENS WITH WHATEVER CAN ACTUALLY BE SENT. Both add-ons used to be
     ticked by default, which is the configuration most people want — but a
     default that includes an item awaiting delivery would price the device
     with it, show a total nobody can pay, and then have the server quietly
     drop the line at checkout. Unavailable options open unticked. */
  /* OPT-IN SINCE 6 OCT 2026 (Mario, after the pre-launch audit's BUG-09):
     the page opens at the same price as the catalogue card, the search data
     and any ad, and every add-on is one orange tap away with its price on it.
     This supersedes the "opt out of the full configuration" note above. */
  const [material, setMaterial] = useState<HmdMaterial>({ lid: false, rubber: false });

  /* THE ADD-ONS AS THE PRODUCTS THEY ARE. Derived from ADDON_PRODUCT, the same
     map the selector above reads, so the links cannot come to name a slug the
     tick boxes have stopped using. */
  const accessories = isHmd
    ? (Object.keys(ADDON_PRODUCT) as AddonKey[])
        .map((k) => addonProduct(k))
        .filter((a): a is Product => a !== undefined)
    : [];

  /* The wind cover's timer follows the same rule as the HMD add-ons above:
     PRE-SELECTED here, base price on the card. Opening the page offers the
     complete thing and lets them opt out — ₴1700 / €45 with the timer, ₴850 /
     €23 without. */
  const isWindcover = product.category === "windcover";
  const [windcover, setWindcover] = useState<WindcoverOptions>({ timer: false });

  /* CHRISTMAS OFFER, Project KI 06 until 31 Dec 2026 (lib/christmas): one, two
     or three is chosen here, and the catalogue poster links straight to a
     choice with ?qty=2. Delete with lib/christmas. */
  const xmasOn = useChristmas();
  const xmas = xmasOn && product.slug === CHRISTMAS_SLUG;
  const [offerQty, setOfferQty] = useState(() => Math.min(3, Math.max(1, Math.floor(Number(searchParams.get("qty"))) || 1)));

  const basePrice = variants
    ? money(variants[variantIdx].price ?? product.price, variants[variantIdx].priceUah ?? product.priceUah)
    : money(product.price, product.priceUah);
  const price = isHmd
    ? addMoney(basePrice, materialUpcharge(material))
    : isWindcover
      ? addMoney(basePrice, timerUpcharge(windcover))
      : basePrice;

  const selectVariant = (i: number) => {
    setVariantIdx(i);

    /* WHERE THE GALLERY LANDS is decided by the colour being CHOSEN, never by
       the one being left. Reading galleryIsVariants here would ask about the
       outgoing variant: leaving Black (which has its own photos, so the flag is
       false) for Purple (which does not) matched neither branch and left the
       index at 0, so the swatch said Purple while the picture still showed the
       black device. The three cases mirror the gallery resolution above. */
    if (pdp?.photos) {
      /* An explicit product gallery — the swatch is finish/price only and has
         never moved the picture. Leave it exactly where the customer put it. */
    } else if (variants?.[i]?.photos) {
      setIdx(0); // that colour's own set: open on its main shot
    } else {
      setIdx(i); // one image per variant: the index IS the variant
    }
    if (typeof window !== "undefined" && variants) {
      const url = new URL(window.location.href);
      url.searchParams.set("variant", variants[i].name);
      window.history.replaceState(null, "", url.toString());
    }
  };
  const variantLabel = (n: string) => colourName(n, locale);

  const name = locale === "uk" ? product.nameUk : product.nameEn;

  /* The card follows the live selection, so choosing a lid or a timer moves
     the weight and adds the configuration row rather than leaving the page
     describing a product the customer is no longer buying. */
  /* The hookah's own spec rows (Mario, 4 Oct 2026) — no material or
     compatibility rows; the materials table further down covers those. */
  const fieldRows = product.slug === "incoming-hookah"
    ? [
        { key: "height", label: t(locale, { en: "Height (assembled, without base)", uk: "Висота (у зборі, без колби)", ja: "高さ（組立時・ベース除く）", ar: "الارتفاع (مُجمّعة، دون القاعدة)" }), value: "390 mm" },
        { key: "downstem", label: t(locale, { en: "Down stem inner diameter", uk: "Внутрішній діаметр шахти", ja: "ダウンステム内径", ar: "القطر الداخلي للأنبوب السفلي" }), value: "12 mm" },
        { key: "immersion", label: t(locale, { en: "Immersion pipe inner diameter", uk: "Внутрішній діаметр занурювальної трубки", ja: "浸水パイプ内径", ar: "القطر الداخلي لأنبوب الغمر" }), value: "14 mm" },
        { key: "tray", label: t(locale, { en: "Tray diameter", uk: "Діаметр тарілки", ja: "トレイ直径", ar: "قطر الصينية" }), value: "192 mm" },
      ]
    : buildFieldCard({ product, locale, material, windcover });
  const shortDesc = pdp
    ? t(locale, { uk: pdp.shortUk, en: pdp.shortEn, ja: pdp.shortJa, ar: pdp.shortAr })
    : t(locale, { uk: product.descriptionUk, en: product.descriptionEn, ja: product.descriptionJa, ar: product.descriptionAr });
  const benefits = pdp
    ? pickList(locale, {
        uk: pdp.benefitsUk,
        en: pdp.benefitsEn,
        ja: pdp.benefitsJa,
        ar: pdp.benefitsAr,
      })
    : [];
  const tips = pdp
    ? pickList(locale, { uk: pdp.tipsUk, en: pdp.tipsEn, ja: pdp.tipsJa, ar: pdp.tipsAr })
    : [];
  const colourShown = pdp
    ? t(locale, { uk: pdp.colourShownUk ?? "", en: pdp.colourShownEn ?? "", ja: pdp.colourShownJa, ar: pdp.colourShownAr }) || undefined
    : undefined;

  const catLabel =
    product.category === "hmd"
      ? t(locale, { uk: "Пристрій для нагріву", en: "Heat Management Device", ja: "ヒートマネジメントデバイス", ar: "جهاز إدارة الحرارة" })
      : product.category === "bowl"
        ? t(locale, { uk: "Чаша", en: "Bowl", ja: "ボウル", ar: "رأس" })
        : product.category === "hookah"
          /* The category is a true thing to say and not a name — without it the
             fallback below labelled the withheld listing "Accessory", which is
             both wrong and the sort of small lie that makes a page look unread. */
          ? t(locale, { uk: "Кальян", en: "Hookah", ja: "シーシャ", ar: "شيشة" })
          : product.category === "mouthpiece"
            ? t(locale, { uk: "Мундштук", en: "Mouthpiece", ja: "マウスピース", ar: "مبسم" })
            : product.category === "set"
              ? t(locale, { uk: "Набір", en: "Set", ja: "セット", ar: "مجموعة" })
            : t(locale, { uk: "Аксесуар", en: "Accessory", ja: "アクセサリー", ar: "إكسسوار" });

  const L = {
    addToBag: t(locale, { uk: "Додати в кошик", en: "Add to Shopping Bag", ja: "バッグに追加", ar: "أضف إلى الحقيبة" }),
    favourite: t(locale, { uk: "В обране", en: "Favourite", ja: "お気に入り", ar: "المفضّلة" }),
    colour: t(locale, { uk: "Колір", en: "Colour Shown", ja: "カラー", ar: "اللون المعروض" }),
    style: t(locale, { uk: "Модель", en: "Style", ja: "品番", ar: "الطراز" }),
    accessories: t(locale, {
      uk: "Аксесуари для цього пристрою",
      en: "Accessories for this device",
      ja: "このデバイス用アクセサリー",
      ar: "ملحقات هذا الجهاز",
    }),
    specs: t(locale, { uk: "Характеристики", en: "Tech Specs", ja: "仕様", ar: "المواصفات" }),
    tips: t(locale, { uk: "Поради з використання", en: "Tips for Use", ja: "ご使用のヒント", ar: "نصائح الاستخدام" }),
    delivery: t(locale, { uk: "Доставка та повернення", en: "Delivery & Returns", ja: "配送と返品", ar: "الشحن والإرجاع" }),
    /* One string for the whole catalogue, which is the point: it used to
       promise "Europe & the Middle East" while the shop ships worldwide, and a
       per-product string would have had to be corrected eight times and missed
       on the ninth. Fourteen days matches the offer and the returns policy —
       do not change it here alone, and that now means in three languages. */
    deliveryText: t(locale, {
      uk: "Доставляємо по всьому світу. Повернення — протягом 14 днів з обґрунтованої причини.",
      en: "We ship worldwide. Returns accepted within 14 days where the reason is justified.",
      ja: "世界各地へ発送しています。正当な理由がある場合、お受け取りから14日以内に返品いただけます。", ar: "نشحن إلى جميع أنحاء العالم. ويُقبل الإرجاع خلال 14 يومًا متى كان السبب وجيهًا." }),
    benefits: t(locale, { uk: "Ключові переваги", en: "Key Benefits", ja: "主な特長", ar: "أبرز المزايا" }),
  };

  /* favourites — shared state: localStorage for guests, Supabase once signed in */
  const { isFavourited, toggleFavourite } = useFavourites();
  const fav = isFavourited(product.slug);
  const toggleFav = () => toggleFavourite(product.slug);

  return (
    <div className="pt-16 min-h-screen" style={{ background: "#ffffff", color: "#111111" }}>
      {/* The Christmas line takes the rotating strip's place until 31 Dec. */}
      {xmasOn ? <ChristmasStrip locale={locale} /> : <Banner locale={locale} />}

      {/* ---- Main PDP grid ---- */}
      <div className="page-container pt-8 md:pt-12 pb-16">
        {/* Grid capped + centred: the page container is 1680px, which pushed the
            flex-1 gallery to ~858px and let the image dominate. 1100px puts the
            main image at ~604px (1100 − 380 info − 48 gap − 68 rail). */}
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 max-w-[1100px] mx-auto">

          {/* Gallery: rail + main image */}
          <div className="relative flex-1 flex flex-col-reverse md:flex-row gap-3 lg:sticky lg:top-24 self-start w-full mx-auto max-w-[620px] lg:max-w-none">
            {/* Father Christmas hat on the corner of the photo (until 31 Dec). */}
            {xmas && <SantaHat className="w-[46px] md:w-[58px] -top-[21px] md:-top-[27px] -right-[19px] md:-right-[25px] z-10" style={{ transform: "rotate(34deg)" }} />}
            {/* Thumbnail rail */}
            {photos.length > 1 && (
              <div className="flex md:flex-col gap-2 md:max-h-[600px] md:overflow-y-auto shrink-0">
                {photos.map((p, i) => (
                  <button
                    key={p}
                    onMouseEnter={() => setIdx(i)}
                    onClick={() => setIdx(i)}
                    className="relative w-14 h-14 rounded-xl overflow-hidden transition-opacity"
                    style={{ background: "#f5f5f5", outline: i === idx ? "1.5px solid #111" : "none", opacity: i === idx ? 1 : 0.75 }}
                    /* Localised, and it says how many there are. It read
                       "View image 3" in English on both storefronts, which on
                       /uk was the one control in the gallery speaking the
                       wrong language. alt="" on the thumbnail is correct and
                       stays: the button already carries the name, and a second
                       one inside it would be announced twice. aria-hidden says
                       that in the one way an auditor can read without tracing
                       the label up to the parent — the button's name wins
                       either way, so this changes nothing but the record. */
                    aria-label={a11y("view_image", { n: i + 1, total: photos.length })}
                  >
                    <Image src={p} alt="" aria-hidden="true" fill sizes="56px" className="object-cover" />
                  </button>
                ))}
              </div>
            )}
            {/* Main image */}
            <div ref={mainImgRef} className="relative flex-1 aspect-square rounded-[20px] overflow-hidden" style={{ background: "#f5f5f5" }}>
              {photos.length > 0 ? (
                <Image
                  key={photos[idx]}
                  src={photos[idx]}
                  alt={name}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 620px"
                  className="object-contain pdp-fade"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3" style={{ color: "#c2c2c2" }}>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="15" rx="2" /><circle cx="8.5" cy="9.5" r="1.6" /><path d="M21 16l-5-5-9 8" />
                  </svg>
                  <span className="text-sm tracking-wide">{t(locale, { uk: "Фото незабаром", en: "Photos coming soon", ja: "写真は準備中です", ar: "الصور قريبًا" })}</span>
                </div>
              )}
              {/* prev / next */}
              {photos.length > 1 && (
                <div className="absolute bottom-4 right-4 flex gap-2">
                  {[-1, 1].map((d) => (
                    <button
                      key={d}
                      onClick={() => setIdx((idx + d + photos.length) % photos.length)}
                      className="w-11 h-11 rounded-full flex items-center justify-center transition-opacity hover:opacity-70"
                      style={{ background: "#ffffff", boxShadow: "0 1px 4px rgba(0,0,0,0.12)" }}
                      aria-label={a11y(d === -1 ? "prev_image" : "next_image")}
                    >
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="#111" strokeWidth="1.6">
                        {d === -1 ? <path d="M10 3L5 8l5 5" /> : <path d="M6 3l5 5-5 5" />}
                      </svg>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Info column */}
          <div className="w-full lg:w-[380px] shrink-0">
            <h1 className="text-2xl font-medium leading-tight">{name}</h1>
            {/* NOT ON A WITHHELD LISTING. The category is the last fact the
                page was still volunteering, and naming it is the one thing the
                page exists not to do — the stamp under it says everything the
                file is willing to say. Kept for every other product, where it
                is orientation rather than a disclosure. */}
            {status !== "withheld" && product.category !== "hookah" ? (
              <p className="text-[15px] mt-1" style={{ color: "#707072" }}>{catLabel}</p>
            ) : (
              /* Project KI 06 names no category; under its name it carries only
                 its maker, quietly (Mario, 4 Oct 2026). */
              <p className="text-[15px] mt-1" style={{ color: "#707072" }}>
                {t(locale, { uk: product.taglineUk, en: product.taglineEn, ja: product.taglineJa, ar: product.taglineAr })}
              </p>
            )}
            {/* Single currency here — the headline price reads cleaner on the
                detail page. Currency follows the language (УКР → ₴, ENG → €).
                Listing/cart/search still show both side by side.

                A WITHHELD LISTING GETS THE STAMP INSTEAD. Not a price of zero
                and not an empty gap: the slot every other product fills with a
                figure is what tells a reader the page is finished, so it is
                filled with the one true thing there is to say. The stamp is the
                same string in every locale — it is a stamp, not a sentence —
                and only the line under it translates. */}
            {status === "withheld" ? (
              <div className="mt-5">
                <span
                  dir="ltr"
                  className="inline-block text-[12px] font-medium uppercase tracking-[0.26em] px-3 py-1.5"
                  style={{ color: "#111", border: "1px solid #111" }}
                >
                  TOP SECRET
                </span>
                <p className="text-[15px] mt-3" style={{ color: "#707072" }}>
                  {t(locale, {
                    en: "Release pending.",
                    uk: "Очікує оголошення.",
                    ja: "公開待ち。",
                    ar: "في انتظار الإعلان.",
                  })}
                </p>
              </div>
            ) : (
              <>
                <p className="text-lg font-medium mt-4">
                  {/* A set: its parts' price crossed out, then its own — never
                      a percentage (lib/sets). */}
                  {xmas ? (
                    <span className="flex items-baseline gap-3 flex-wrap">
                      <Price money={{ eur: price.eur * offerQty, uah: price.uah * offerQty }} locale={locale} className="line-through font-normal text-[16px] text-[#707072]" />
                      <Price money={christmasTotal(price, offerQty)} locale={locale} />
                    </span>
                  ) : product.setItems?.length ? (
                    <span className="flex items-baseline gap-3 flex-wrap">
                      <Price money={setFullPrice(product)} locale={locale} className="line-through font-normal text-[16px] text-[#707072]" />
                      <Price money={price} locale={locale} />
                    </span>
                  ) : (
                    <Price money={price} locale={locale} />
                  )}
                </p>
                {/* The ship date of a pre-order, under its price (Mario, 4 Oct
                    2026). UTC so server and browser print the same day; Arabic
                    pinned to Latin digits like every number on the site. */}
                {product.preorder && product.shipsOn && (
                  <p className="text-[15px] mt-1" style={{ color: "#707072" }}>
                    {(() => {
                      const d = new Intl.DateTimeFormat(
                        locale === "uk" ? "uk-UA" : locale === "ja" ? "ja-JP" : locale === "ar" ? "ar-u-nu-latn" : "en-GB",
                        { day: "numeric", month: "long", timeZone: "UTC" },
                      ).format(new Date(`${product.shipsOn}T00:00:00Z`));
                      return t(locale, {
                        en: `Pre-order · ships ${d}`,
                        uk: `Передзамовлення · відправка ${d}`,
                        ja: `予約注文 · ${d}発送`,
                        ar: `طلب مسبق · الشحن في ${d}`,
                      });
                    })()}
                  </p>
                )}
              </>
            )}

            {xmas && <OfferPicker unit={price} qty={offerQty} onQty={setOfferQty} locale={locale} />}

            {/* Colour variants — swatch selector (Black / Purple …) */}
            {variants && (
              <div className="mt-6">
                <div className="text-[13px] mb-2" style={{ color: "#707072" }}>
                  {t(locale, { uk: "Колір", en: "Colour", ja: "カラー", ar: "اللون" })}: <span style={{ color: "#111" }}>{variantLabel(variants[variantIdx].name)}</span>
                </div>
                <div className="flex gap-3">
                  {variants.map((v, i) => (
                    <button
                      key={v.name}
                      onClick={() => selectVariant(i)}
                      aria-label={variantLabel(v.name)}
                      aria-pressed={i === variantIdx}
                      className="w-11 h-11 rounded-full transition-transform hover:scale-110"
                      style={{
                        background: v.swatch,
                        boxShadow: i === variantIdx ? "0 0 0 1.5px #111, 0 0 0 3px #fff inset" : "0 0 0 1px #d6d6d6",
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* HMD add-ons — additive, folded into the live price above */}
            {isHmd && (
              <div className="mt-6">
                <HmdMaterialSelector
            value={material}
            onToggle={(k) => setMaterial((prev) => ({ ...prev, [k]: !prev[k] }))}
            locale={locale}
            variant="pdp"
          />
              </div>
            )}

            {/* Wind cover timer — the same control as the HMD's, literally the
                same component with a different option set. */}
            {isWindcover && (
              <div className="mt-6">
                <ConfigSelector
                  options={WINDCOVER_OPTIONS}
                  value={windcover as unknown as Record<string, boolean>}
                  onToggle={() => setWindcover((prev) => ({ timer: !prev.timer }))}
                  locale={locale}
                  variant="pdp"
                />
              </div>
            )}

            {/* Buttons. Nothing that cannot be sold has them: no bag, and no
                favourite either — a saved item that cannot be bought is a
                promise the shop cannot keep. lib/pricing refuses the line
                regardless; this is only what the reader sees.

                AND SOMETHING HAS TO TAKE THEIR PLACE. A page that simply ends
                after the description reads as broken rather than as closed, so
                the state and what to do about it go in the slot the buttons
                would have filled. */}
            {!isPurchasable(product) && status !== "withheld" && (
              <div
                className="mt-8 rounded-2xl px-5 py-4"
                style={{ background: "#f5f5f5", border: "1px solid #e6e6e8" }}
              >
                <div className="text-[13px] tracking-[0.16em] uppercase" style={{ color: "#111" }}>
                  {availabilityText(status, locale)}
                </div>
                <p className="text-[14px] mt-1.5 leading-relaxed" style={{ color: "#707072" }}>
                  {status === "preorder"
                    ? t(locale, {
                        en: "Pre-orders open shortly.",
                        uk: "Передзамовлення відкриється найближчим часом.",
                        ja: "予約受付はまもなく開始します。",
                        ar: "يُفتح الطلب المسبق قريبًا.",
                      })
                    : status === "coming_soon" && (Object.values(ADDON_PRODUCT) as string[]).includes(product.slug)
                    ? t(locale, {
                        en: "This one has not reached us yet. It cannot be ordered today — and it is not available as an option on a heat device either.",
                        uk: "Цей товар до нас ще не надійшов. Замовити його сьогодні не можна — і як опцію до пристрою теж.",
                        ja: "こちらはまだ入荷していません。本日はご注文いただけず、ヒートデバイスのオプションとしてもお選びいただけません。",
                        ar: "لم يصلنا هذا المنتج بعد. لا يمكن طلبه اليوم، ولا اختياره كإضافة على جهاز حرارة.",
                      })
                    : status === "coming_soon"
                    /* Not every coming-soon item is an HMD option — only
                       the lid and the ring are (ADDON_PRODUCT). */
                    ? t(locale, {
                        en: "This one has not reached us yet. It cannot be ordered today.",
                        uk: "Цей товар до нас ще не надійшов. Замовити його сьогодні не можна.",
                        ja: "こちらはまだ入荷していません。本日はご注文いただけません。",
                        ar: "لم يصلنا هذا المنتج بعد. لا يمكن طلبه اليوم.",
                      })
                    : t(locale, {
                        en: "Out of stock for now. It will return — nothing about it has changed.",
                        uk: "Наразі немає в наявності. Товар повернеться — у ньому нічого не змінилося.",
                        ja: "現在在庫切れです。商品自体に変更はなく、再入荷いたします。",
                        ar: "نفدت الكمية حاليًا. سيعود المنتج كما هو دون أي تغيير.",
                      })}
                </p>
                {/* Leave an address, hear once when it can be bought again
                    (lib/back-in-stock; 15 Oct 2026). */}
                <BackInStockForm slug={product.slug} locale={locale} />
              </div>
            )}
            {isPurchasable(product) && (
            <div className="flex flex-col gap-3 mt-8">
              {/* The slide-over replaces the fly-to-cart animation here (passing
                  null as the source). */}
              <button
                onClick={() =>
                  addToCart(
                    product,
                    null,
                    {
                      variant: variants?.[variantIdx]?.name,
                      lid: isHmd ? material.lid : undefined,
                      rubber: isHmd ? material.rubber : undefined,
                      timer: isWindcover ? windcover.timer : undefined,
                    },
                    true,
                    xmas ? offerQty : 1
                  )
                }
                className="w-full h-14 rounded-full text-[15px] font-medium transition-opacity hover:opacity-85 cursor-pointer"
                /* Pre-Order is the brand orange (Mario, 4 Oct 2026); dark text,
                   the pairing the site uses on every orange fill. */
                style={product.preorder ? { background: "var(--accent)", color: "#111114" } : { background: "#111111", color: "#ffffff" }}
              >
                {product.preorder
                  ? t(locale, { en: "Pre-Order", uk: "Передзамовити", ja: "予約注文", ar: "اطلب مسبقًا" })
                  : xmas ? christmasCopy(locale).addN(offerQty) : L.addToBag}
              </button>
              <button
                onClick={toggleFav}
                className="h-14 rounded-full text-[15px] font-medium border flex items-center justify-center gap-2 transition-colors hover:border-black"
                style={{ borderColor: "#cacacc", color: "#111" }}
              >
                {L.favourite}
                <svg width="18" height="18" viewBox="0 0 24 24" fill={fav ? "#111" : "none"} stroke="#111" strokeWidth="1.6">
                  <path d="M12 20s-7-4.5-9-9c-1.2-2.8.4-6 3.5-6C8.5 5 10 6.5 12 9c2-2.5 3.5-4 5.5-4 3.1 0 4.7 3.2 3.5 6-2 4.5-9 9-9 9Z" />
                </svg>
              </button>
            </div>
            )}

            {/* The 3D viewer (Classic HMD + LID + FEAR) — under every HMD and on
                the LID and FEAR listings (Mario, 4 Oct 2026). */}
            {(isHmd || product.slug === "lid-9e418" || product.slug === "fear-9e418") && (
              <View3DButton slug={product.slug} locale={locale} />
            )}

            {/* Short description + meta */}
            <p className="text-[15px] leading-relaxed mt-9" style={{ color: "#111" }}>{shortDesc}</p>
            <ul className="mt-5 text-[15px] flex flex-col gap-1" style={{ color: "#111" }}>
              {colourShown && <li className="list-disc ml-5">{L.colour}: {colourShown}</li>}
              {pdp?.styleCode && <li className="list-disc ml-5">{L.style}: {pdp.styleCode}</li>}
            </ul>
            {product.slug === "incoming-hookah" && <CaseContents locale={locale} />}
            {product.setItems?.length ? <SetContents product={product} locale={locale} /> : null}

            {/* ---- Accessories for this device ----------------------------
                THE LID AND THE RING ARE PRODUCTS AND NOTHING LINKED TO THEM.
                Both carry the `accessory` category, which the catalogue keeps
                out of "All products" on purpose, and the Accessories tab is
                React state rather than a URL — so their pages were reachable
                from the sitemap and from nowhere else. Google discovered both
                and fetched neither, and a customer had no path to them at all.

                HERE RATHER THAN IN THE GRID, because the catalogue's exclusion
                is deliberate and this is the honest place for the link anyway:
                these are the two options in the selector above, and when one
                of them cannot be sold the selector simply drops it. A page
                that quietly loses a tick box explains nothing; this says what
                the part is called, where its page is, and why it is missing.

                NOT A BUY CONTROL. It sits under the description with the other
                facts, carries no price and no basket — availabilityText is the
                same sentence the card and the kit builder use. */}
            {accessories.length > 0 && (
              <div className="mt-6 pt-5" style={{ borderTop: "1px solid #e5e5e5" }}>
                <div
                  className="text-[13px] tracking-[0.12em] uppercase mb-3"
                  style={{ color: "#707072" }}
                >
                  {L.accessories}
                </div>
                <ul className="flex flex-col gap-2">
                  {accessories.map((a) => {
                    const state = availabilityOf(a);
                    return (
                      <li key={a.slug} className="text-[15px]">
                        <Link
                          href={`/${locale}/products/${a.slug}`}
                          className="underline underline-offset-4"
                          style={{ color: "#111" }}
                        >
                          {uk ? a.nameUk : a.nameEn}
                        </Link>
                        {state !== "available" && (
                          /* ms-, not ml-: a physical left margin puts the gap
                             on the wrong side of the label in Arabic, where
                             the state reads to the LEFT of the name it
                             qualifies. The logical property flips with the
                             page and needs no ar- branch. Written as a plain
                             block comment because this is expression position
                             rather than JSX children, where the braced form
                             parses as an object literal. */
                          <span className="ms-2 text-[13px]" style={{ color: "#8a8a8e" }}>
                            {availabilityText(state, locale)}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            {/* ---- Field card ----
                What the thing is, in rows, sitting where the old weight and
                dimensions pair sat: under the description and above the
                benefits, in front of the reader rather than behind an
                accordion nobody opens.

                Still a <dl>, so a screen reader gets term-and-definition pairs
                rather than a table of orphaned strings. Rows are derived in
                lib/field-card from the same catalogue entry the shop prices
                and ships from, and the weight follows the selector because
                that is the weight the courier is quoted on. */}
            {/* Guarded, not just emptied: the rule carries a top border and its
                own spacing, so zero rows would leave a stray hairline with a
                gap under it — which reads as a section that failed to load. */}
            <dl
              className={`mt-6 pt-5 flex-col gap-2 text-[15px]${product.slug === "incoming-hookah" ? " mb-10" : ""}`}
              style={{ borderTop: "1px solid #efefef", display: fieldRows.length ? "flex" : "none" }}
            >
              {fieldRows.map((row) => (
                <div key={row.key} className="flex justify-between gap-4">
                  <dt
                    className={row.key === "configuration" ? "field-row-live" : undefined}
                    style={{ color: "#707072" }}
                  >
                    {row.label}
                  </dt>
                  <dd className="text-right" style={{ color: "#111" }}>{row.value}</dd>
                </div>
              ))}
            </dl>

            {/* Key benefits */}
            {benefits.length > 0 && (
              <div className="mt-7 mb-9">
                <p className="text-[15px] font-medium mb-2">{L.benefits}</p>
                <ul className="text-[15px] leading-relaxed flex flex-col gap-1.5" style={{ color: "#707072" }}>
                  {benefits.map((b) => <li key={b} className="list-disc ml-5">{b}</li>)}
                </ul>
              </div>
            )}

            {/* Accordions */}
            {pdp?.specs && pdp.specs.length > 0 && (
              <Accordion title={L.specs}>
                <table className="w-full text-[15px]">
                  <tbody>
                    {pdp.specs.map((s) => (
                      <tr key={s.labelEn} className="border-b last:border-0" style={{ borderColor: "#efefef" }}>
                        <td className="py-2.5 pr-4" style={{ color: "#707072" }}>{t(locale, { uk: s.labelUk, en: s.labelEn, ja: s.labelJa, ar: s.labelAr })}</td>
                        <td className="py-2.5 text-right" style={{ color: "#111" }}>{t(locale, { uk: s.valueUk, en: s.valueEn, ja: s.valueJa, ar: s.valueAr })}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Accordion>
            )}
            {tips.length > 0 && (
              <Accordion title={L.tips}>
                <ul className="flex flex-col gap-2">
                  {tips.map((t) => <li key={t} className="list-disc ml-5">{t}</li>)}
                </ul>
              </Accordion>
            )}
            <Accordion title={L.delivery}>
              <p>{L.deliveryText}</p>
            </Accordion>
            <div className="border-t" style={{ borderColor: "#e5e5e5" }} />
          </div>
        </div>
      </div>

      {/* Buyer questions, tap to open — straight under the product, ABOVE the
          slogan (Mario, 12 Oct 2026: "faq has to be higher"). First used on
          the FEAR Stabiliser 9E418. */}
      {/* Complete the set — bowls, heat devices and wind covers (15 Oct 2026),
          with this page's own piece in the configuration chosen above. */}
      {isPurchasable(product) && ["bowl", "hmd", "windcover"].includes(product.category) && (
        <CompleteTheSet
          product={product}
          locale={locale}
          options={{
            variant: variants?.[variantIdx]?.name,
            lid: isHmd ? material.lid : undefined,
            rubber: isHmd ? material.rubber : undefined,
            timer: isWindcover ? windcover.timer : undefined,
          }}
        />
      )}

      {pdp?.faq && pdp.faq.length > 0 && <ProductFaq faq={pdp.faq} locale={locale} />}

      {/* ---- Brand slogan statement (every product) + optional features band ---- */}
      <div className="page-container pb-20">
        <h2 className="font-display text-4xl md:text-6xl tracking-wide leading-[0.95]" style={{ color: "#111" }}>
          {SITE_SLOGAN}
        </h2>
        {pdp?.features && pdp.features.length > 0 && (
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 rounded-[20px] overflow-hidden" style={{ background: "#f5f5f5" }}>
            {pdp.features.map((f, i) => (
              <div key={f.titleEn}
                className="flex flex-col items-center text-center gap-3 py-12 px-4"
                style={{ borderLeft: i > 0 ? "1px solid #e8e8e8" : "none" }}>
                <FeatureIcon name={f.icon} />
                <div className="text-[13px] mt-2" style={{ color: "#707072" }}>{t(locale, { uk: f.titleUk, en: f.titleEn, ja: f.titleJa, ar: f.titleAr })}</div>
                <div className="text-[17px] font-medium" style={{ color: "#111" }}>{t(locale, { uk: f.textUk, en: f.textEn, ja: f.textJa, ar: f.textAr })}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* The hookah's materials table follows the slogan and features band,
          which sit straight after Delivery & Returns as on every product
          (Mario, 4 Oct 2026). */}
      {product.slug === "incoming-hookah" && <MaterialsTable locale={locale} />}
    </div>
  );
}
