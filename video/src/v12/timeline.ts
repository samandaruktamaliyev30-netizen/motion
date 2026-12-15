// "Interyer dizayn — 10" (target ad): kadr/20.mp4 (30.05 s).
// 5.67–21.97 s is a voice-over (side angle) -> full 3D motion scene.
export const FPS = 30;
export const DURATION = 880;
// The speaker said "Biz kvarti- / biz kvartirangizni" twice: 12.38–13.08 s of the source is cut out.
// All times below stay in source seconds; at() maps them onto the cut edit.
const CUT_A = 12.38;
const CUT_LEN = 0.7;
export const at = (sec: number): number =>
  Math.round((sec >= CUT_A + CUT_LEN ? sec - CUT_LEN : Math.min(sec, CUT_A)) * FPS);
const r = (a: number, b: number) => ({ from: at(a), to: at(b) });

// Speaker: face ≈ (480, 820), chin ≈ 1040 at the start, a bit higher at the end.
export const FACE = { cx: 480, cy: 820 };
export const LOW = 1100;

// Full-screen 3D scene (covers the side-angle voice-over shot + a hair on both sides).
export const SCENE = r(5.3, 22.0);
export const T0 = SCENE.from; // scene-local frame = f - T0
/** scene-local frame for an absolute second */
export const L = (sec: number): number => at(sec) - T0;

// Speaker-side motion inserts (captions hidden meanwhile).
export const M = {
  buzib: r(1.9, 3.95),
  siz: r(4.0, 5.45),
  adc: r(22.0, 23.76),
  stats: r(23.76, 26.6),
  cta: r(26.95, 30.05),
};

// Camera punch-ins on the speaker: [from, to, scaleFrom, scaleTo]
export const SHOTS: [number, number, number, number][] = (
  [
    [0, 1.9, 1.0, 1.06],
    [1.9, 4.0, 1.1, 1.14],
    [4.0, 5.6, 1.2, 1.26],
    [22.0, 23.76, 1.04, 1.08],
    [23.76, 26.95, 1.0, 1.05],
    [26.95, 30.1, 1.1, 1.14],
  ] as [number, number, number, number][]
).map(([a, b, s0, s1]) => [at(a), at(b), s0, s1]);

export const SFX: [number, string, number][] = [
  [at(1.9), "rm-whoosh.wav", 0.14],
  [at(2.64), "bass.wav", 0.16],
  [at(4.0), "pop.wav", 0.14],
  [at(5.3), "rm-whoosh.wav", 0.16],
  [at(5.95), "tick.wav", 0.1],
  [at(6.3), "tick.wav", 0.1],
  [at(6.88), "rm-switch.wav", 0.16],
  [at(7.6), "pop.wav", 0.12],
  [at(7.9), "pop.wav", 0.12],
  [at(8.5), "buzz.wav", 0.06],
  [at(9.86), "bass.wav", 0.2],
  [at(12.25), "rm-whip.wav", 0.16],
  [at(12.5), "tick.wav", 0.1],
  [at(13.3), "tick.wav", 0.1],
  [at(14.35), "pop.wav", 0.12],
  [at(15.0), "pop.wav", 0.12],
  [at(15.6), "pop.wav", 0.12],
  [at(17.5), "riser.wav", 0.08],
  [at(17.9), "rm-ding.wav", 0.12],
  [at(21.72), "rm-whoosh.wav", 0.14],
  [at(22.1), "rm-shutter-modern.wav", 0.14],
  [at(23.6), "rm-whoosh.wav", 0.08],
  [at(25.2), "rm-whoosh.wav", 0.08],
  [at(23.8), "rm-page-turn.wav", 0.12],
  [at(27.0), "pop.wav", 0.14],
  [at(28.5), "rm-mouse-click.wav", 0.22],
];

// LoVibe – a good man with a broken heart: its beat kicks in exactly when the 3D scene starts.
export const MUSIC_VOL = (f: number): number => {
  let v = f < SCENE.from ? 0.1 : 0.12;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
