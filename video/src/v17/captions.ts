import { at } from "./timeline";
import type { Phrase } from "../shared/StyleCaptions";

// Literary Uzbek (shown in the new alphabet). Lines carried by the title / motion are left out.
const SRC: [number, string, number][] = [
  [15.92, "Tasavvur qiling,", 16.94],
  [17.16, "xodim bitta vazifani bajarishi kerak,", 19.5],
  [23.96, "Natijada xodim kimning gapiga", 25.6],
  [25.6, "kirishni bilmaydi,", 27.04],
  [27.3, "ishlar chalkashib ketadi", 28.9],
  [28.9, "va mas’uliyat yo‘qoladi.", 30.42],
  [49.0, "Shundagina biznes egasi", 50.9],
  [50.9, "har bir xodimning ishiga", 52.6],
  [52.6, "aralashib yurmaydi", 54.52],
  [54.88, "va biznes tartibli", 55.92],
  [56.22, "ishlay boshlaydi.", 57.1],
];
export const PHRASES: Phrase[] = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
