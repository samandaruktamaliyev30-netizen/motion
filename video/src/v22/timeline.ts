// "Remont pod klyuch" edit: kadr/65.mp4 (39.1 s). Dark + lime kinetic style.
export const FPS = 30;
export const at = (sec: number): number => Math.round(sec * FPS);

// Source cuts (frames): 258 (camera → phone voice-over), 850 (inside the voice-over), 1025 (back to camera).
// Each one sits under a full lime wipe, so neither the cut nor the side glance is ever visible.
export const DURATION = 1172;
export const FACE = { cx: 450, cy: 840 };
export const LOW = 1130;

/** lime wipes: [start, end] — the panel fully covers the screen in the middle third */
export const WIPES: [number, number][] = [
  [247, 269], // speaker → step 1 (covers cut 258)
  [at(10.77) - 8, at(10.77) + 8], // between steps (scene changes under the panel)
  [at(14.83) - 8, at(14.83) + 8],
  [at(18.87) - 8, at(18.87) + 8],
  [at(23.97) - 8, at(23.97) + 8],
  [at(28.07) - 8, at(28.07) + 8],
  [at(31.9) - 8, at(31.9) + 8],
  [1014, 1036], // shartnoma → speaker (covers cut 1025)
];
export const FULL = { from: 258, to: 1026 }; // voice-over block, drawn under the wipes
export const STEPS = [
  { n: 1, from: 258, to: at(10.77), title: "Demontaj", sub: "va qora ishlar" },
  { n: 2, from: at(10.77), to: at(14.83), title: "Kommunikatsiya", sub: "elektr · santexnika" },
  { n: 3, from: at(14.83), to: at(18.87), title: "Pardozlash", sub: "pol · devor · shift" },
  { n: 4, from: at(18.87), to: at(23.97), title: "O‘rnatish", sub: "eshik · yoritish · jihozlar" },
  { n: 5, from: at(23.97), to: at(28.07), title: "Topshirish", sub: "tekshirish va obyektni topshirish" },
];
export const MEBEL = { from: at(28.07), to: at(31.9) };
export const SHART = { from: at(31.9), to: 1026 };
export const M = {
  hook: { from: 0, to: at(3.62) }, // big headline over the first two sentences
  emas: { from: at(3.7), to: 246 },
  cta: { from: at(36.8), to: DURATION },
};

export const SHOTS: [number, number, number, number][] = [
  [0, 258, 1.0, 1.06],
  [1026, DURATION + 1, 1.04, 1.1],
];

export const SFX: [number, string, number][] = [
  [2, "rm-whoosh.wav", 0.06],
  [20, "rm-ding.wav", 0.05],
  [at(5.28), "pop.wav", 0.06],
  [at(6.54), "pop.wav", 0.06],
  [at(7.9), "rm-shutter-modern.wav", 0.07],
  [246, "rm-whip.wav", 0.08],
  [at(10.77), "rm-whip.wav", 0.07],
  [at(11.68), "tick.wav", 0.08],
  [at(12.34), "tick.wav", 0.08],
  [at(13.56), "tick.wav", 0.08],
  [at(14.83), "rm-whip.wav", 0.07],
  [at(18.87), "rm-whip.wav", 0.07],
  [at(20.08), "tick.wav", 0.08],
  [at(20.82), "tick.wav", 0.08],
  [at(21.56), "tick.wav", 0.08],
  [at(23.97), "rm-whip.wav", 0.07],
  [at(27.4), "rm-ding.wav", 0.06],
  [at(28.07), "rm-whoosh.wav", 0.07],
  [at(31.9), "rm-page-turn.wav", 0.08],
  [at(33.0), "rm-switch.wav", 0.07],
  [1014, "rm-whip.wav", 0.08],
  [at(37.6), "rm-mouse-click.wav", 0.16],
  [at(38.3), "pop.wav", 0.06],
];

// Princeps Caeli (instrumental, from 1:27), kept well under the voice.
export const MUSIC_VOL = (f: number): number => {
  let v = 0.075;
  if (f > DURATION - 25) v *= Math.max(0, (DURATION - f) / 25);
  return v;
};
