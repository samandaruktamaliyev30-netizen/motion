import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Literary Uzbek (converted to the new alphabet on screen). Lines carried by the title / slates / motion are left out.
const SRC: [number, string, number][] = [
  [6.6, "Sotuvni oshirish uchun shunchaki", 7.85],
  [17.3, "tahlil qilib,", 18.1],
  [18.32, "muammo qayerdaligini aniqlaysiz.", 20.4],
  [24.44, "va ular uchun kuchli", 25.55],
  [25.55, "savdo taklifini yaratasiz.", 27.28],
  [31.12, "e’tirozlarni yopish", 32.36],
  [32.64, "va bitimni yakunlashgacha bo‘lgan", 34.84],
  [35.1, "sotuv texnologiyasini yo‘lga qo‘yasiz.", 36.96],
];

export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
