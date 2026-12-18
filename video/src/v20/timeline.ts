// "Talabi yo'qolmaydigan 5 ta biznes" — source footage/v20/kadr/main.mp4 (Bobodost "42.mp4", 55.9 s, 4K, warm-wood set).
// Source joins at 7.97, 16.13, 23.70, 30.63, 40.97, 47.17 s; pauses >= 0.35 s are cut (0.08 s kept each side).
export const FPS = 30;

const KEEP: [number, number][] = [
  [0.0, 7.97], [7.97, 8.84], [9.16, 10.48], [10.8, 16.13], [16.13, 17.06], [17.32, 18.48], [18.74, 19.48], [19.68, 23.7],
  [23.7, 26.98], [27.36, 30.63], [30.63, 31.72], [31.96, 33.34], [33.54, 40.72], [40.97, 43.16], [43.46, 47.17],
  [47.17, 52.84], [53.06, 55.84],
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

export const TAIL = 0; // video ends right after the last word (no frozen frame)
export const TOTAL = DURATION + TAIL;

/* The 5 businesses: badge = "N-chisi, <name>" on the speaker, then hard cut to the B-roll while he explains. */
export type Cut = { file: string; from: number; to: number; trim: number };
export const STEPS: { name: string; sub: string; badge: [number, number]; broll: Cut[] }[] = [
  { name: "Oziq-ovqat", sub: "biznesi", badge: [7.97, 10.48], broll: [{ file: "c6", from: 10.8, to: 16.13, trim: 0.2 }] },
  { name: "Tozalash", sub: "xizmati", badge: [16.13, 18.48], broll: [{ file: "c1", from: 18.74, to: 23.7, trim: 0 }] },
  { name: "Go‘zallik", sub: "va sartaroshxona", badge: [23.7, 26.98], broll: [{ file: "c4", from: 27.36, to: 30.63, trim: 1.5 }] },
  {
    name: "Ta’mirlash", sub: "xizmatlari", badge: [30.63, 33.34],
    // phone repair and washing-machine repair intercut
    broll: [
      { file: "c2", from: 33.54, to: 35.05, trim: 0.3 },
      { file: "c5", from: 35.05, to: 36.6, trim: 0.2 },
      { file: "c2", from: 36.6, to: 37.95, trim: 4.4 },
      { file: "c5", from: 37.95, to: 39.25, trim: 3.6 },
      { file: "c2", from: 39.25, to: 40.72, trim: 9.6 },
    ],
  },
  { name: "Ko‘chmas mulk", sub: "ijara va qiymat", badge: [40.97, 43.16], broll: [{ file: "c3", from: 43.46, to: 49.59, trim: 0.1 }] },
];
