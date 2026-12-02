// "Tadbirkorlardagi bir xil xatolik" — source footage/v14/kadr/main.mp4 (Bobodost, "11.mp4", 36.2 s, 4K, teal studio).
// public/v14/raw.mp4       = 4K crop x 182..1954, rows 0..3150 → 1080x1920 (same studio set-up as v13).
// public/v14/raw_close.mp4 = 4K crop x 98..2037, rows 122..2985 → 1300x1920 (sharp still 1.1x close-up).
// Voice untouched; one short pause cut. Method = KimBilanBiznes / MijozPulManbaiEmas.
export const FPS = 30;

const KEEP: [number, number][] = [
  [0, 24.86],
  [25.02, 36.22],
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

export const FACE = { cx: 540, cy: 820 };
export const LOW = 1210;
export const SEAM = 960;
export const SPLIT_SHIFT = -390;

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.0) };

// Split screen: "Eng yomoni — biznes egasining o'zi do'konda bo'lmasa, savdo ham to'xtaydi."
export const SPLITS = [r(21.46, 26.42)];
export const PANEL: { name: string; src: string; r: { from: number; to: number }; pos?: string }[] = [
  { name: "Bo'sh do'kon (egasi yo'q)", src: "v14/store.mp4", r: r(21.46, 26.42) },
];

// Motion inserts (subtitles hidden while each is on screen).
export const M = {
  nega: r(3.0, 4.38), // "…ancha qiyin. Nega?"
  same: r(4.38, 7.26), // "ko'pchilik tadbirkorlar bir xil xatoga yo'l qo'yadi"
  one: r(7.26, 10.5), // "1) raqobatchilardan ajralib turadigan taklifi yo'q"
  two: r(10.5, 14.24), // "2) mijozni faqat chegirma va arzon narx bilan jalb qiladi"
  three: r(14.24, 21.4), // "3) mijozlar bazasi bilan ishlamaydi … qayta olib kelish tizimi mavjud emas"
  sales: r(21.46, 26.42), // over the split: sales drop to zero without the owner
  system: r(26.48, 31.9), // "muammo kichik savdoda emas, muammo biznesning tizimsiz boshqarilayotganida"
  cta: { from: at(32.0), to: DURATION }, // "yaqinlaringizga yuborib qo'ying va obuna bo'lishni unutmang"
};

// Wide 1.0 ↔ close-up 1.1 change on sentence starts (cuts read as edits); every shot is completely still.
const SHOTS_SRC: [number, number, number, number][] = [
  [0, 4.38, 1.0, 1.0],
  [4.38, 7.26, 1.1, 1.1],
  [7.26, 10.5, 1.0, 1.0],
  [10.5, 14.24, 1.1, 1.1],
  [14.24, 16.96, 1.0, 1.0],
  [16.96, 21.46, 1.1, 1.1],
  [21.46, 26.48, 1.0, 1.0],
  [26.48, 32.0, 1.1, 1.1],
  [32.0, 37, 1.0, 1.0],
];
export const SHOTS: [number, number, number, number][] = SHOTS_SRC.map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

export const CLOSE_W = 1300;
// filled in from a measurement on raw_close.mp4 (body + face centre per close-up shot)
export const CLOSE_TX: number[] = [0, -97, 0, -91, 0, -98, 0, -108, 0];
