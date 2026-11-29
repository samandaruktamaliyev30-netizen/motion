import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts it to the new alphabet).
// [start sec, text, end sec]. Lines covered by the title or a motion insert are left out on purpose.
const SRC: [number, string, number][] = [
  [3.2, "insonning yo‘qligida ham", 4.81],
  [4.81, "unga bo‘lgan hurmatini saqlash,", 7.0],
  [11.76, "Sadoqat 3 narsada namoyon bo‘ladi.", 14.14],
  [17.34, "qiyin paytlarda ham yonida bo‘lish.", 19.38],
  [22.48, "ortidan ham shunday munosabatda bo‘lish.", 24.93],
  [32.22, "Sadoqatning eng katta sinovi", 34.21],
  [34.21, "hammasi yaxshi bo‘lganida emas,", 36.44],
  [36.65, "xiyonat qilish imkoniyati bo‘lib,", 38.76],
  [41.64, "Sadoqat — bu kimdir sizni", 43.04],
  [43.04, "kuzatib turgani uchun emas,", 44.84],
];

export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
