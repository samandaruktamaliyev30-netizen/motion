import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; captions convert it to the new alphabet). [start, text, end] in source seconds.
const SRC: [number, string, number][] = [
  [3.0, "katta va kichik bizneslar mavjud.", 5.2],
  [9.81, "o‘z biznesini kengaytirgan holda", 12.58],
  [12.58, "tizimlashtira olgan?", 13.91],
  [14.14, "Nega bundayligini hozir tushuntiraman.", 16.4],
  [16.4, "80 foizdan ortiq tadbirkorlar", 18.64],
  [18.64, "«biznes qildim» deb o‘ylashadi,", 20.23],
  [20.36, "lekin hech bir ishi tizimlashmagani uchun", 22.92],
  [22.92, "u har kuni ishga borishi kerak,", 24.99],
  [25.19, "hisob-kitob yuritishi kerak", 26.29],
  [26.29, "va xodimlarga oylik to‘lashi kerak.", 28.95],
  [28.95, "Shunaqa kichik-kichik muammolar", 30.84],
  [30.84, "bilan o‘ralashib yuradi.", 32.12],
  [35.12, "Ya’ni, bu o‘z biznesiga", 36.64],
  [39.12, "Xuddi shu muammoni hal qilish", 41.32],
  [41.32, "va o‘z biznesini noldan", 43.59],
  [43.59, "top darajaga olib chiqishni", 44.92],
  [44.92, "xohlovchilar uchun", 46.39],
];

export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
