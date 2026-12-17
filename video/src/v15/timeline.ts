// "Uy qurishdan oldin" edit: kadr/26.mp4 — pauses trimmed and played 1.08× (31.0 s). Construction style.
export const FPS = 30;
export const DURATION = 932;
export const at = (sec: number): number => Math.round(sec * FPS);
const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

// Speaker centred: face ≈ (520, 760), chin ≈ 940 (≈ 1010 at the strongest punch-in).
export const FACE = { cx: 520, cy: 760 };
export const LOW = 1090;

// Motion inserts (captions hidden meanwhile).
export const M = {
  hook: r(0, 3.3),
  emas: r(7.94, 9.16),
  oila: r(9.16, 13.22),
  tizim: r(17.24, 22.96),
  hujjat: r(25.3, 28.12),
  obuna: r(28.12, 31.05),
};

// Hidden jump cuts (removed pauses) at 13.222, 17.25, 19.333, 23.0, 26.306, 28.194 → zoom changes there.
export const SHOTS: [number, number, number, number][] = (
  [
    [0, 3.34, 1.22, 1.27],
    [3.34, 7.94, 1.04, 1.08],
    [7.94, 9.16, 1.34, 1.38],
    [9.16, 13.222, 1.12, 1.15],
    [13.222, 17.25, 1.0, 1.04],
    [17.25, 19.333, 1.18, 1.2],
    [19.333, 23.0, 1.07, 1.1],
    [23.0, 26.306, 1.22, 1.25],
    [26.306, 28.194, 1.1, 1.12],
    [28.194, 31.2, 1.25, 1.3],
  ] as [number, number, number, number][]
).map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

export const SFX: [number, string, number][] = [
  [at(0.02), "rm-whoosh.wav", 0.1],
  [at(0.92), "pop.wav", 0.1],
  [at(2.86), "pop.wav", 0.08],
  [at(7.94), "bass.wav", 0.1],
  [at(9.18), "rm-whoosh.wav", 0.1],
  [at(9.92), "pop.wav", 0.08],
  [at(11.0), "pop.wav", 0.08],
  [at(17.26), "rm-whoosh.wav", 0.1],
  [at(18.46), "rm-switch.wav", 0.12],
  [at(19.24), "rm-switch.wav", 0.12],
  [at(20.08), "rm-switch.wav", 0.12],
  [at(21.68), "ding.wav", 0.08],
  [at(25.34), "rm-page-turn.wav", 0.12],
  [at(26.9), "rm-shutter-modern.wav", 0.1],
  [at(28.14), "rm-whoosh.wav", 0.1],
  [at(29.86), "rm-mouse-click.wav", 0.2],
];

// Top Flow – Silver Wind (instrumental), building energy.
export const MUSIC_VOL = (f: number): number => {
  let v = 0.15;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
