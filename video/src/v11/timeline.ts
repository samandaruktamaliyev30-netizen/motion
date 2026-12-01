// "Nega bizneslar tez rivojlanmaydi" — source footage/v11/kadr/main.mp4 (Bobodost, "7.mp4", 66.2 s, 4K).
// public/v11/raw.mp4 = 4K crop x 214..1986, rows 0..3150 (speaker centred: body+face median at x≈540), 1080x1920, no face processing.
// faceTrack.ts was measured on the earlier x 270 crop — it is only used for close-up offsets, which assume that crop.
// Voice untouched. Cuts: short pauses + a repeated sentence (52.25–57.45 said twice → keep the second take).
import { FACE_X } from "./faceTrack";

export const FPS = 30;

const KEEP: [number, number][] = [
  [0, 13.91],
  [14.14, 20.23],
  [20.36, 24.99],
  [25.19, 46.39],
  [46.55, 52.25],
  [57.45, 66.2],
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

// Speaker: face centre (540, 810), chin ≈ 990. Overlays low on the chest (user-approved position).
export const FACE = { cx: 540, cy: 810 };
export const LOW = 1210;

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.0) };

// Voice-over read from the phone: phone in shot 14.1–28.85 s (source) → fully covered by B-roll.
export type Trans = "zoom" | "whip" | "slide";
export const BROLL: { name: string; src: string; r: { from: number; to: number }; t: Trans; pos?: string }[] = [
  { name: "Uchrashuv (hozir tushuntiraman)", src: "v11/meet.mp4", r: r(14.14, 16.4), t: "zoom" },
  { name: "Ishbilarmon (biznes qildim deb o'ylashadi)", src: "v11/walk.mp4", r: r(16.4, 20.23), t: "whip" },
  { name: "Ko'milgan xodim (tizimlashmagan, har kuni ishga)", src: "v11/overload.mp4", r: r(20.36, 25.19), t: "slide" },
  { name: "Kalkulyator (hisob-kitob)", src: "v11/calc.mp4", r: r(25.19, 27.2), t: "whip" },
  { name: "Pul (xodimlarga oylik)", src: "v11/money.mp4", r: r(27.2, 28.95), t: "zoom" },
];
export const BROLL_END = at(28.95);

// Motion inserts (subtitles hidden while each is on screen).
export const M = {
  percent: r(5.2, 9.81), // "Xo'sh, ulardan necha foizi o'z daromadini ko'paytirib…"
  dayOff: r(32.12, 35.1), // "bir kun ishga bormasa ham ta'sir qiladi"
  noSystem: r(35.12, 39.12), // full-screen red card: "Ya'ni, bu o'z biznesiga to'g'ri tizim qura olmaganidan kelib chiqadi"
  book: r(46.55, 61.3), // "15 yillik tajribam asosida … ensiklopediyamni yaratdim … barcha ma'lumotlar mavjud"
  cta: { from: at(61.32), to: DURATION }, // "sotib olish uchun pastdagi tugmani bosib…"
};

const SHOTS_SRC: [number, number, number, number][] = [
  [0, 3.0, 1.0, 1.02],
  [3.0, 5.2, 1.15, 1.15],
  [5.2, 9.81, 1.0, 1.02],
  [9.81, 14.14, 1.15, 1.15],
  [28.95, 32.12, 1.0, 1.02],
  [32.12, 35.12, 1.15, 1.15],
  [35.12, 39.12, 1.0, 1.02],
  [39.12, 46.55, 1.15, 1.15],
  [46.55, 57.45, 1.0, 1.02],
  [57.45, 61.32, 1.15, 1.15],
  [61.32, 67, 1.0, 1.02],
];
export const SHOTS: [number, number, number, number][] = SHOTS_SRC.map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

// Close-ups use public/v11/raw_close.mp4 (cut from the 4K master: sharp, 1312x1920, raw x −30…1109 at 1.15x)
// and stand perfectly still: one fixed horizontal offset per shot (median face position in that shot).
export const CLOSE_W = 1312;
const median = (v: number[]) => [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)];
export const CLOSE_TX: number[] = SHOTS_SRC.map(([a, b, s0]) => {
  if (s0 < 1.1) return 0;
  const i0 = Math.round((a * FPS) / 3);
  const xs = FACE_X.slice(i0, Math.max(i0 + 1, Math.round((b * FPS) / 3)));
  // centre between face and body (his body sits ~27 px left of his face in the close-up)
  return Math.max(-(CLOSE_W - 1080), Math.min(0, Math.round(540 - (median(xs) + 30) * 1.15 + 14)));
});
