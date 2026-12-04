import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { CLIPS, CRIT_AT, DURATION, M, PHRASES, TABLE_KIUT, UNIS } from "./data";
import { Criteria, Cta, Hook, Table, UniCard, Vignette } from "./Motion";

// "Tibbiyot oliygohlari: kontrakt va joylashuv" — same footage and same university shots as the
// reference, but a different style: the speaker stays full-frame (no split-screen); every university
// swings in as a 3D photo card under his chin with an outlined rank number and a live scorecard,
// then a final comparison table. Pauses cut. Voice: linear gain only. No colour grade.
const F = (p: string) => staticFile(`v17/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;
const CAP_TOP = 920; // chin ≤ 880 (≤ 905 with the 1.08 zoom)
const ANCHOR = "555px 600px";

// zoom level changes on each section boundary (a hard "punch"), slow push inside the section
const SECTIONS = [0, M.criteria.from, ...UNIS.map((u) => u.from), M.table.from, M.cta.from];
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let i = 0;
  SECTIONS.forEach((s, k) => {
    if (f >= s) i = k;
  });
  const a = SECTIONS[i];
  const b = SECTIONS[i + 1] ?? DURATION;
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

const HIDE: [number, number][] = [...Object.values(M), ...UNIS].map((r) => [r.from, r.to] as [number, number]);
const CLICK = 120;
const SFX: [number, string, number][] = [
  [0, "bass.wav", 0.5],
  [0, "rm-whoosh.wav", 0.35],
  [M.criteria.from + CRIT_AT[1] + 6, "rm-switch.wav", 0.3],
  ...UNIS.flatMap((u) => [
    [u.from, "rm-whoosh.wav", 0.4] as [number, string, number],
    [u.from + 6, "pop.wav", 0.3] as [number, string, number],
    ...u.metrics.map((m) => [u.from + m.at, "tick.wav", 0.4] as [number, string, number]),
    [u.to - 8, "rm-whip.wav", 0.25] as [number, string, number],
  ]),
  [M.table.from, "rm-whoosh.wav", 0.35],
  [M.table.from + TABLE_KIUT + 18, "rm-ding.wav", 0.3],
  [M.cta.from + CLICK, "rm-mouse-click.wav", 0.5],
];

export const Oliygoh: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [DURATION - 8, DURATION], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Camera>
        {CLIPS.map(([a, b, o], i) => (
          <Video key={i} name={`Clip ${i + 1}`} src={F("raw.mp4")} muted trimBefore={a} from={o} durationInFrames={b - a} />
        ))}
      </Camera>
      <Vignette />
      <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />

      <S name="HOOK" r={M.hook}><Hook dur={d(M.hook)} /></S>
      <S name="Mezon: kontrakt + joylashuv" r={M.criteria}><Criteria dur={d(M.criteria)} at={CRIT_AT} /></S>
      {UNIS.map((u) => (
        <S key={u.key} name={`#${u.rank} ${u.name}`} r={u}><UniCard u={u} /></S>
      ))}
      <S name="Solishtiruv jadvali" r={M.table}><Table dur={d(M.table)} kiutAt={TABLE_KIUT} /></S>
      <S name="CTA" r={M.cta}><Cta dur={d(M.cta)} clickAt={CLICK} /></S>
      <AbsoluteFill style={{ backgroundColor: "black", opacity: fadeOut }} />

      {CLIPS.map(([a, b, o], i) => (
        <Audio key={i} name={`Voice ${i + 1}`} src={F("voice.wav")} trimBefore={a} from={o} durationInFrames={b - a} />
      ))}
      <Audio name="Music: Freedom (instrumental, quiet)" src={F("music.wav")} />
      {SFX.map(([fr, file, v], i) => (
        <Sequence key={i} from={fr} durationInFrames={50} name={`sfx ${file}`}>
          <Audio src={staticFile(`sfx/${file}`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const OLIYGOH_DURATION = DURATION;
