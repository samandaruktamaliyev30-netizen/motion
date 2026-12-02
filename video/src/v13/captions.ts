import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; captions convert it to the new alphabet). [start, text, end] in source seconds.
// Lines covered by the title or a motion insert are left out on purpose.
const SRC: [number, string, number][] = [
  [5.48, "Bu kiyim do‘konida ham,", 7.27],
  [7.27, "restoranlarda ham", 8.6],
  [8.6, "va boshqa bizneslarda ham seziladi.", 10.74],
  [11.02, "Ba’zi tadbirkorlar", 12.07],
  [17.74, "Ba’zilari esa tezroq sotish", 19.31],
  [19.31, "va mijozning pulini olishga", 21.87],
  [21.87, "harakat qiladi.", 23.0],
  [23.2, "Lekin mijoz ahmoq emas.", 24.84],
  [30.82, "Kuchli tadbirkor faqat", 31.76],
  [31.76, "bugungi savdoni emas,", 33.3],
  [33.3, "mijozning qayta kelishini o‘ylaydi.", 35.68],
  [36.32, "Chunki ular mijozga faqat", 37.48],
  [37.48, "mahsulot sotish bilan cheklanmaydi,", 39.9],
  [39.9, "ularga qiymat berishga harakat qiladi.", 42.18],
  [47.86, "Unutmang: mijozni bir marta", 49.54],
  [49.54, "aldash mumkin,", 51.28],
];

export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
