// "Boboqulov innovatsion maktabi" e'loni — source footage/v21/kadr/main.mp4 (Bobodost "53.mp4", 69.5 s, 4K, white-wall set).
// Source joins at 4.53, 17.73, 22.67, 31.33, 36.93, 57.90, 61.13, 65.13 s; pauses >= 0.35 s cut (0.08 s kept each side).
export const FPS = 30;

const KEEP: [number, number][] = [
  [0.0, 4.53], [4.53, 15.38], [15.62, 17.5], [17.82, 22.42], [23.02, 25.82], [26.08, 29.26], [29.6, 31.06], [31.33, 36.78],
  [37.04, 41.44], [41.68, 57.9], [57.9, 61.13], [61.13, 65.13], [65.13, 69.38],
];
export const CLIPS: { srcStart: number; srcEnd: number; out: number }[] = (() => {
  let out = 0;
  return KEEP.map(([a, b]) => {
    const c = { srcStart: Math.round(a * FPS), srcEnd: Math.round(b * FPS), out };
    out += c.srcEnd - c.srcStart;
    return c;
  });
})();
const lastClip = CLIPS[CLIPS.length - 1];
export const DURATION = lastClip.out + lastClip.srcEnd - lastClip.srcStart;

export const at = (sec: number): number => {
  const f = Math.round(sec * FPS);
  for (const c of CLIPS) {
    if (f < c.srcStart) return c.out;
    if (f < c.srcEnd) return c.out + (f - c.srcStart);
  }
  return DURATION;
};
export const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

// After the last word: a fully animated end card with the founder's quote (not a frozen frame).
export const END = 165;
export const TOTAL = DURATION + END;

export type Cut = { file: string; from: number; to: number; trim: number };
export const BROLL: Cut[] = [
  { file: "e3", from: 17.82, to: 21.6, trim: 0 }, // ta'lim sohasi — sinfxona, yozayotgan o'quvchilar
  { file: "e1", from: 31.33, to: 36.78, trim: 0.3 }, // sifatli, zamonaviy, tizimli — ustoz va o'quvchi
  { file: "e2a", from: 37.04, to: 39.0, trim: 0 }, // yangi maktab emas — doska oldida ustoz
  { file: "e2b", from: 39.0, to: 41.44, trim: 0.5 }, // yangicha yondashuv — raqamli geometriya
  { file: "e4", from: 49.56, to: 55.7, trim: 0 }, // o'z ko'zingiz bilan ko'ring — ona va qiz
];
