import { at } from "./timeline";

// Every spoken line (reference style: captions stay on together with the board). Literary Uzbek, shown in the new alphabet.
const SRC: [number, string, number][] = [
  [0.0, "Ko‘plab tadbirkorlar", 1.3], [1.3, "yangi xodim olishdan juda qo‘rqadi,", 3.02],
  [3.3, "sababi yangi xodim olsa", 5.0], [5.0, "unga oylikni qanday beraman", 6.58], [6.8, "degan muammo bor.", 7.95],
  [7.95, "Aslida, bu muammo biznesda", 10.66], [10.86, "xodimlarning vazifasi", 12.8], [12.8, "va ulardan kutilayotgan natija", 14.95],
  [14.95, "aniq belgilanmaganidan kelib chiqadi.", 17.46],
  [17.7, "Masalan, savdo menejerini", 19.75], [19.75, "ishga oldingiz.", 20.7],
  [20.94, "Lekin unga qancha savdo", 23.2], [23.2, "qilishi kerakligi", 23.95], [24.1, "va natijasiga qarab", 26.2],
  [26.54, "qancha bonus olishi", 27.45], [27.45, "kerakligi belgilanmagan.", 29.38],
  [29.78, "Natijada siz har oy", 31.2], [31.2, "oylik to‘laysiz,", 32.5], [32.78, "lekin xodim biznesingizga", 35.3],
  [35.3, "qancha foyda keltirayotganini", 36.6], [36.6, "bilmaysiz.", 37.54],
  [38.1, "Buning uchun", 38.94], [39.14, "har bir lavozimga", 40.6], [40.6, "aniq vazifa va KPI belgilang.", 43.17],
  [43.17, "Oylikni doimiy", 44.5], [44.5, "va natijaga bog‘liq qismlarga ajrating.", 47.32],
  [47.58, "Masalan, sotuv menejeriga", 49.9], [49.9, "asosiy oylik belgilang,", 51.54], [52.1, "qo‘shimcha bonusni esa", 53.7],
  [54.0, "bajargan savdo rejasiga qarab bering.", 56.47],
  [56.47, "Shunda xodim ko‘proq", 57.8], [57.8, "natija qilishga,", 59.0], [59.0, "biznes esa ko‘proq", 60.3], [60.3, "daromad olishga intiladi.", 61.8],
  [61.8, "Video foydali bo‘lgan bo‘lsa", 63.6], [63.6, "saqlab qo‘ying.", 65.2],
];
export const PHRASES = SRC.map(([s, text, e]) => ({ from: at(s), to: at(e), text }));
