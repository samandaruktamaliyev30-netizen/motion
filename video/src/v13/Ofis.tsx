import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BROLL, DURATION, FACE, LOW, M, MUSIC_TRIM, MUSIC_VOL, SFX, SHOTS } from "./timeline";
import { PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { Checks, Cta, Photos, Problems, Process } from "./Glass";

const F = (p: string) => staticFile(`v13/${p}`);
const GRADE = "contrast(1.05) saturate(0.97) brightness(1.03)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;

/** Soft punch-ins per sentence (no hard cuts). */
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const shot = SHOTS.find(([a, b]) => f >= a && f < b) ?? SHOTS[SHOTS.length - 1];
  const [a, b, s0, s1] = shot;
  const s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px`, filter: GRADE }}>{children}</AbsoluteFill>;
};

/** Work-process B-roll: zoom-dissolve in and out. */
const BRoll: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const i = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const o = interpolate(f, [dur - 8, dur], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const s = interpolate(f, [0, dur], [1.05, 1.13]) + (1 - i) * 0.06;
  return (
    <AbsoluteFill style={{ opacity: i * o, transform: `scale(${s})`, filter: `${GRADE}${i < 1 || o < 1 ? ` blur(${(2 - i - o) * 6}px)` : ""}` }}>
      <Video src={F("work.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const HIDE: [number, number][] = Object.values(M).map((r) => [r.from, r.to] as [number, number]);

export const Ofis: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      <Video name="Kadr (21.mp4, yuz tozalangan)" src={F("raw.mp4")} muted style={{ width: "100%", height: "100%" }} />
    </Camera>
    <S name="Ish jarayoni: chizma ustida (9544b82b…)" r={BROLL}><BRoll dur={d(BROLL)} /></S>

    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 38% 40%, transparent 55%, rgba(0,0,0,0.3) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 45%, rgba(0,0,0,0.25) 70%, rgba(0,0,0,0.1) 100%)" }} />

    <StyleCaptions phrases={PHRASES} top={LOW} hide={HIDE} scale={0.85} />

    <S name="Hook: 3 ta ofis rasmi (shisha ramka)" r={M.photos}><Photos dur={d(M.photos)} /></S>
    <S name="Muammolar ro‘yxati" r={M.problems}><Problems dur={d(M.problems)} /></S>
    <S name="Jarayon: o‘lchov → tahlil → 3D" r={M.process}><Process dur={d(M.process)} /></S>
    <S name="Hammasi oldindan (switchlar)" r={M.checks}><Checks dur={d(M.checks)} /></S>
    <S name="CTA" r={M.cta}><Cta dur={d(M.cta)} /></S>

    <Audio name="Voice (tekislangan)" src={F("voice.wav")} />
    {SFX.map(([t, file, vol], i) => (
      <Sequence key={i} name={`sfx ${file}`} from={t} durationInFrames={60}>
        <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
      </Sequence>
    ))}
    <Audio name="Music: my head is empty (instrumental)" src={F("music.wav")} trimBefore={MUSIC_TRIM} volume={(f) => MUSIC_VOL(f)} />
  </AbsoluteFill>
);

export const OFIS_DURATION = DURATION;
