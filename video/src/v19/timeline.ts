// "Xodimlar nega ishdan ketadi" — source footage/v19/kadr/main.mp4 (Bobodost "41.mp4", 64.6 s, 4K, warm-wood set).
// Source joins at 11.07, 26.07, 36.33, 41.30, 46.57, 53.27, 61.77 s become styled transitions.
export const FPS = 30;

const KEEP: [number, number][] = [
  [0.4, 3.76], [4.06, 6.0], [6.32, 10.66], [11.06, 15.47], [15.47, 17.66], [17.88, 21.74], [22.08, 26.07], [26.07, 27.28],
  [27.54, 30.66], [31.02, 33.84], [34.08, 36.33], [36.33, 37.12], [37.5, 41.3], [41.3, 42.16], [42.5, 46.57], [46.57, 47.44],
  [47.84, 49.92], [50.18, 53.08], [53.26, 54.44], [54.72, 56.86], [57.12, 58.78], [58.78, 61.77], [61.77, 64.55],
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
export const FACE = { cx: 540, cy: 640 };

export const SHOTS: [number, number, number][] = CLIPS.map((c, i) => [c.out, c.out + c.srcEnd - c.srcStart, i % 2 === 0 ? 1.0 : 1.18]);

// One white timeline slate for all 3 tips: the speaker shrinks once into the top card and stays still,
// the numbered cards below slide sideways 1 → 2 → 3 on each tip, then the speaker grows back once.
export const SLATE = { r: r(37.5, 53.08), tips: [at(37.5), at(42.5), at(47.84)] };
export const TAIL = 30; // hold after the last word so the CTA finishes
export const TOTAL = DURATION + TAIL;
