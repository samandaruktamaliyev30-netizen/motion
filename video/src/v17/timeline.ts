// "Remont xarajatlari" edit: kadr/54.1.mp4 (43.8 s). Light "app UI" motion (white glass cards, violet accents).
export const FPS = 30;
export const at = (sec: number): number => Math.round(sec * FPS);
const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

// Source cuts in 54.1.mp4 (frames): 117, 225 (jump cuts), 402 → side-angle voice-over, 983 → front again, 1107 (jump cut).
// Every one of them is hidden under a full-screen scene.
export const DURATION = 1312; // set after checking the last frames
export const FACE = { cx: 540, cy: 610 };
export const LOW = 975;

/** Full-screen scenes (speaker hidden). */
export const FULL = {
  search: { from: 104, to: 234 }, // covers cuts at 117 and 225
  vo: { from: 392, to: 996 }, // covers the whole side-angle voice-over (402 … 983)
  plan: { from: 1095, to: 1214 }, // covers the cut at 1107
};
/** Sub-scenes inside the voice-over block. */
export const VO = {
  muddat: r(13.07, 16.85),
  mebel: r(16.85, 19.15),
  elektr: r(19.15, 21.95),
  ortiqcha: r(21.95, 25.15),
  jamoa: r(25.15, 28.4),
  ketma: r(28.4, 30.55),
  smeta: { from: at(30.55), to: 996 },
};
/** Motion on the speaker (below the chin). */
export const M = {
  hook: { from: 0, to: 104 },
  xavf: r(8.88, 13.07),
  cta: { from: 1214, to: DURATION },
};

export const SHOTS: [number, number, number, number][] = [
  [0, 234, 1.0, 1.06],
  [234, 996, 1.04, 1.1],
  [996, 1214, 1.03, 1.08],
  [1214, DURATION + 1, 1.05, 1.11],
];

export const SFX: [number, string, number][] = [
  [2, "pop.wav", 0.06],
  [at(3.5), "rm-whoosh.wav", 0.07],
  [at(5.9), "rm-mouse-click.wav", 0.15],
  [at(6.3), "ding.wav", 0.05],
  [at(7.7), "rm-whoosh.wav", 0.06],
  [at(8.94), "pop.wav", 0.06],
  [at(9.92), "pop.wav", 0.06],
  [at(11.14), "pop.wav", 0.06],
  [at(12.0), "rm-ding.wav", 0.05],
  [at(13.07), "rm-whoosh.wav", 0.07],
  [at(13.92), "tick.wav", 0.08],
  [at(15.22), "tick.wav", 0.08],
  [at(16.88), "tick.wav", 0.08],
  [at(19.22), "tick.wav", 0.08],
  [at(22.0), "rm-whip.wav", 0.06],
  [at(25.2), "rm-whoosh.wav", 0.07],
  [at(25.7), "rm-ding.wav", 0.05],
  [at(28.44), "rm-page-turn.wav", 0.08],
  [at(30.6), "rm-switch.wav", 0.08],
  [at(33.0), "rm-whoosh.wav", 0.06],
  [at(36.5), "rm-whoosh.wav", 0.07],
  [at(40.45), "rm-whoosh.wav", 0.06],
  [at(41.6), "rm-mouse-click.wav", 0.18],
];

// LoVibe (from 6.4 s; the beat drops with the search scene at 3.6 s).
export const MUSIC_VOL = (f: number): number => {
  let v = 0.1;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
