// "Hurmatli ota-onalar" — teaser for 23 December. Source footage/v15/kadr/main.mp4 (Bobodost "18.mp4", 28.2 s, 4K, gold set).
// public/v15/raw.mp4       = 4K crop 2000x3556 @ x30 → 1080x1920 (wide, speaker centred, less desk)
// public/v15/raw_close.mp4 = 4K crop 1740x3093 @ x160,y170 → 1080x1920 (still 1.15x close-up, centred)
// Both with gentle spot-only skin cleanup; voice untouched.
export const FPS = 30;

// pauses ≥0.35 s cut (0.08 s kept each side); ends right after the last word.
const KEEP: [number, number][] = [
  [0, 3.86],
  [4.08, 18.74],
  [18.98, 28.04],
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

export const FACE = { cx: 540, cy: 780 };
export const LOW = 1180; // overlays: on the chest, below the chin, above the desk

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.86) }; // "Hurmatli ota-onalar, sizlarga ajoyib yangilik tayyorladik."

// Full-screen slates (reference style: circular wipe in / out, speaker keeps talking underneath).
export const SLATES = {
  secret: r(4.08, 7.62), // "Hozircha … barcha tafsilotlarini ma'lum qila olmaymiz."
  date: r(21.0, 24.9), // "Chunki 23-dekabr kuni siz bilan juda muhim bo'lgan yangilikni bo'lishamiz."
};

// Motion inserts over the speaker (subtitles hidden while each is on screen).
export const M = {
  gift: r(12.0, 14.52), // "ushbu yangilik sizga albatta ma'qul bo'ladi"
  first: r(16.4, 18.74), // "birinchilardan bo'lib xabar topishni xohlasangiz"
  sub: r(18.98, 20.9), // "sahifamizga obuna bo'ling"
  ahead: { from: at(26.0), to: DURATION }, // "eng qiziqarlisi hali oldinda"
};

// Wide 1.0 ↔ close-up 1.15 at sentence starts and at both pause cuts; every shot still.
const SHOTS_SRC: [number, number, number][] = [
  [0, 4.08, 1.0],
  [4.08, 10.0, 1.15],
  [10.0, 14.56, 1.0],
  [14.56, 18.98, 1.15],
  [18.98, 25.0, 1.0],
  [25.0, 29, 1.15],
];
export const SHOTS: [number, number, number][] = SHOTS_SRC.map(([a, b, s]) => [at(a), at(b), s]);
