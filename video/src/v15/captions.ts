import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Literary Uzbek; captions convert to the new alphabet. Lines carried by the title / slates / motion are left out.
const SRC: [number, string, number][] = [
  [7.72, "Lekin bir narsani ishonch bilan", 9.08],
  [9.08, "ayta olamanki,", 9.98],
  [10.0, "biz shuncha vaqtdan beri", 11.1],
  [11.1, "tayyorlab kelgan", 12.0],
  [14.56, "Shuning uchun siz", 15.4],
  [15.4, "ushbu yangilikdan", 16.4],
  [25.0, "Bizni kuzatishda davom eting,", 26.0],
];

export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
