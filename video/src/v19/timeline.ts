// "Ekspertga javob" edit: hook = another studio's claim (face hidden) → kadr/56.mp4 (30.28 s).
export const FPS = 30;
export const HOOK = 152; // 0–5.07 s of the other video ("Lyuboy … men bu gapimga javob beraman.")
/** 56.mp4 frames 763–780 (25.43–26.03 s, the repeated word "professional") were cut out of raw.mp4 / voice.wav. */
const CUT = { at: 763, len: 18 };
/** output frame for a time in the original 56.mp4 */
export const t56 = (sec: number): number => {
  const fr = Math.round(sec * FPS);
  return HOOK + (fr >= CUT.at + CUT.len ? fr - CUT.len : Math.min(fr, CUT.at));
};
export const DURATION = HOOK + 890;
export const FACE = { cx: 520, cy: 660 };
export const LOW = 1000;

// Jump cuts (output frames): 244, 365, 484, 594, 651, 781, 915 (our cut of the repeated word), 968 — each sits inside a full-screen scene.
export const FULL = {
  hook: { from: 0, to: HOOK + 10 },
  arzon: { from: 236, to: 374 }, // covers 244, 365
  chek: { from: 474, to: 604 }, // covers 484, 594
  maqsad: { from: 643, to: 790 }, // covers 651, 781
  cta: { from: 905, to: DURATION }, // covers 915 and 968
};
export const M = {
  savol: { from: t56(8.4), to: t56(10.73) },
  obyekt: { from: 790, to: 909 },
};

export const SHOTS: [number, number, number, number][] = [
  [HOOK, 374, 1.08, 1.02],
  [374, 604, 1.03, 1.09],
  [604, 790, 1.05, 1.1],
  [790, DURATION + 1, 1.04, 1.1],
];

export const SFX: [number, string, number][] = [
  [3, "rm-whoosh.wav", 0.06],
  [HOOK - 6, "rm-whip.wav", 0.08],
  [HOOK - 2, "bass.wav", 0.08],
  [236, "rm-whoosh.wav", 0.07],
  [t56(4.52), "pop.wav", 0.06],
  [t56(5.94), "buzz.wav", 0.05],
  [t56(8.6), "pop.wav", 0.06],
  [t56(9.1), "pop.wav", 0.06],
  [t56(9.6), "pop.wav", 0.06],
  [474, "rm-whoosh.wav", 0.07],
  [t56(11.24), "rm-page-turn.wav", 0.08],
  [t56(11.86), "rm-page-turn.wav", 0.08],
  [t56(13.3), "rm-ding.wav", 0.05],
  [643, "rm-whoosh.wav", 0.07],
  [t56(19.7), "tick.wav", 0.08],
  [t56(20.0), "tick.wav", 0.08],
  [t56(20.3), "tick.wav", 0.08],
  [790, "rm-whoosh.wav", 0.06],
  [t56(21.36), "pop.wav", 0.06],
  [t56(22.06), "pop.wav", 0.06],
  [t56(23.04), "pop.wav", 0.06],
  [t56(24.36), "rm-ding.wav", 0.05],
  [905, "rm-whoosh.wav", 0.07],
  [t56(28.4), "rm-mouse-click.wav", 0.18],
];

// Metro Boomin – instrumental (from 0:43, so its drop lands on the switch from the hook to our video).
export const MUSIC_VOL = (f: number): number => {
  let v = f < HOOK ? 0.08 : 0.11;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
