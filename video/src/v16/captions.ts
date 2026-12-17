import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Qurilish kompaniyangiz bormi?"],
  [1.3, "Unda siz uchun maxsus taklifimiz bor."],
  [3.2, "Qurilish jarayonida arxitektura, fasad"],
  [5.58, "va interyer loyihalarga alohida e’tibor qaratish kerak."],
  [8.38, "Chunki sifatli loyiha"],
  [9.74, "qurilishning eng muhim bosqichlaridan biri."],
  [12.16, "A.D.C Studio qurilish kompaniyalari bilan"],
  [14.02, "hamkorlik qilishga tayyor."],
  [15.56, "Biz arxitektura, fasad va interyer loyihalarini ishlab chiqamiz."],
  [18.84, "Siz esa qurilish ishlariga e’tibor qaratib,"],
  [21.2, "loyihalash jarayonini esa bizning jamoamizga"],
  [23.1, "ishonib topshirishingiz mumkin."],
  [24.2, "Agar siz ham ishonchli loyihalash hamkorini izlayotgan bo‘lsangiz,"],
  [27.86, "biz bilan bog‘laning."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
