// "Katta obyektlar" edit: kadr/22.mp4 (34.5 s, one seated take). Architectural blueprint style.
export const FPS = 30;
export const DURATION = 1035;
export const at = (sec: number): number => Math.round(sec * FPS);
const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

// Speaker centred: face ≈ (530, 760), chin ≈ 900 (≈ 935 at the strongest punch-in).
export const FACE = { cx: 530, cy: 760 };
export const LOW = 1075;

// Voice-over part (11.34–26.84): team work B-roll + full-screen motion frames between them.
export const VO = r(11.34, 26.84);
export const BROLL = [
  { name: "Ish jarayoni: chizmalar (IMG_0173)", src: "b0173.mp4", ...r(11.16, 13.14) },
  { name: "Ish jarayoni: kompyuterda reja (IMG_0168)", src: "b0168.mp4", ...r(15.3, 18.88) },
  { name: "Konsepsiya (IMG_0169)", src: "b0169.mp4", ...r(18.68, 20.06) },
  { name: "3D vizualizatsiya ekranda (IMG_0166)", src: "b0166.mp4", ...r(19.86, 21.22) },
  { name: "Ishchi chizmalar (IMG_0171)", src: "b0171.mp4", ...r(21.02, 22.78) },
];
export const FULL = {
  bosh: r(12.94, 15.52), // "boshidan oxirigacha"
  qulay: r(22.58, 27.2), // "Eng muhimi … qulay bo‘lishi kerak"
};

// Motion inserts on the speaker / B-roll (captions hidden meanwhile).
export const M = {
  hook: r(0, 3.3),
  stage: r(3.3, 6.22),
  cost: r(8.05, 11.34),
  params: r(15.52, 18.66),
  deliver: r(18.68, 22.58),
  adc: r(29.5, 31.95),
  cta: r(31.95, 34.5),
};

export const SHOTS: [number, number, number, number][] = (
  [
    [0, 3.3, 1.18, 1.22],
    [3.3, 6.22, 1.05, 1.08],
    [6.22, 8.05, 1.2, 1.24],
    [8.05, 11.4, 1.1, 1.14],
    [11.4, 26.8, 1.12, 1.12],
    [26.8, 29.5, 1.16, 1.2],
    [29.5, 31.95, 1.05, 1.08],
    [31.95, 34.6, 1.2, 1.25],
  ] as [number, number, number, number][]
).map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

export const SFX: [number, string, number][] = [
  [at(0.05), "rm-whoosh.wav", 0.1],
  [at(1.4), "pop.wav", 0.1],
  [at(3.32), "rm-whoosh.wav", 0.1],
  [at(5.58), "buzz.wav", 0.06],
  [at(8.08), "tick.wav", 0.1],
  [at(9.68), "tick.wav", 0.1],
  [at(11.34), "rm-whoosh.wav", 0.1],
  [at(12.94), "rm-whip.wav", 0.08],
  [at(15.52), "tick.wav", 0.1],
  [at(16.8), "tick.wav", 0.1],
  [at(17.56), "tick.wav", 0.1],
  [at(18.68), "rm-shutter-modern.wav", 0.08],
  [at(19.86), "rm-shutter-modern.wav", 0.08],
  [at(21.02), "rm-shutter-modern.wav", 0.08],
  [at(22.58), "rm-whip.wav", 0.08],
  [at(24.84), "ding.wav", 0.08],
  [at(29.58), "rm-ding.wav", 0.08],
  [at(32.4), "rm-mouse-click.wav", 0.2],
];

// Phonk (instrumental, vocals removed): sparse hits, the full beat drops at "Biz esa…" (11.34 s).
export const MUSIC_VOL = (f: number): number => {
  let v = f < at(11.3) ? 0.15 : 0.1;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
