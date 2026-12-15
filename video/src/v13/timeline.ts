// "Ofis dizayn" edit: kadr/21.mp4 (33.32 s, one seated take). Apple-like liquid-glass style.
export const FPS = 30;
export const DURATION = 1000;
export const at = (sec: number): number => Math.round(sec * FPS);
const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

// Speaker sits left of centre: face ≈ (390, 780), chin ≈ 930 (≈ 975 at the strongest punch-in).
export const FACE = { cx: 390, cy: 780 };
export const LOW = 1040;

// Motion inserts (captions hidden meanwhile).
export const M = {
  photos: r(0, 3.68), // 3 office photos in glass frames
  problems: r(7.8, 13.55),
  process: r(17.55, 23.42), // work B-roll + 1-2-3 steps + 3D render
  checks: r(23.42, 28.02),
  cta: r(28.02, 33.32),
};
export const BROLL = r(17.55, 21.3); // drawing / measuring process

export const SHOTS: [number, number, number, number][] = (
  [
    [0, 3.68, 1.28, 1.33],
    [3.68, 7.8, 1.12, 1.17],
    [7.8, 13.55, 1.22, 1.25],
    [13.55, 17.55, 1.1, 1.15],
    [21.3, 23.42, 1.22, 1.25],
    [23.42, 28.02, 1.14, 1.18],
    [28.02, 33.4, 1.25, 1.3],
  ] as [number, number, number, number][]
).map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

export const SFX: [number, string, number][] = [
  [at(0.02), "pop.wav", 0.1],
  [at(0.48), "pop.wav", 0.1],
  [at(1.0), "pop.wav", 0.1],
  [at(2.3), "rm-whoosh.wav", 0.1],
  [at(7.86), "rm-whoosh.wav", 0.1],
  [at(8.3), "tick.wav", 0.1],
  [at(9.54), "tick.wav", 0.1],
  [at(11.64), "tick.wav", 0.1],
  [at(17.55), "rm-whoosh.wav", 0.12],
  [at(19.42), "tick.wav", 0.1],
  [at(21.3), "rm-whoosh.wav", 0.12],
  [at(21.4), "rm-ding.wav", 0.08],
  [at(23.46), "rm-switch.wav", 0.12],
  [at(24.56), "rm-switch.wav", 0.12],
  [at(25.42), "rm-switch.wav", 0.12],
  [at(26.24), "ding.wav", 0.08],
  [at(28.04), "rm-whoosh.wav", 0.1],
  [at(30.78), "rm-mouse-click.wav", 0.2],
];

// "Mist" (instrumental, vocals removed): soft build, the beat drops at "Biz avval ofisingizni…" (17.5 s).
export const MUSIC_TRIM = 0;
export const MUSIC_VOL = (f: number): number => {
  let v = f < at(17.45) ? 0.17 : 0.11;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
