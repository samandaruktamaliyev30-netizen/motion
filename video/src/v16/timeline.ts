// "Biznesni tez rivojlanmaslik sababi" — source footage/v16/kadr/main.mp4 (Bobodost "29.mp4", 55.9 s, 4K, gold set).
// public/v16/raw.mp4       = 4K crop 1880x3342 @ (150,345) → 1080x1920 (wide, centred, less desk)
// public/v16/raw_close.mp4 = 4K crop 1600x2844 @ (290,511) → 1080x1920 (still close-up)
// Both with gentle spot-only skin cleanup; voice untouched.
export const FPS = 30;

// every pause ≥0.35 s cut (0.08 s kept each side); ends right after the last word.
const KEEP: [number, number][] = [
  [0.36, 6.06],
  [6.6, 11.02],
  [11.5, 14.52],
  [14.8, 15.74],
  [16.0, 18.1],
  [18.32, 20.4],
  [20.72, 27.28],
  [27.58, 36.96],
  [37.44, 40.38],
  [40.72, 41.38],
  [41.68, 49.38],
  [49.64, 55.6],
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
export const LOW = 1130; // below the chin (wide ≈ 800, close ≈ 830)

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.36) }; // 3 s hook: "BIZNESNI TEZ RIVOJLANMASLIK SABABI"

// Full-screen cream slates (reference style), speaker keeps talking underneath.
export const SLATES = {
  ads: r(7.85, 11.02), // "…ko'proq reklama qilish yetarli emas"
  flow: r(11.5, 14.52), // "Buning uchun aniq ketma-ketlikda ishlash kerak"
};

// Motion over the speaker (subtitles hidden while each is on screen).
export const M = {
  budget: r(3.4, 6.06), // "marketingga ko'p budjet ishlatib ham sotuvlar sonini oshira olmaydi"
  s1: r(14.8, 17.3), // "Birinchidan, hozirgi sotuvlaringizni" → 01 tahlil card
  s2: r(20.72, 24.16), // "Ikkinchidan, mijozlaringizni segmentlarga ajratasiz" → 02 segment card
  s3: r(27.58, 30.84), // "Uchinchidan, mijoz bilan ishlashdan tortib" → 03 mijoz → e'tiroz → bitim
  s4: r(37.44, 44.0), // 04 marketing, sotuv jamoasi, CRM, KPI, hisobot → bitta tizim
  guide: r(44.3, 49.38), // 12 bo'limli qo'llanma
  cta: { from: at(49.64), to: DURATION }, // izohlarda "12" yozing → bepul
};

// framing alternates wide ↔ close at EVERY cut (fast pace, hides jump cuts); all shots still.
export const SHOTS: [number, number, number][] = CLIPS.map((c, i) => [c.out, c.out + c.srcEnd - c.srcStart, i % 2 === 0 ? 1.0 : 1.18]);
