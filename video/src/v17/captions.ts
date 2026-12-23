import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Remont uchun hisoblab ajratgan pulingiz"],
  [1.84, "oxirigacha yetmay qolishidan qo‘rqasizmi?"],
  [3.74, "Ko‘pchilik remont boshlashdan oldin"],
  [5.44, "taxminan qancha pul ketishini hisoblaydi."],
  [7.44, "Lekin ish boshlangandan keyin"],
  [8.94, "kutilmagan ishlar, noto‘g‘ri loyiha"],
  [10.92, "va hisob-kitob sababli xarajatlar oshib ketishi mumkin."],
  [13.38, "Masalan, muddatlar, qaysi materialdan qancha kerak bo‘ladi,"],
  [16.88, "qayerga qanday mebel qo‘yiladi,"],
  [19.22, "elektr va yoritish va shu kabi ishlar qanday qilinadi."],
  [22.06, "Bular oldindan hisoblanmasa,"],
  [23.52, "ortiqcha pul sarflashga to‘g‘ri keladi."],
  [25.26, "Bizning jamoamiz interyer dizaynini ishlab chiqish,"],
  [28.44, "loyihaga kerakli ishlar ketma-ketligi"],
  [30.54, "va butun loyiha smetasini amalga oshiradi."],
  [32.56, "Natijada, remont boshlashdan oldin"],
  [34.44, "ishlar ketma-ketligi va xarajatlarini bilasiz."],
  [36.86, "Agar siz ham remontingizni loyiha asosida,"],
  [38.86, "ortiqcha xarajatlarsiz qilishni istasangiz,"],
  [41.06, "pastdagi tugmani bosing va bepul konsultatsiyaga yoziling."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
