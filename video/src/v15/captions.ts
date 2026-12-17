import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Yer sotib oldingizmi?"],
  [0.9, "Uy qurishdan oldin nimalarni hisobga olish kerakligini bilasizmi?"],
  [3.28, "Ko‘pchilik uy qurishni boshlashdan oldin"],
  [4.9, "uyning necha qavat bo‘lishi"],
  [5.94, "va necha xonadan tashkil topishini o‘ylaydi."],
  [7.82, "Lekin bu hali hammasi emas."],
  [8.98, "Oilangiz necha kishidan iboratligi"],
  [10.62, "va kelajakdagi ehtiyojlarini inobatga olish kerak."],
  [13.04, "Uydagi barcha xonalarning imkon qadar"],
  [15.04, "bir-biriga muvofiq ekanligini ta’minlash kerak."],
  [17.12, "Albatta, qurishdan avval elektr,"],
  [19.2, "kanalizatsiya, isitish tizimlarini"],
  [21.08, "avvaldan loyihaga kiritib chiqish kerak."],
  [23.0, "Eng muhimi, yuqoridagilarni inobatga olgan holda"],
  [25.44, "uyimizning loyihasini rasmiylashtirishimiz zarur."],
  [28.52, "Agar sizga video foydali bo‘lgan bo‘lsa,"],
  [30.36, "obuna bo‘lishni unutmang."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
