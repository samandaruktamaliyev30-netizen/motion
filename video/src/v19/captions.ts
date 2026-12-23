import { DURATION, HOOK, t56 } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// The other studio's claim (hook), literary Uzbek; StyleCaptions converts to the new alphabet.
const H: [number, string][] = [
  [0.0, "Lyuboy, lyuboy dizaynerlar bilan"],
  [2.54, "raqobatlasha olamiz."],
  [3.76, "Men bu gapimga javob beraman."],
];
export const HOOK_PHRASES: Phrase[] = H.map(([s, text], i) => ({
  from: Math.round(s * 30),
  to: i + 1 < H.length ? Math.round(H[i + 1][0] * 30) : HOOK - 2,
  text,
}));

const SRC: [number, string][] = [
  [0.0, "Bozorda arzon narxda dizayn taklif qiladigan ustalar ko‘p."],
  [2.96, "Lekin ba’zilari sizga faqat planirovka"],
  [5.18, "yoki sifatsiz 3D taqdim qilishadi."],
  [7.0, "Natijada, remont boshlanganda ko‘plab savollar"],
  [9.54, "va qo‘shimcha xarajatlar paydo bo‘ladi."],
  [11.02, "Ishchi chizmalar va smeta"],
  [12.64, "oqibatda baribir alohida hisoblanadi."],
  [16.64, "Bizning maqsadimiz — remont jarayonidagi"],
  [18.34, "muammolarni kamaytiradigan"],
  [19.68, "to‘liq loyihani tayyorlash."],
  [20.88, "Siz ham kvartira, ofis hamda noturar obyektlaringiz uchun"],
  [24.36, "professional jamoadan"],
  [25.58, "professional interyer dizayn xizmatini xohlasangiz,"],
  [27.62, "pastdagi tugmani bosing va bepul konsultatsiyadan o‘ting."],
];
export const PHRASES: Phrase[] = SRC.map(([s, text], i) => ({
  from: t56(s),
  to: i + 1 < SRC.length ? t56(SRC[i + 1][0]) : DURATION - 2,
  text,
}));
