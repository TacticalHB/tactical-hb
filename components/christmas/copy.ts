import { t } from "@/lib/i18n-text";

/* Every word the Christmas offer says on the site, in one place. */
export function christmasCopy(locale: string) {
  const s = (uk: string, en: string, ja: string, ar: string) => t(locale, { uk, en, ja, ar });
  return {
    greeting: s("Щасливого Різдва", "Merry Christmas", "メリークリスマス", "عيد ميلاد مجيد"),
    line1: s("Один — собі.", "One for you.", "ひとつは自分に。", "واحدة لك."),
    line2: s("Один — у подарунок.", "One to gift.", "ひとつは贈り物に。", "وواحدة هدية."),
    second: s("на другий кальян", "on the second hookah", "2台目の価格から", "على الشيشة الثانية"),
    three: s("на всі три", "on all three", "3台すべて", "على الثلاث"),
    buy2: s("Берете два", "Buy two", "2台ご購入で", "عند شراء اثنتين"),
    buy3: s("Берете три", "Buy three", "3台ご購入で", "عند شراء ثلاث"),
    justOne: s("Потрібен лише один?", "Just need one?", "1台だけでも", "تحتاج واحدة فقط؟"),
    oneToo: s("на нього теж", "on that too", "オフ", "عليها أيضًا"),
    until: s("Лише до 31 грудня", "Only until 31 December", "12月31日まで", "حتى 31 ديسمبر فقط"),
    lastDay: s("Останній день!", "Last day!", "本日最終日！", "اليوم الأخير!"),
    daysLeft: (n: number) =>
      s(`Лишилося ${n} дні — до 31 грудня`, `${n} days left — ends 31 December`, `あと${n}日 — 12月31日まで`, `بقي ${n === 2 ? "يومان" : `${n} أيام`} — حتى 31 ديسمبر`),
    choose: s("Обрати", "Choose", "選ぶ", "اختر"),
    gallery: s("Project KI 06 зблизька", "Project KI 06 up close", "Project KI 06 を間近で", "Project KI 06 عن قرب"),
    howMany: s("Скільки кальянів?", "How many hookahs?", "何台にしますか？", "كم شيشة؟"),
    each: s("за шт.", "each", "/ 台", "للقطعة"),
    best: s("Найвигідніше", "Best value", "一番お得", "الأوفر"),
    noStack: s(
      "Різдвяна пропозиція: до трьох кальянів в одному замовленні. Не поєднується з кодами та знижкою за ранг.",
      "Christmas offer: up to three hookahs per order. Not combined with codes or rank discounts.",
      "クリスマス特典：1回のご注文で3台まで。コードやランク割引との併用はできません。",
      "عرض عيد الميلاد: حتى ثلاث شيشات في الطلب الواحد. لا يُجمع مع الرموز أو خصم الرتبة."
    ),
    nudge1: s("Різдвяна ціна: −5%. Додайте другий — на нього −20%.", "Christmas price: −5%. Add a second and it's −20%.", "クリスマス価格：5%オフ。2台目は20%オフになります。", "سعر عيد الميلاد: خصم 5%. أضف ثانية بخصم 20%."),
    nudge2: s("Різдвяна ціна: −20% на другий. Із третім буде −15% на всі.", "Christmas price: −20% on the second. Add a third for −15% on all.", "クリスマス価格：2台目20%オフ。3台なら全台15%オフ。", "سعر عيد الميلاد: خصم 20% على الثانية. أضف ثالثة لخصم 15% على الكل."),
    nudge3: s("Різдвяна ціна: −15% на всі три.", "Christmas price: −15% on all three.", "クリスマス価格：3台すべて15%オフ。", "سعر عيد الميلاد: خصم 15% على الثلاث."),
    nudge4: s("Різдвяна ціна діє на три кальяни, решта — за звичайною.", "The Christmas price covers three hookahs; the rest are full price.", "クリスマス価格は3台まで、4台目以降は通常価格です。", "سعر عيد الميلاد يشمل ثلاث شيشات، والباقي بالسعر العادي."),
    strip: s("Різдвяна пропозиція на Project KI 06: до −20%", "Christmas offer on Project KI 06: up to 20% off", "Project KI 06 クリスマス特典：最大20%オフ", "عرض عيد الميلاد على Project KI 06: خصم حتى 20%"),
    stripEnd: s("до 31 грудня", "until 31 December", "12月31日まで", "حتى 31 ديسمبر"),
    addN: (n: number) =>
      n === 1 ? s("Додати в кошик", "Add to Shopping Bag", "バッグに追加", "أضف إلى الحقيبة")
      : s(`Додати ${n} у кошик`, `Add ${n} to Shopping Bag`, `${n}台をバッグに追加`, n === 2 ? "أضف اثنتين إلى الحقيبة" : "أضف ثلاثًا إلى الحقيبة"),
    snowOff: s("Вимкнути сніг", "Turn the snow off", "雪を止める", "إيقاف الثلج"),
    snowOn: s("Увімкнути сніг", "Let it snow", "雪を降らせる", "تشغيل الثلج"),
  };
}
