// "Ekspertga javob" edit: hook = another studio's claim (face hidden) → kadr/56.mp4 (30.28 s).
export const FPS = 30;
export const HOOK = 152; // 0–5.07 s of the other video ("Lyuboy … men bu gapimga javob beraman.")
/** Cut out of raw.mp4 / voice.wav (56.mp4 frames): 439–498 (14.63–16.63 s, the first, broken "Bizning maqsadimiz…"). */
const CUTS = [{ at: 439, len: 60 }];
/** output frame for a time in the original 56.mp4 */
export const t56 = (sec: number): number => {
  let fr = Math.round(sec * FPS);
  let shift = 0;
  for (const c of CUTS) {
    if (fr >= c.at + c.len) shift += c.len;
    else if (fr >= c.at) fr = c.at;
  }
  return HOOK + fr - shift;
};
export const DURATION = HOOK + 848;
export const FACE = { cx: 520, cy: 660 };
export const LOW = 1000;

// Jump cuts (output frames): 244, 365, 484, 591 (our cut), 721, 926 — each sits inside a full-screen scene.
export const FULL = {
  hook: { from: 0, to: HOOK + 10 },
  arzon: { from: 236, to: 374 }, // covers 244, 365
  chek: { from: 474, to: 599 }, // covers 484; runs on under the next scene's fade-in (591–599)
  maqsad: { from: 591, to: 730 }, // covers 591, 721
  cta: { from: 918, to: DURATION }, // covers 926
};
export const M = {
  savol: { from: t56(8.4), to: t56(10.73) },
  obyekt: { from: 730, to: 862 },
};

export const SHOTS: [number, number, number, number][] = [
  [HOOK, 374, 1.08, 1.02],
  [374, 591, 1.03, 1.09],
  [591, 730, 1.05, 1.1],
  [730, DURATION + 1, 1.04, 1.1],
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
  [591, "rm-whoosh.wav", 0.07],
  [t56(19.7), "tick.wav", 0.08],
  [t56(20.0), "tick.wav", 0.08],
  [t56(20.3), "tick.wav", 0.08],
  [730, "rm-whoosh.wav", 0.06],
  [t56(21.36), "pop.wav", 0.06],
  [t56(22.06), "pop.wav", 0.06],
  [t56(23.04), "pop.wav", 0.06],
  [t56(24.36), "rm-ding.wav", 0.05],
  [918, "rm-whoosh.wav", 0.07],
  [t56(28.4), "rm-mouse-click.wav", 0.18],
];

// Metro Boomin – instrumental (from 0:43, so its drop lands on the switch from the hook to our video).
export const MUSIC_VOL = (f: number): number => {
  let v = f < HOOK ? 0.08 : 0.11;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
