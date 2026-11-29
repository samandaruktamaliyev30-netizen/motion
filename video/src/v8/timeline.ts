// "Sadoqat" — source footage/v8/kadr/main.mp4 (Bobodost, dark suit, 50 s, 4K).
// public/v8/raw.mp4 = 4K light 1.12x crop (x 232..2160, rows 0..3428, speaker centred) + face clean-up,
// scaled to 1080x1920. Pauses between sentences are cut (CLIPS).
export const FPS = 30;

const KEEP: [number, number][] = [
  [0, 20.49],
  [20.69, 24.93],
  [25.27, 31.65],
  [32.22, 36.35],
  [36.65, 49.9],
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

// Speaker: face centre (570, 780), chin ≈ 930. Text & motion sit on the chest, below the chin.
export const FACE = { cx: 570, cy: 780 };
export const LOW = 1090;

const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

export const TITLE = { from: 0, to: at(3.2) };

// Motion inserts (subtitles hidden while each is on screen).
export const M = {
  values: r(7.0, 11.7), // "hurmatini saqlash, sha'nini saqlash va o'z prinsiplaridan voz kechmaslikdir"
  love: r(14.16, 17.32), // "01 Muhabbatda — yaxshi kunlarda emas, qiyin paytlarda ham"
  friend: r(19.4, 22.46), // "02 Do'stlikda — yuziga qanday gapirsangiz, ortidan ham"
  promise: r(25.27, 31.65), // "03 va'dangizga, so'zingizga va vijdoningizga sodiq qolish"
  eye: r(38.76, 41.62), // "bunga hech kim guvoh bo'lmaganida bilinadi"
  end: { from: at(44.84), to: DURATION }, // "o'zingizni hurmat qilganingiz uchun to'g'ri yo'lda qolishingizdir"
};

// Camera on the speaker: [from, to, scaleFrom, scaleTo] (source seconds). Small steps hide the jump cuts.
const SHOTS_SRC: [number, number, number, number][] = [
  [0, 3.2, 1.0, 1.02],
  [3.2, 7.0, 1.04, 1.05],
  [7.0, 11.76, 1.0, 1.02],
  [11.76, 14.16, 1.05, 1.06],
  [14.16, 17.34, 1.0, 1.02],
  [17.34, 19.4, 1.04, 1.05],
  [19.4, 22.48, 1.0, 1.02],
  [22.48, 25.27, 1.04, 1.05],
  [25.27, 32.0, 1.0, 1.03],
  [32.0, 36.44, 1.04, 1.05],
  [36.44, 38.76, 1.0, 1.02],
  [38.76, 41.64, 1.03, 1.04],
  [41.64, 44.84, 1.0, 1.02],
  [44.84, 51, 1.04, 1.06],
];
export const SHOTS: [number, number, number, number][] = SHOTS_SRC.map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

// Music (LoVibe): the beat comes in 10.9 s into the track — delay it so it lands on "Sadoqat 3 narsada…".
export const MUSIC_DELAY = Math.max(0, at(11.76) - Math.round(10.9 * FPS));
