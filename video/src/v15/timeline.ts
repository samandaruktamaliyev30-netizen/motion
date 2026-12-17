// "Uy qurishdan oldin" edit: kadr/26.mp4 — one continuous take played 1.1× (31.5 s, no jump cuts). Construction style.
export const FPS = 30;
export const DURATION = 945;
export const at = (sec: number): number => Math.round(sec * FPS);
const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

// Speaker centred: face ≈ (520, 760), chin ≈ 940 (≈ 1010 at the strongest punch-in).
export const FACE = { cx: 520, cy: 760 };
export const LOW = 1090;

// Motion inserts (captions hidden meanwhile).
export const M = {
  hook: r(0, 3.24),
  emas: r(7.78, 8.96),
  oila: r(8.96, 13.0),
  tizim: r(17.1, 22.96),
  hujjat: r(25.4, 28.48),
  obuna: r(28.48, 31.45),
};

// Gentle zoom per sentence; the camera glides (never snaps) from one zoom to the next.
export const SHOTS: [number, number, number, number][] = (
  [
    [0, 3.28, 1.22, 1.26],
    [3.28, 7.8, 1.06, 1.09],
    [7.8, 8.96, 1.3, 1.33],
    [8.96, 13.04, 1.13, 1.16],
    [13.04, 17.12, 1.02, 1.06],
    [17.12, 23.0, 1.1, 1.14],
    [23.0, 28.5, 1.2, 1.24],
    [28.5, 31.6, 1.1, 1.15],
  ] as [number, number, number, number][]
).map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

export const SFX: [number, string, number][] = [
  [at(0.02), "rm-whoosh.wav", 0.08],
  [at(0.9), "pop.wav", 0.08],
  [at(7.8), "bass.wav", 0.08],
  [at(8.98), "rm-whoosh.wav", 0.08],
  [at(9.6), "pop.wav", 0.07],
  [at(10.8), "pop.wav", 0.07],
  [at(17.12), "rm-whoosh.wav", 0.08],
  [at(18.44), "rm-switch.wav", 0.1],
  [at(19.2), "rm-switch.wav", 0.1],
  [at(20.16), "rm-switch.wav", 0.1],
  [at(21.74), "ding.wav", 0.07],
  [at(25.44), "rm-page-turn.wav", 0.1],
  [at(27.2), "rm-shutter-modern.wav", 0.08],
  [at(28.52), "rm-whoosh.wav", 0.08],
  [at(30.36), "rm-mouse-click.wav", 0.18],
];

// Top Flow – Silver Wind (instrumental), building energy.
export const MUSIC_VOL = (f: number): number => {
  let v = 0.1;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
