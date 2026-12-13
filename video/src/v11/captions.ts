import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Qurilishda ortiqcha xarajat"],
  [1.62, "va vaqt yo‘qotmaslik uchun"],
  [2.78, "sizga uchta muhim tavsiya beraman."],
  [4.54, "Eng muhimi, qurilishni"],
  [6.26, "to‘g‘ri loyihalashdan boshlang."],
  [7.72, "Birinchisi, qurilishdan oldin"],
  [9.8, "puxta ishlangan arxitektura loyihasini tayyorlang."],
  [12.04, "Bu keyinchalik o‘zgartirishlar"],
  [13.58, "va ortiqcha xarajatlarning oldini oladi."],
  [15.7, "Ikkinchisi, arxitektura va interyer"],
  [17.32, "muhandislik yechimlarini"],
  [18.6, "oldindan bir-biriga moslashtiring."],
  [20.9, "Shunda qurilish jarayonida"],
  [22.18, "kutilmagan muammolar kamayadi."],
  [23.66, "Bu uchta tavsiyaga amal qilish orqali"],
  [25.4, "qurilish jarayonini ancha samarali"],
  [27.42, "tashkil etishingiz mumkin."],
  [28.7, "Video foydali bo‘lgan bo‘lsa,"],
  [30.36, "bizga obuna bo‘lishni unutmang."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 4,
  text,
}));
