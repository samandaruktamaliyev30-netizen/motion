import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Yer sotib oldingizmi?"],
  [0.92, "Uy qurishdan oldin nimalarni hisobga olish kerakligini bilasizmi?"],
  [3.34, "Ko‘pchilik uy qurishni boshlashdan oldin"],
  [4.98, "uyning necha qavat bo‘lishi"],
  [6.08, "va necha xonadan tashkil topishini o‘ylaydi."],
  [7.96, "Lekin bu hali hammasi emas."],
  [9.18, "Oilangiz necha kishidan iboratligi"],
  [10.82, "va kelajakdagi ehtiyojlarini inobatga olish kerak."],
  [13.24, "Uydagi barcha xonalarning imkon qadar"],
  [15.16, "bir-biriga muvofiq ekanligini ta’minlash kerak."],
  [17.26, "Albatta, qurishdan avval elektr,"],
  [19.24, "kanalizatsiya, isitish tizimlarini"],
  [21.04, "avvaldan loyihaga kiritib chiqish kerak."],
  [22.98, "Eng muhimi, yuqoridagilarni inobatga olgan holda"],
  [25.34, "uyimizning loyihasini rasmiylashtirishimiz zarur."],
  [28.14, "Agar sizga video foydali bo‘lgan bo‘lsa,"],
  [29.86, "obuna bo‘lishni unutmang."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
