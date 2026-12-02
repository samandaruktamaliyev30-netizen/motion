import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; captions convert it to the new alphabet). [start, text, end] in source seconds.
// Most lines are carried by motion inserts; captions fill the gaps between them.
const SRC: [number, string, number][] = [
  [16.96, "Ya’ni bir marta kelgan xaridorni", 18.98],
  [18.98, "qayta olib kelish tizimi mavjud emas.", 21.4],
];

export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
