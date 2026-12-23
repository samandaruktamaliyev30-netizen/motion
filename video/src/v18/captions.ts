import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Interyer dizaynini arzonroqqa qildirishni xohlaysizmi?"],
  [2.52, "Lekin keyinchalik undan ham ko‘proq"],
  [3.82, "pul sarflaganingiz ma’lum bo‘ladi."],
  [5.42, "Hozir interyer dizayn xizmatini arzon narxda taklif qiladigan studiyalar ko‘p."],
  [9.38, "Tabiiyki, hamma ham sifatli xizmatni"],
  [11.88, "arzonroqqa qildirishni xohlaydi."],
  [13.72, "Lekin bir narsani unutmang,"],
  [15.18, "interyer dizayn xizmati faqat chiroyli rasmlarni chizishdan iborat xizmat emas."],
  [19.36, "Kommunikatsiya tarmoqlari qayerdan o‘tadi,"],
  [21.28, "mebellar qayerda joylashadi,"],
  [22.6, "yoritish qanday bo‘ladi,"],
  [24.14, "qaysi materiallardan foydalaniladi —"],
  [26.3, "bularning hammasi oldindan hisoblanishi kerak."],
  [28.62, "Agar loyiha to‘g‘ri tayyorlanmasa, remont paytida xatolar chiqadi,"],
  [32.5, "keyin esa ustalarga qaytadan pul to‘lashga"],
  [35.44, "yoki tayyor remontni buzib, boshqatdan qurishga to‘g‘ri keladi."],
  [38.56, "Shuning uchun dizayn xizmatini tanlayotganda faqat narxga emas,"],
  [42.58, "xizmatga nimalar kirishi va sifatiga ham e’tibor bering."],
  [45.52, "Biz, A.D.C Studio, 7 yillik tajribamiz davomida"],
  [48.28, "shu kungacha 400 dan ortiq loyihalarni dizayn qilib kelganmiz."],
  [51.38, "Siz ham xonadoningiz uchun sifatli interyer dizayn qildirishni istasangiz,"],
  [55.26, "pastdagi tugmani bosing va bepul konsultatsiyadan o‘ting."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
