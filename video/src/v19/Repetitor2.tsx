import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { CLIPS, DURATION, M, PHRASES, ROUNDS } from "./data";
import { Chip, Cta, Final, Hook, LensCard, RoundCard, Shade, Share } from "./Motion";

// v19 "Repetitor vs maktab — 5 raund": same talk as v18, new style for reach.
// Full-frame speaker with punch-in cuts, a hard hook (REPETITOR vs MAKTAB), slow intro removed,
// every point is a "round" with a verdict and a running score, lens diagrams, share + subscribe.
// The 4th point is left uncut. Hair shine reduced (hair19.py). Voice: high-pass + linear gain only.
const F = (p: string) => staticFile(`v19/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;
const CAP_TOP = 950; // chin ≤ 884 (≤ 921 at the 1.08 zoom)
const ANCHOR = "540px 420px";

// zoom flips at every round chip / card / section (hard punch), slow push inside
const MARKS = [0, ...ROUNDS.flatMap((r) => [r.chip, r.from]), M.lensIn.from, M.lensOut.from, M.score.from, M.share.from, M.cta.from].sort((a, b) => a - b);
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let i = 0;
  MARKS.forEach((s, k) => {
    if (f >= s) i = k;
  });
  const a = MARKS[i];
  const b = MARKS[i + 1] ?? DURATION;
  const base = i % 2 ? 1.08 : 1.0;
  const s = interpolate(f, [a, b], [base, base + 0.03], clamp);
  const punch = i > 0 ? interpolate(f, [a, a + 7], [0.06, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  return <AbsoluteFill style={{ transform: `scale(${s + punch})`, transformOrigin: ANCHOR }}>{children}</AbsoluteFill>;
};

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const CHIPS = ROUNDS.map((r) => ({ from: r.chip, to: r.chipTo }));
const HIDE: [number, number][] = [...Object.values(M), ...ROUNDS, ...CHIPS].map((r) => [r.from, r.to] as [number, number]);
const CLICK = 40;
const SFX: [number, string, number][] = [
  [0, "rm-whoosh.wav", 0.4],
  [10, "bass.wav", 0.5],
  ...ROUNDS.flatMap((r) => {
    const v = Math.round(d(r) * 0.55);
    return [
      [r.chip, "rm-whip.wav", 0.3] as [number, string, number],
      [r.from, "rm-whoosh.wav", 0.3] as [number, string, number],
      [r.from + v, "rm-ding.wav", 0.28] as [number, string, number],
      [r.from + v + 10, "tick.wav", 0.4] as [number, string, number],
    ];
  }),
  [M.lensIn.from, "rm-whoosh.wav", 0.3],
  [M.lensOut.from, "rm-whoosh.wav", 0.3],
  [M.score.from, "bass.wav", 0.45],
  [M.share.from, "pop.wav", 0.3],
  [M.cta.from + CLICK, "rm-mouse-click.wav", 0.5],
];

export const Repetitor2: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [DURATION - 8, DURATION], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Camera>
        {CLIPS.map(([a, b, o], i) => (
          <Video key={i} name={`Clip ${i + 1}`} src={F("full.mp4")} muted trimBefore={a} from={o} durationInFrames={b - a} />
        ))}
      </Camera>
      <Shade />
      <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={52} hide={HIDE} />

      <S name="HOOK" r={M.hook}><Hook dur={d(M.hook)} /></S>
      {ROUNDS.map((r) => (
        <React.Fragment key={r.n}>
          <S name={`${r.n}-raund chip`} r={{ from: r.chip, to: r.chipTo }}><Chip r={r} dur={r.chipTo - r.chip} /></S>
          <S name={`${r.n}-raund: ${r.topic}`} r={r}><RoundCard r={r} dur={d(r)} /></S>
        </React.Fragment>
      ))}
      <S name="Yig‘ma linza" r={M.lensIn}><LensCard kind="in" dur={d(M.lensIn)} /></S>
      <S name="Sochma linza" r={M.lensOut}><LensCard kind="out" dur={d(M.lensOut)} /></S>
      <S name="Yakuniy hisob" r={M.score}><Final dur={d(M.score)} /></S>
      <S name="Ulashing" r={M.share}><Share dur={d(M.share)} /></S>
      <S name="CTA" r={M.cta}><Cta dur={d(M.cta)} clickAt={CLICK} /></S>
      <AbsoluteFill style={{ backgroundColor: "black", opacity: fadeOut }} />

      {CLIPS.map(([a, b, o], i) => (
        <Audio key={i} name={`Voice ${i + 1}`} src={F("voice.wav")} trimBefore={a} from={o} durationInFrames={b - a} />
      ))}
      <Audio name="Music: Garden of Eden (quiet bed)" src={F("music.wav")} />
      {SFX.map(([fr, file, v], i) => (
        <Sequence key={i} from={fr} durationInFrames={50} name={`sfx ${file}`}>
          <Audio src={staticFile(`sfx/${file}`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const REPETITOR2_DURATION = DURATION;
