import { s } from "./timeline";

// Corrected transcript (dialect written in standard Uzbek), word starts in seconds of cut.mp4.
type W = [string, number];
const SRC: { words: W[]; end: number }[] = [
  { words: [["Agar", 0.0], ["siz", 0.21], ["*biznes", 0.35]], end: 0.53 },
  { words: [["*egasi", 0.53], ["bo‘lsangiz,", 0.74]], end: 1.24 },
  { words: [["bu", 1.24], ["videoni", 1.34], ["o‘tkazib", 1.63]], end: 1.97 },
  { words: [["yubormasdan", 1.97]], end: 2.37 },
  { words: [["*oxirigacha", 2.37], ["ko‘ring.", 2.69]], end: 3.12 },
  { words: [["*Bayram", 3.12], ["yaqin.", 3.53]], end: 3.81 },
  { words: [["Bayram", 3.81], ["munosabati", 4.28]], end: 4.9 },
  { words: [["bilan", 4.9], ["*ikkita", 5.23], ["*biznes", 5.51]], end: 5.72 },
  { words: [["egasiga", 5.72]], end: 6.28 },
  { words: [["men", 6.28], ["*target", 6.47], ["*xizmatini", 6.72]], end: 7.26 },
  { words: [["*bepul", 7.26], ["qilib", 7.51]], end: 7.78 },
  { words: [["bermoqchiman.", 7.78]], end: 8.46 },
  { words: [["Ya’ni", 8.46], ["qanaqa?", 8.7]], end: 8.89 },
  { words: [["Targetga", 8.89], ["nima", 9.4], ["xizmat", 9.6]], end: 9.92 },
  { words: [["kiradigan", 9.92], ["bo‘lsa,", 10.34]], end: 10.62 },
  { words: [["*hammasi", 10.62], ["*tekin.", 11.01]], end: 11.42 },
  { words: [["*Target", 11.42], ["*sozlash,", 11.93]], end: 12.63 },
  { words: [["*kreativ", 12.63], ["yozish,", 13.57]], end: 14.42 },
  { words: [["raqobatchilardan", 14.42]], end: 15.07 },
  { words: [["*kuchliroq", 15.07], ["*offer", 15.38]], end: 15.61 },
  { words: [["tayyorlab", 15.61], ["berish —", 16.06]], end: 16.48 },
  { words: [["shularning", 16.48], ["hammasi", 16.85]], end: 17.19 },
  { words: [["*tekin", 17.19], ["bo‘ladi.", 17.45]], end: 17.86 },
  { words: [["Xo‘sh,", 17.86]], end: 18.23 },
  { words: [["bu", 18.23], ["qanday", 18.46]], end: 18.93 },
  { words: [["aniqlanadi?", 18.93]], end: 19.57 },
  { words: [["Menga", 19.57], ["*Direct’imga", 19.79]], end: 20.3 },
  { words: [["o‘z", 20.3], ["*xizmatingizni,", 20.47]], end: 21.31 },
  { words: [["biznes", 21.31]], end: 22.15 },
  { words: [["*yo‘nalishingizni", 22.15], ["va", 22.99]], end: 23.18 },
  { words: [["oyiga", 23.18], ["targetga", 24.09]], end: 24.54 },
  { words: [["ishlatadigan", 24.54]], end: 24.99 },
  { words: [["*budjetingizni", 24.99], ["yozib", 25.52]], end: 25.78 },
  { words: [["chiqing.", 25.78]], end: 26.08 },
  { words: [["Men", 26.08], ["ularni", 26.65], ["ko‘rib", 26.93]], end: 27.22 },
  { words: [["chiqaman,", 27.22]], end: 27.51 },
  { words: [["o‘zimning", 27.51]], end: 28.09 },
  { words: [["*kriteriyalarim", 28.09], ["va", 29.98]], end: 30.1 },
  { words: [["*filtrlarim", 30.1], ["bor.", 30.62]], end: 30.78 },
  { words: [["Shularga", 30.78], ["*mos", 31.26], ["kelgan", 31.5]], end: 31.77 },
  { words: [["bo‘lsangiz,", 31.77]], end: 32.3 },
  { words: [["xohlasangiz,", 32.3]], end: 32.83 },
  { words: [["siz", 32.83], ["bilan", 33.0], ["*yil", 33.24]], end: 33.41 },
  { words: [["*oxirigacha", 33.41]], end: 33.84 },
  { words: [["ishni", 33.84], ["*boshlaymiz.", 34.22]], end: 34.77 },
  { words: [["Bu", 35.84], ["videoni", 35.98], ["*biznes", 36.19]], end: 36.54 },
  { words: [["*egalariga", 36.54], ["yuborib", 36.88]], end: 37.19 },
  { words: [["qo‘ying,", 37.19]], end: 37.55 },
  { words: [["va", 37.55], ["video", 37.65], ["foydali", 37.87]], end: 38.14 },
  { words: [["bo‘lgan", 38.14], ["bo‘lsa,", 38.36]], end: 38.57 },
  { words: [["menga", 38.57], ["*obuna", 38.73]], end: 38.93 },
  { words: [["bo‘lishni", 38.93], ["unutmang.", 39.2]], end: 38.63 + 1.0333 },
];

export type Word = { text: string; key: boolean; from: number };
export type Page = { words: Word[]; from: number; to: number };
// "va yanvar oyidan" (34.77–35.80) was cut out of the footage; later times shift back.
const CUT_A = 34.7667, CUT_LEN = 35.8 - 34.7667;
const sh = (t: number) => (t >= 35.8 ? t - CUT_LEN : Math.min(t, CUT_A));
export const PAGES: Page[] = SRC.map((p) => ({
  words: p.words.map(([t, sec]) => ({ text: t.replace(/^[*]/, ""), key: t.startsWith("*"), from: s(sh(sec)) })),
  from: s(sh(p.words[0][1])),
  to: s(sh(p.end)),
}));
