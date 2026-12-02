// "Biznesdagi eng katta xatolardan biri — mijozga faqat pul manbai sifatida qarash"
// source footage/v13/kadr/main.mp4 (Bobodost, "10.mp4", 58.7 s, 4K, teal studio).
// public/v13/raw.mp4       = 4K crop x 182..1954, rows 0..3150 → 1080x1920 (speaker centred), no face processing.
// public/v13/raw_close.mp4 = 4K crop x 98..2037, rows 122..2985 → 1300x1920 (sharp still 1.1x close-up, raw x −51…1131).
// Voice untouched; every pause ≥ 0.35 s cut (0.08 s kept each side). Method = KimBilanBiznes / BiznesEgasimisiz.
import { FACE_X } from "./faceTrack";

export const FPS = 30;

const KEEP: [number, number][] = [
  [0, 5.04],
  [5.48, 10.74],
  [11.02, 17.42],
  [17.74, 18.98],
  [19.22, 23.0],
  [23.2, 24.84],
  [25.04, 30.16],
  [30.82, 35.68],
  [36.32, 42.18],
  [42.46, 55.46],
  [55.78, 58.68],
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

// Speaker: face centre (540, 820), chin ≈ 990. Overlays low on the chest (user-approved position).
export const FACE = { cx: 540, cy: 820 };
export const LOW = 1210;
// Split screen: speaker in the top half (moved up so the face sits at ≈ y 430), B-roll in the bottom half.
export const SEAM = 960;
export const SPLIT_SHIFT = -390;

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.0) };

// Split-screen blocks (user: speaker on top, matching shot below).
export const SPLITS = [
  r(5.48, 10.74), // "kiyim do'konida ham, restoranlarda ham va boshqa bizneslarda ham seziladi"
  r(17.74, 23.0), // "Ba'zilari esa tezroq sotish va mijozning pulini olishga harakat qiladi"
];
export const PANEL: { name: string; src: string; r: { from: number; to: number }; pos?: string }[] = [
  { name: "Kiyim do'koni", src: "v13/clothes.mp4", r: r(5.48, 7.27) },
  { name: "Restoran", src: "v13/restaurant.mp4", r: r(7.27, 8.6) },
  { name: "Boshqa bizneslar (kafe, jamoa)", src: "v13/cafe.mp4", r: r(8.6, 10.74), pos: "50% 40%" },
  { name: "Kengash — tezroq sotish (25c9…)", src: "v13/board.mp4", r: r(17.74, 23.0), pos: "50% 45%" },
];

// Motion inserts (subtitles hidden while each is on screen).
export const M = {
  money: r(3.0, 5.04), // "mijozga faqat pul manbai sifatida qarash"
  help: r(12.07, 17.42), // "Ba'zi tadbirkorlar mijozga chin dildan yordam berishga … harakat qiladi"
  kinetic: r(23.2, 24.84), // "Lekin mijoz ahmoq emas." — kinetic words
  sense: r(25.04, 30.16), // "Sizga uning ehtiyoji muhimmi yoki puli muhimmi — darrov sezadi"
  grow: r(42.46, 47.54), // "xizmat sifati, mijozlar ishonchi va biznes obro'si oshadi"
  trust: r(51.28, 55.46), // "…ishonchini qozonsangiz, u qayta-qayta sizdan sotib oladi"
  cta: { from: at(55.78), to: DURATION }, // "Izohlarda fikringizni qoldiring"
};

// Wide 1.0 ↔ close-up 1.1 alternate at every cut (1.1, not 1.15: his gestures stay in frame); every shot is still.
const SHOTS_SRC: [number, number, number, number][] = [
  [0, 3.0, 1.0, 1.0],
  [3.0, 5.48, 1.1, 1.1],
  [5.48, 11.02, 1.0, 1.0],
  [11.02, 17.74, 1.1, 1.1],
  [17.74, 19.22, 1.0, 1.0],
  [19.22, 23.2, 1.1, 1.1],
  [23.2, 25.04, 1.0, 1.0],
  [25.04, 30.82, 1.1, 1.1],
  [30.82, 36.32, 1.0, 1.0],
  [36.32, 42.46, 1.1, 1.1],
  [42.46, 55.78, 1.0, 1.0],
  [55.78, 60, 1.1, 1.1],
];
export const SHOTS: [number, number, number, number][] = SHOTS_SRC.map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

export const CLOSE_W = 1300;
const median = (v: number[]) => [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)];
export const CLOSE_TX: number[] = SHOTS_SRC.map(([a, b, s0]) => {
  if (s0 < 1.05) return 0;
  const i0 = Math.round((a * FPS) / 3);
  const xs = FACE_X.slice(i0, Math.max(i0 + 1, Math.round((b * FPS) / 3)));
  return Math.max(-(CLOSE_W - 1080), Math.min(0, Math.round(540 - (median(xs) + 51) * 1.1)));
});
