// "Interyer dizayn — 9" edit: kadr/IMG_0950.MP4 (31.7 s, one take).
// Format: speaker lives in a round frame at the top-left edge, the whole canvas is motion.
export const FPS = 30;
export const DURATION = 960;
export const at = (sec: number): number => Math.round(sec * FPS);
const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

// Layout (everything below the speaker's chin).
export const CIRCLE = { cx: 214, cy: 292, r: 168 };
export const CAP_TOP = 506; // StyleCaptions — fixed, right under the round frame
export const STAGE = { top: 770, bottom: 1840 }; // motion stage

// One motion scene per sentence.
export const SC = {
  hook: r(0, 2.78),
  three: r(2.78, 4.54),
  asos: r(4.54, 7.72),
  tip1: r(7.72, 12.04),
  save: r(12.04, 15.7),
  tip2: r(15.7, 20.9),
  less: r(20.9, 23.66),
  eff: r(23.66, 28.7),
  cta: { from: at(28.7), to: DURATION },
};

// Header step pills: which tip is active.
export const STEP = (f: number): number =>
  f < SC.asos.from ? -1 : f < SC.tip1.from ? 0 : f < SC.tip2.from ? 1 : f < SC.eff.from ? 2 : 3;

export const SFX: [number, string, number][] = [
  [at(0.05), "rm-whoosh.wav", 0.14],
  [at(1.0), "tick.wav", 0.1],
  [at(1.9), "tick.wav", 0.1],
  [at(2.78), "bass.wav", 0.14],
  [at(4.5), "rm-page-turn.wav", 0.14],
  [at(6.6), "rm-shutter-modern.wav", 0.12],
  [at(7.7), "rm-whip.wav", 0.12],
  [at(10.2), "tick.wav", 0.1],
  [at(10.6), "tick.wav", 0.1],
  [at(11.0), "tick.wav", 0.1],
  [at(12.0), "rm-whoosh.wav", 0.12],
  [at(14.2), "pop.wav", 0.12],
  [at(15.68), "rm-whip.wav", 0.12],
  [at(19.4), "rm-switch.wav", 0.14],
  [at(20.88), "rm-whoosh.wav", 0.12],
  [at(23.64), "rm-page-turn.wav", 0.14],
  [at(24.3), "tick.wav", 0.1],
  [at(24.7), "tick.wav", 0.1],
  [at(25.1), "tick.wav", 0.1],
  [at(27.3), "rm-ding.wav", 0.12],
  [at(28.68), "rm-whoosh.wav", 0.12],
  [at(30.5), "rm-mouse-click.wav", 0.22],
  [at(30.75), "ding.wav", 0.1],
];

// Gabrielis – Princeps Caeli (cinematic, calm) — kept low under the voice.
export const MUSIC_VOL = (f: number): number => {
  let v = 0.13;
  if (f > DURATION - 30) v *= Math.max(0, (DURATION - f) / 30);
  return v;
};
