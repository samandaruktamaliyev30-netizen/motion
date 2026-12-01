// "Biznesdagi ikki xil odam" — source footage/v10/kadr/main.mp4 (Bobodost, "6.mp4", 64.9 s, 4K).
// public/v10/raw.mp4 = 4K crop x 193..1965, rows 0..3150 (speaker centred: body+face median at x≈540), 1080x1920, no face processing.
// faceTrack.ts was measured on the earlier x 126 crop — it is only used for close-up offsets, which assume that crop.
// Voice untouched; only two pauses are cut.
import { FACE_X } from "./faceTrack";

export const FPS = 30;

const KEEP: [number, number][] = [
  [0, 20.44],
  [20.62, 28.13],
  [28.36, 64.9],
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

// Full frame: face centre (540, 810), chin ≈ 990. Overlays sit low on the chest (user-approved position).
export const FACE = { cx: 540, cy: 810 };
export const LOW = 1210;
// Split screen: speaker in the top half (moved up so the face sits at ≈ y 430), B-roll in the bottom half.
export const SEAM = 960;
export const SPLIT_SHIFT = -380;

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.0) };

// Split-screen block and the clips in its bottom half.
export const SPLIT = r(4.82, 45.6);
export type Trans = "zoom" | "whip" | "slide";
export const BROLL: { name: string; src: string; r: { from: number; to: number }; t: Trans; pos?: string }[] = [
  { name: "Uchrashuv (muammolarni hal qiladi)", src: "v10/meet.mp4", r: r(4.82, 8.6), t: "slide" },
  { name: "Muhr (tavakkal qiladi)", src: "v10/stamp.mp4", r: r(8.6, 10.08), t: "whip" },
  { name: "Pul (pul va vaqtini sarflaydi)", src: "v10/money.mp4", r: r(10.08, 13.3), t: "zoom" },
  { name: "Xafa odam (xotinidan e'tiroz)", src: "v10/sad.mp4", r: r(13.3, 16.42), t: "whip", pos: "50% 30%" },
  { name: "Yangi mashina (qo'shnimiz yangi mashina oldi)", src: "v10/car.mp4", r: r(16.42, 20.44), t: "zoom", pos: "50% 45%" },
  { name: "Xotirjam ishbilarmon (xotirjamlik)", src: "v10/walk.mp4", r: r(20.62, 24.28), t: "whip", pos: "50% 35%" },
  { name: "Olqish (qo'llab-quvvatlaydigan inson)", src: "v10/team.mp4", r: r(24.28, 28.13), t: "slide", pos: "50% 30%" },
  { name: "Stress (stress va charchoq)", src: "v10/stress1.mp4", r: r(28.36, 32.16), t: "whip", pos: "50% 30%" },
  { name: "Stress (noto'g'ri qarorlar)", src: "v10/stress2.mp4", r: r(32.16, 39.56), t: "zoom", pos: "50% 25%" },
  { name: "Ishonchli (yangi energiya bilan)", src: "v10/energy.mp4", r: r(39.56, 45.6), t: "whip", pos: "50% 25%" },
];

// Labels on the seam: which entrepreneur we are talking about.
export const WHO: { n: 1 | 2; r: { from: number; to: number } }[] = [
  { n: 1, r: r(13.3, 20.44) },
  { n: 2, r: r(20.62, 28.13) },
  { n: 1, r: r(28.36, 39.56) },
  { n: 2, r: r(39.56, 45.6) },
];

// Motion inserts (subtitles hidden while each is on screen).
export const M = {
  two: r(4.82, 6.94), // "Ikki tadbirkorni tasavvur qiling"
  home: r(49.22, 55.62), // "uy … u yo kuch oladigan maskan, yo energiyasini yo'qotadigan joy"
  share: { from: at(61.5), to: DURATION }, // "yaqinlaringizga yuborib qo'ying"
};

// Camera (same method as KimBilanBiznes): wide 1.0 ↔ close-up 1.15 alternate at every cut, also inside the split screen.
const SHOTS_SRC: [number, number, number, number][] = [
  [0, 3.0, 1.0, 1.02],
  [3.0, 4.82, 1.15, 1.15],
  [4.82, 13.3, 1.0, 1.02],
  [13.3, 20.44, 1.15, 1.15],
  [20.62, 28.13, 1.0, 1.02],
  [28.36, 39.56, 1.15, 1.15],
  [39.56, 45.6, 1.0, 1.02],
  [45.6, 49.22, 1.15, 1.15],
  [49.22, 55.72, 1.0, 1.02],
  [55.72, 58.34, 1.15, 1.15],
  [58.34, 61.5, 1.0, 1.02],
  [61.5, 66, 1.15, 1.15],
];
export const SHOTS: [number, number, number, number][] = SHOTS_SRC.map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

// Close-ups use public/v10/raw_close.mp4 (cut from the 4K master: sharp, 1312x1920, raw x −30…1109 at 1.15x)
// and stand perfectly still: one fixed horizontal offset per shot (median face position in that shot).
export const CLOSE_W = 1312;
const median = (v: number[]) => [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)];
export const CLOSE_TX: number[] = SHOTS_SRC.map(([a, b, s0]) => {
  if (s0 < 1.1) return 0;
  const i0 = Math.round((a * FPS) / 3);
  const xs = FACE_X.slice(i0, Math.max(i0 + 1, Math.round((b * FPS) / 3)));
  // centre between face and body (his body sits ~26 px left of his face in the close-up)
  return Math.max(-(CLOSE_W - 1080), Math.min(0, Math.round(540 - (median(xs) + 30) * 1.15 + 13)));
});
