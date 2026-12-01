import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; captions convert it to the new alphabet). [start, text, end] in source seconds.
const SRC: [number, string, number][] = [
  [3.0, "uydagi muhit ham orqaga tortishi mumkin.", 4.82],
  [6.94, "Ikkalasi ham kun bo‘yi", 8.12],
  [8.12, "biznes muammolarini hal qiladi,", 10.08],
  [10.08, "tavakkal qiladi,", 11.42],
  [11.42, "pul va vaqtini sarflaydi.", 13.3],
  [13.3, "Birinchisi uyga kelishi bilan", 14.93],
  [14.93, "xotinidan e’tiroz eshitadi:", 16.42],
  [16.42, "«Nega qo‘shnimiz yangi mashina oldi?", 18.66],
  [18.66, "Nega bizda unday hayot yo‘q?»", 20.44],
  [20.62, "Ikkinchisi esa uyga kelganda", 22.45],
  [22.45, "xotirjamlikni his qiladi,", 24.28],
  [24.28, "chunki uni tushunadigan", 25.97],
  [25.97, "va qo‘llab-quvvatlaydigan inson bor.", 28.13],
  [28.36, "Birinchi tadbirkor har kuni", 30.14],
  [30.14, "stress va charchoq bilan yashaydi.", 32.16],
  [32.16, "Natijada ishda ham", 34.78],
  [34.78, "diqqatini bir joyga to‘play olmaydi,", 37.0],
  [37.0, "noto‘g‘ri qarorlar qabul qilishni boshlaydi.", 39.56],
  [39.56, "Ikkinchisi esa uydan kuch oladi,", 41.84],
  [41.84, "har kuni ertalab tiniq fikr", 44.23],
  [44.23, "va yangi energiya bilan qaytadi.", 46.58],
  [46.58, "Esda tuting: tadbirkor uchun uy", 49.22],
  [55.72, "Shuning uchun oiladagi qo‘llab-quvvatlash ham", 58.34],
  [58.34, "biznes muvaffaqiyatining muhim omillaridan biri.", 61.5],
];

export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
