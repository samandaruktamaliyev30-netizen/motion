// "Siz biznes egasimisiz?" — source footage/v12/kadr/main.mp4 (Bobodost, "8.mp4", 66.9 s, 4K).
// public/v12/raw.mp4       = 4K crop x 178..1950, rows 0..3150 (speaker centred), 1080x1920, no face processing.
// public/v12/raw_close.mp4 = 4K crop x 129..1998, rows 185..2925 → 1312x1920 (sharp 1.15x close-up, raw x −30…1109).
// Voice untouched; pauses cut. Method = KimBilanBiznes: still close-ups, wide/close at every cut, hard cuts.
import { FACE_X } from "./faceTrack";

export const FPS = 30;

const KEEP: [number, number][] = [
  [0, 12.54],
  [12.71, 15.3],
  [15.51, 27.47],
  [27.72, 29.38],
  [29.72, 33.27],
  [33.48, 35.06],
  [35.23, 36.18],
  [36.35, 39.72],
  [39.85, 45.83],
  [45.97, 56.26],
  [56.4, 62.39],
  [62.54, 66.9],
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

// Speaker: face centre (540, 865), chin ≈ 1010. Overlays low on the chest (user-approved position).
export const FACE = { cx: 540, cy: 865 };
export const LOW = 1210;

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.0) };

// Voice-over read from the phone: phone in shot 17.7–39.75 s (source) → fully covered by B-roll.
export const BROLL: { name: string; src: string; r: { from: number; to: number }; pos?: string }[] = [
  { name: "Kalkulyator (moliyaviy hisobotlar)", src: "v12/calc.mp4", r: r(17.7, 20.0) },
  { name: "Stressdagi xodim (sizsiz to'xtab qolsa) — yozuvsiz kadr", src: "v12/sad.mp4", r: r(20.0, 22.69), pos: "50% 25%" },
  { name: "Ko'milgan xodim (o'zingizga ish yaratgansiz)", src: "v12/overload.mp4", r: r(22.69, 27.47), pos: "50% 30%" },
  { name: "Kengash (haqiqiy biznes)", src: "v12/board.mp4", r: r(27.72, 30.43) },
  { name: "Jamoa (egasi aralashmaydi)", src: "v12/team.mp4", r: r(30.43, 33.27), pos: "50% 35%" },
  { name: "Imzolash (vazifalar, mas'uliyat)", src: "v12/sign.mp4", r: r(33.48, 36.18) },
  { name: "Ofis (nazorat)", src: "v12/office.mp4", r: r(36.35, 37.9) },
  { name: "APPROVED (boshqaruv tizimi — mexanizm)", src: "v12/approved.mp4", r: r(37.9, 39.85) },
];
export const BROLL_END = at(39.85);

// Motion inserts (subtitles hidden while each is on screen).
export const M = {
  who: r(3.0, 5.82), // "yoki o'z biznesingizdagi eng ko'p ishlaydigan xodimmisiz?"
  check: r(12.4, 20.0), // "Xodimlar … ? Savdolar … ? Moliyaviy hisobotlar … ?" (continues over the first B-roll)
  pillars: r(33.62, 39.85), // "aniq vazifalar, mas'uliyat, nazorat va boshqaruv tizimi" (over B-roll)
  book: r(41.6, 50.0), // "«Biznes bu san'at, biznes bu tizim» nomli kitobimni … ushbu kitob orqali …"
  cta: { from: at(62.44), to: DURATION }, // "kitobni sotib olish uchun pastdagi tugmani bosing"
};

// Camera: wide 1.0 ↔ close-up 1.15 alternate at every cut (B-roll block excluded).
const SHOTS_SRC: [number, number, number, number][] = [
  [0, 3.0, 1.0, 1.02],
  [3.0, 5.82, 1.15, 1.15],
  [5.82, 12.54, 1.0, 1.02],
  [12.71, 15.3, 1.15, 1.15],
  [15.51, 17.7, 1.0, 1.02],
  [39.85, 41.6, 1.15, 1.15],
  [41.6, 45.83, 1.0, 1.02],
  [45.97, 50.0, 1.15, 1.15],
  [50.0, 56.26, 1.0, 1.02],
  [56.4, 59.12, 1.15, 1.15],
  [59.12, 62.39, 1.0, 1.02],
  [62.54, 67, 1.15, 1.15],
];
export const SHOTS: [number, number, number, number][] = SHOTS_SRC.map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

export const CLOSE_W = 1312;
const median = (v: number[]) => [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)];
export const CLOSE_TX: number[] = SHOTS_SRC.map(([a, b, s0]) => {
  if (s0 < 1.1) return 0;
  const i0 = Math.round((a * FPS) / 3);
  const xs = FACE_X.slice(i0, Math.max(i0 + 1, Math.round((b * FPS) / 3)));
  // centre between face and body (body sits a little left of the face in the close-up)
  return Math.max(-(CLOSE_W - 1080), Math.min(0, Math.round(540 - (median(xs) + 30) * 1.15 + 13)));
});
