// "Qurilish kompaniyalari uchun" edit: kadr/30.mp4 (29.05 s). Full-motion, graphite + gold.
export const FPS = 30;
export const DURATION = 866; // ends right after "bog‘laning", before the speaker glances away
export const at = (sec: number): number => Math.round(sec * FPS);
export const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

// Speaker centred: face ≈ (540, 660), chin ≈ 840 (≈ 870 at the strongest zoom).
export const FACE = { cx: 540, cy: 660 };
export const LOW = 985;

// Motion blocks below the chin (speaker stays visible the whole time).
export const FULL = {
  hook: r(0, 1.34),
  tri: r(3.18, 8.3),
  loyiha: r(8.3, 12.12),
  adc: r(12.12, 15.52),
  split: r(18.8, 24.22),
};
// Motion on the speaker (below the chin).
export const M = {
  taklif: r(1.34, 3.18),
  cta: { from: at(27.6), to: 866 },
};

export const SHOTS: [number, number, number, number][] = (
  [
    [0, 8.3, 1.04, 1.1],
    [8.3, 15.52, 1.06, 1.12],
    [15.52, 24.22, 1.05, 1.1],
    [24.22, 29.2, 1.07, 1.14],
  ] as [number, number, number, number][]
).map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

export const SFX: [number, string, number][] = [
  [at(0.02), "bass.wav", 0.08],
  [at(1.34), "rm-whoosh.wav", 0.07],
  [at(2.18), "rm-ding.wav", 0.06],
  [at(3.18), "rm-whoosh.wav", 0.07],
  [at(4.0), "pop.wav", 0.07],
  [at(5.14), "pop.wav", 0.07],
  [at(6.12), "pop.wav", 0.07],
  [at(8.3), "rm-whip.wav", 0.06],
  [at(9.24), "ding.wav", 0.06],
  [at(12.12), "rm-whoosh.wav", 0.07],
  [at(12.3), "rm-ding.wav", 0.06],
  [at(18.8), "rm-whoosh.wav", 0.07],
  [at(21.2), "rm-whip.wav", 0.06],
  [at(27.6), "rm-whoosh.wav", 0.06],
  [at(22.42), "rm-ding.wav", 0.05],
  [at(28.25), "rm-mouse-click.wav", 0.18],
];

// The xx – Intro (beat drop lands at ≈8.3 s).
export const MUSIC_VOL = (f: number): number => {
  let v = 0.1;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
