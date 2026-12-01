// "Kim bilan biznes qurib bo'lmaydi?" — source footage/v9/kadr/main.mp4 (Bobodost, "3.mp4", 82.5 s, 4K).
// public/v9/raw.mp4 = 4K crop x 224..1996, rows 0..3150 (black strip under the desk removed, speaker centred)
// scaled to 1080x1920 — no face processing (user: keep the natural skin colour). Voice untouched; only pauses are cut (CLIPS).
import { FACE_X } from "./faceTrack";

export const FPS = 30;

const KEEP: [number, number][] = [
  [0, 10.41],
  [10.6, 18.46],
  [18.62, 23.25],
  [23.47, 41.29],
  [41.46, 44.68],
  [44.97, 52.76],
  [52.98, 74.79],
  [77.36, 82.3], // 74.97–77.36: an aborted first take of "Siz yana qanday…" (+ "imm" and a pause) — only the full retake is kept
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

/** Source seconds → output frame (times inside a cut snap to the next clip). */
export const at = (sec: number): number => {
  const f = Math.round(sec * FPS);
  for (const c of CLIPS) {
    if (f < c.srcStart) return c.out;
    if (f < c.srcEnd) return c.out + (f - c.srcStart);
  }
  return DURATION;
};

// Speaker: face centre (600, 870), chin ≈ 1005. Text & motion sit on the chest, below the chin.
export const FACE = { cx: 548, cy: 870 };
export const LOW = 1210; // a bit lower on the chest (user)

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.0) };

// Reason 2 is read from the phone: the phone is in shot from 13.6 s to 33.2 s (source) → fully covered by B-roll.
export type Trans = "zoom" | "whip" | "slide";
export const BROLL: { name: string; src: string; trim: number; r: { from: number; to: number }; t: Trans; bw?: boolean }[] = [
  { name: "Kadr: ishbilarmon (mavqe, boylik)", src: "v9/k4.mp4", trim: 0, r: r(13.6, 18.62), t: "zoom" },
  { name: "Kadr: uchrashuv (ta'sir doirasi keng insonlar)", src: "v9/k2.mp4", trim: 0, r: r(18.62, 23.47), t: "whip" },
  { name: "Kadr: jamoa (foydasi tegmaydigan odamlar)", src: "v9/k3.mp4", trim: 0, r: r(23.47, 28.29), t: "slide", bw: true },
  { name: "Kadr: pul (manfaatni hurmat qiladi)", src: "v9/k1.mp4", trim: 0, r: r(28.29, 33.22), t: "whip", bw: true },
];
export const BROLL_END = at(33.22);

// Factor cards ("1…5" counted on screen) and other motion; subtitles hidden while each is on screen.
export const M = {
  f1: r(3.0, 6.0), // "o'z xatolarini tan olmaydigan odam"
  f2: r(13.68, 16.8), // "odamlarga mavqei va boyligiga qarab…" (over B-roll)
  benefit: r(28.29, 33.0), // "insonni emas, undan keladigan manfaatni hurmat qiladi" (over B-roll)
  f3: r(33.02, 35.58), // "o'rganishni istamaydigan odam"
  f4: r(44.97, 47.3), // "so'zida turmaydigan inson"
  f5: r(56.57, 61.7), // "muvaffaqiyat va qiyinchiliklarda o'zini turlicha tutadigan odam"
  cta: { from: at(79.9), to: DURATION }, // "fikrlaringizni izohlarda yozib qoldiring"
};

// Camera on the speaker (reference style): wide 1.0 ↔ close-up 1.15 alternate at every cut, so jump cuts read as edits.
// Close-ups follow the face horizontally (faceTrack.ts) so a lean never pushes him off-centre.
const SHOTS_SRC: [number, number, number, number][] = [
  [0, 3.0, 1.0, 1.02],
  [3.0, 6.02, 1.15, 1.17],
  [6.02, 10.54, 1.0, 1.02],
  [10.54, 13.6, 1.15, 1.17],
  [33.22, 35.58, 1.0, 1.02],
  [35.58, 41.46, 1.15, 1.17],
  [41.46, 44.97, 1.0, 1.02],
  [44.97, 47.3, 1.15, 1.17],
  [47.3, 52.76, 1.0, 1.02],
  [52.98, 56.57, 1.15, 1.17],
  [56.57, 61.72, 1.0, 1.02],
  [61.72, 68.48, 1.15, 1.17],
  [68.48, 74.88, 1.0, 1.02],
  [77.36, 79.9, 1.15, 1.17],
  [79.9, 83, 1.0, 1.02],
];
export const SHOTS: [number, number, number, number][] = SHOTS_SRC.map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

// Close-ups use public/v9/raw_close.mp4 (cut from the 4K master: sharp, 1312x1920, covers raw x −30…1109 at 1.15x)
// and stand perfectly still: one fixed horizontal offset per shot, from the median face position in that shot.
export const CLOSE_W = 1312;
const median = (v: number[]) => [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)];
export const CLOSE_TX: number[] = SHOTS_SRC.map(([a, b, s0]) => {
  if (s0 < 1.1) return 0;
  const xs = FACE_X.slice(Math.round((a * FPS) / 3), Math.max(Math.round((a * FPS) / 3) + 1, Math.round((b * FPS) / 3)));
  const xClose = (median(xs) + 30) * 1.15;
  return Math.max(-(CLOSE_W - 1080), Math.min(0, Math.round(540 - xClose)));
});

// Music: "my head is empty — i was only temporary (slowed + reverb)" — calm, low-toned (user: Freedom was too playful).
// public/v9/music.wav is cut from 5 s in, so the track opens up right as reason 2 (B-roll) starts.
export const MUSIC_TRIM = 0;
