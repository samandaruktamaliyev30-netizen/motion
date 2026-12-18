// "Tadbirkorlarning eng ojiz tarafi" — source footage/v18/kadr/main.mp4 (Bobodost "40.mp4", 65.4 s, 4K, green-stone set).
// The source already contains joins at 29.60, 43.17 and 61.80 s — each one becomes a styled transition here.
export const FPS = 30;

// pauses ≥0.35 s cut (0.08 s kept each side). Long takes are split so every join gets a framing switch.
const KEEP: [number, number][] = [
  [0.0, 3.02], [3.3, 6.58], [6.8, 10.66], [10.86, 14.95], [14.95, 17.46], [17.7, 18.42], [18.68, 20.7], [20.94, 21.66],
  [21.86, 26.2], [26.54, 29.38], [29.78, 33.94], [34.18, 37.54], [38.1, 38.94], [39.14, 41.9], [42.14, 43.17],
  [43.17, 47.32], [47.58, 48.28], [48.72, 51.54], [52.1, 53.7], [54.0, 56.47], [56.47, 59.0], [59.0, 61.8], [61.8, 65.2],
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

export const FACE = { cx: 540, cy: 640 };
export const LOW = 1130;

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.02) }; // "TADBIRKORLARNING ENG OJIZ TARAFI"

export const BROLL: { src: string; r: { from: number; to: number }; trim: number }[] = [
  { src: "v18/b8.mp4", r: r(17.7, 20.7), trim: 0.5 }, // savdo menejerini ishga oldingiz
  { src: "v18/b13.mp4", r: r(29.78, 33.94), trim: 0 }, // har oy oylik to'laysiz
  { src: "v18/b9.mp4", r: r(47.58, 51.54), trim: 0 }, // sotuv menejeriga asosiy oylik
  { src: "v18/b16.mp4", r: r(59.0, 61.8), trim: 1.5 }, // biznes ko'proq daromad
];

export const M = {
  fear: r(3.3, 6.58),
  blank: r(10.86, 17.46),
  sales: r(20.94, 29.38),
  payroll: r(34.18, 37.54),
  kpi: r(38.1, 43.17),
  split: r(43.17, 47.32),
  plan: r(52.1, 56.47),
  win: r(56.47, 59.0),
  save: r(61.8, 65.2),
};

// framing alternates wide ↔ close at every join; transition style cycles (see Biznes component).
export const SHOTS: [number, number, number][] = CLIPS.map((c, i) => [c.out, c.out + c.srcEnd - c.srcStart, i % 2 === 0 ? 1.0 : 1.18]);
