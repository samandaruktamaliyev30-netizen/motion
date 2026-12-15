import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Ko‘p qavatli turar joy yoki"],
  [1.4, "katta biznes markaz qurayotgan bo‘lsangiz,"],
  [3.32, "interyer dizayn loyihasini oxirgi bosqichga qoldirmang."],
  [6.26, "Aks holda, qurilishdan keyin"],
  [8.08, "ayrim joylarni o‘zgartirishga"],
  [9.68, "va qo‘shimcha xarajatlarga to‘g‘ri keladi."],
  [11.34, "Biz esa katta obyektlar uchun"],
  [12.94, "interyer dizaynni boshidan oxirigacha ishlab chiqamiz."],
  [15.52, "Obyekt maydoni, vazifasi va darajasiga qarab"],
  [18.68, "umumiy konsepsiya, 3D vizualizatsiya"],
  [21.02, "va ishchi chizmalarni tayyorlaymiz."],
  [22.58, "Eng muhimi, loyiha qurilish jarayonida"],
  [24.84, "amalga oshirishga qulay bo‘lishi kerak."],
  [26.86, "Agar siz ham qurilish loyihasi ustida ishlayotgan bo‘lsangiz"],
  [29.48, "va professional dizayn jamoasini izlayotgan bo‘lsangiz,"],
  [31.98, "pastdagi tugmani bosing"],
  [33.04, "va ma’lumot qoldiring."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
