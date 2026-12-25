import { at, DURATION } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Corrected transcript (literary Uzbek; StyleCaptions converts to the new alphabet).
const SRC: [number, string][] = [
  [0.0, "Remont pod klyuch buyurtma qildingizmi?"],
  [1.72, "Xo‘sh, oxirida nimaga ega bo‘lishingiz kerak?"],
  [3.7, "Remont pod klyuch bu shunchaki devorga oboy yopishtirish"],
  [6.42, "yoki polga laminat yotqizish emas."],
  [8.46, "Birinchisi, demontaj va qora ishlar."],
  [10.82, "Ikkinchisi, elektr, santexnika va boshqa kommunikatsiyalarni o‘rnatish."],
  [14.88, "Uchinchisi, pol, devor va shiftlarni toza pardozlash ishlari."],
  [18.9, "To‘rtinchisi, eshiklar, yoritish va santexnika jihozlarini o‘rnatish."],
  [24.0, "Beshinchisi, bajarilgan ishlarni tekshirish va obyektni topshirish."],
  [28.06, "Lekin mebel va maishiy texnika har doim ham bu xizmatga kirmaydi."],
  [31.9, "Buni shartnomada aniqlash kerak bo‘ladi."],
  [34.08, "Agar sizga ham to‘liq remont pod klyuch xizmati kerak bo‘lsa,"],
  [36.86, "kommentariyaga plyus belgisini qoldiring."],
];

export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: at(s),
  to: i + 1 < SRC.length ? at(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
