import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Ofisingiz chiroyli ko‘rinishi uchun"],
  [1.88, "shunchaki qimmat mebelning o‘zi yetmaydi."],
  [3.68, "Ofisni noto‘g‘ri rejalashtirsangiz,"],
  [5.76, "keyinchalik ko‘plab muammolarga duch kelasiz."],
  [7.88, "Masalan, mebelning noto‘g‘ri joylashishi,"],
  [9.54, "ortiqcha detallarning ko‘payib ketishi"],
  [11.64, "ish jarayoniga xalal berishi mumkin."],
  [13.62, "Shuning uchun remont boshlashdan oldin"],
  [15.26, "hammasini loyihada ko‘rib chiqish kerak."],
  [17.62, "Biz avval ofisingizni o‘lchaymiz,"],
  [19.42, "keyin ish faoliyatingizni o‘rganamiz,"],
  [21.32, "so‘ng 3D vizualizatsiya tayyorlaymiz."],
  [23.46, "Mebellar joylashuvi, yoritish, rozetkalar —"],
  [26.24, "hamma detallar oldindan hisoblanadi."],
  [28.04, "Agar ofisingizni noldan dizayn qildirmoqchi bo‘lsangiz,"],
  [30.78, "pastdagi tugmani bosing va konsultatsiyaga yoziling."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
