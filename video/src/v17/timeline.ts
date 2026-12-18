// "Tizimsiz boshqarilgan biznes" — source footage/v17/kadr/main.mp4 (Bobodost "38.mp4", 64.6 s, 4K, green-stone set).
// public/v17/raw.mp4 / raw_close.mp4: same crops as v16, gentle spot-only skin cleanup; voice untouched.
export const FPS = 30;

// every pause ≥0.35 s cut (0.08 s kept each side); ends right after the last word.
const KEEP: [number, number][] = [
  [0.0, 5.64], [6.14, 12.8], [13.04, 15.6], [15.92, 16.94], [17.16, 19.5], [19.7, 21.48], [21.78, 23.76],
  [23.96, 27.04], [27.3, 30.42], [30.62, 35.36], [35.64, 39.42], [39.66, 40.54], [40.8, 42.78], [43.06, 45.74],
  [46.04, 54.52], [54.88, 60.98], [61.26, 64.2],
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
export const LOW = 1130; // below the chin

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.0) }; // 3 s hook: "TIZIMSIZ BOSHQARILGAN BIZNES"

// Voice-over part (15.2–30.4 s): B-roll from "montaj uchun kadr", speaker hidden.
export const BROLL: { src: string; r: { from: number; to: number }; trim: number; pos?: string }[] = [
  { src: "v17/b10.mp4", r: r(15.92, 19.5), trim: 0 }, // xodim bitta vazifani bajarishi kerak
  { src: "v17/b6.mp4", r: r(19.7, 23.76), trim: 0 }, // beshta odam besh xil ish talab qiladi
  { src: "v17/b3.mp4", r: r(23.96, 27.04), trim: 8.5 }, // kimning gapiga kirishni bilmaydi
  { src: "v17/b18.mp4", r: r(27.3, 30.42), trim: 0 }, // ishlar chalkashib ketadi
  { src: "v17/b2.mp4", r: r(54.88, 57.0), trim: 0 }, // biznes tartibli ishlay boshlaydi
];

export const SLATES = {
  rule: r(57.9, 60.98), // "Biznesda boshliqlar soni emas, tartib muhim"
};

export const M = {
  money: r(3.0, 5.64), // oylik aylanmasi 1 milliard so'mdan oshiq
  roles: r(6.14, 10.6), // egasi = menejer = boshqaruvchi
  relatives: r(10.7, 15.6), // qarindoshlari ham buyruq berardi
  five: r(19.7, 23.76), // 5 odam → 5 xil ish (over B-roll)
  rules: r(30.62, 48.8), // 3 narsani tartibga solish → 1 rahbar / vazifa yozilgan / javobgar aniq
  cta: r(61.26, 64.2), // obuna
};
export const RULE_TIMES = [at(35.64), at(39.66), at(44.6)];

// framing alternates wide ↔ close at every cut; all shots still.
export const SHOTS: [number, number, number][] = CLIPS.map((c, i) => [c.out, c.out + c.srcEnd - c.srcStart, i % 2 === 0 ? 1.0 : 1.18]);
