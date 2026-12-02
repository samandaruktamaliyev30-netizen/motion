import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; captions convert it to the new alphabet). [start, text, end] in source seconds.
// Lines covered by the title or a motion insert are left out on purpose.
const SRC: [number, string, number][] = [
  [5.82, "Bir o‘ylab ko‘ring:", 7.33],
  [7.33, "agar siz korxonangizga", 8.73],
  [8.73, "bir hafta bormasangiz,", 10.0],
  [10.0, "ishlar avvalgidek davom etadimi?", 12.4],
  [20.0, "Agar bularning barchasi", 21.24],
  [21.24, "sizsiz to‘xtab qolsa,", 22.69],
  [22.69, "demak, siz biznes qurganingiz yo‘q,", 24.73],
  [24.73, "o‘zingizga ish yaratgansiz.", 27.47],
  [27.72, "Chunki haqiqiy biznes —", 29.38],
  [29.72, "egasi har kuni hamma ishga", 31.54],
  [31.54, "aralashadigan joy emas.", 33.27],
  [39.85, "Aynan shu sababli men sizga", 41.6],
  [50.0, "yo‘lga qo‘yish va o‘z biznesingizni", 52.49],
  [52.49, "tizimli boshqaruv sistemasiga", 54.47],
  [54.47, "o‘tkazishni o‘rganasiz.", 56.26],
  [56.4, "Va kompaniyangizni tizimli", 57.72],
  [57.72, "ishlaydigan biznesga aylantirish", 59.6],
  [59.6, "bo‘yicha bilimlarga ega bo‘lasiz.", 62.39],
];

export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
