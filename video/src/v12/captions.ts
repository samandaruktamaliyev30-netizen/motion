import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Kvartira remontiga pul sarflab,"],
  [1.62, "keyin uni buzib qaytadan qurishni xohlamasangiz,"],
  [4.02, "unda bu video aynan siz uchun."],
  [5.6, "Chunki elektr simlari, yoritish,"],
  [7.54, "oshxona va shkaflar joylashuvi oldindan hisoblanmasa,"],
  [9.86, "remont paytida ortiqcha xarajatlarga duch kelasiz."],
  [12.28, "Biz kvartirangizni o‘lchab,"],
  [14.3, "xohishingiz va byudjetingizga mos interyer dizayn ishlab chiqamiz."],
  [17.54, "3D ko‘rinishda siz uyingiz"],
  [18.98, "remontdan keyin qanday chiqishini ko‘rib chiqasiz."],
  [21.72, "Biz, A.D.C jamoasi,"],
  [22.54, "7 yillik tajribamiz bilan"],
  [24.3, "shu kungacha 400 dan ortiq loyiha ishlaganmiz."],
  [27.02, "Bepul konsultatsiyaga yozilmoqchi bo‘lsangiz,"],
  [29.02, "pastdagi tugmani bosing."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
