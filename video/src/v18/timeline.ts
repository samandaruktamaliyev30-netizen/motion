// "Arzon dizayn" edit: kadr/55.mp4 (58.35 s). Same light app-UI motion family as v17, new scenes.
export const FPS = 30;
export const at = (sec: number): number => Math.round(sec * FPS);

// Source cuts in 55.mp4 (frames): 164, 415 (jump cuts), 583 → side-angle voice-over, 1367 → front, 1546 (jump cut).
// Each one sits inside a full-screen scene, at least one frame away from its fades.
export const DURATION = 1745; // speech ends ≈ 57.8 s; the speaker does not turn away
export const FACE = { cx: 480, cy: 660 };
export const LOW = 1005;

export const FULL = {
  studio: { from: 150, to: 286 }, // covers 164
  unut: { from: 404, to: 458 }, // covers 415
  vo: { from: 574, to: 1452 }, // covers 583 … 1367 (+ the team part)
  cta: { from: 1534, to: 1648 }, // covers 1546
};
export const VO = {
  komm: { from: 574, to: 638 },
  mebel: { from: 638, to: 678 },
  yorit: { from: 678, to: 724 },
  mater: { from: 724, to: 789 },
  hammasi: { from: 789, to: 858 },
  xato: { from: 858, to: 975 },
  buzish: { from: 975, to: 1157 },
  tanlash: { from: 1157, to: 1360 },
  jamoa: { from: 1360, to: 1452 },
};
export const M = {
  hook: { from: 0, to: 76 },
  rasm: { from: 458, to: 574 },
  tajriba: { from: 1452, to: 1534 },
  btn: { from: 1648, to: DURATION },
};

export const SHOTS: [number, number, number, number][] = [
  [0, 286, 1.0, 1.06],
  [286, 574, 1.04, 1.1],
  [574, 1534, 1.03, 1.08],
  [1534, DURATION + 1, 1.05, 1.1],
];

export const SFX: [number, string, number][] = [
  [2, "pop.wav", 0.06],
  [at(5.0), "rm-whoosh.wav", 0.07],
  [at(7.5), "rm-ding.wav", 0.05],
  [at(9.5), "rm-whoosh.wav", 0.06],
  [at(13.5), "rm-whoosh.wav", 0.07],
  [at(13.8), "sms.wav", 0.06],
  [at(15.3), "rm-whoosh.wav", 0.06],
  [at(17.84), "rm-shutter-modern.wav", 0.07],
  [at(19.13), "rm-whoosh.wav", 0.07],
  [at(19.4), "rm-switch.wav", 0.08],
  [at(21.3), "rm-switch.wav", 0.08],
  [at(22.62), "rm-switch.wav", 0.08],
  [at(24.16), "rm-switch.wav", 0.08],
  [at(26.4), "ding.wav", 0.05],
  [at(28.6), "rm-whip.wav", 0.06],
  [at(29.3), "buzz.wav", 0.05],
  [at(30.4), "buzz.wav", 0.05],
  [at(31.3), "buzz.wav", 0.05],
  [at(32.5), "rm-whoosh.wav", 0.06],
  [at(38.56), "rm-whoosh.wav", 0.07],
  [at(41.7), "tick.wav", 0.08],
  [at(42.6), "pop.wav", 0.06],
  [at(45.33), "rm-whoosh.wav", 0.07],
  [at(45.6), "rm-ding.wav", 0.05],
  [at(48.4), "rm-whoosh.wav", 0.06],
  [at(51.13), "rm-whoosh.wav", 0.07],
  [at(54.93), "rm-whoosh.wav", 0.06],
  [at(56.2), "rm-mouse-click.wav", 0.18],
];

// The xx – Intro (long version, from 1:42 — the calm part; not a cheerful track).
export const MUSIC_VOL = (f: number): number => {
  let v = 0.11;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
