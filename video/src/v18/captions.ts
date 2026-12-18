import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

const SRC: [number, string, number][] = [
  [6.8, "degan muammo bor.", 7.95],
  [7.95, "Aslida, bu muammo", 9.5],
  [9.5, "biznesda", 10.66],
  [17.7, "Masalan, savdo menejerini", 19.75],
  [19.75, "ishga oldingiz.", 20.7],
  [29.78, "Natijada siz har oy", 31.2],
  [31.2, "oylik to‘laysiz,", 32.5],
  [32.78, "lekin xodim", 33.94],
  [47.58, "Masalan, sotuv menejeriga", 49.9],
  [49.9, "asosiy oylik belgilang,", 51.54],
  [59.0, "biznes esa ko‘proq", 60.3],
  [60.3, "daromad olishga intiladi.", 61.8],
];
export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
