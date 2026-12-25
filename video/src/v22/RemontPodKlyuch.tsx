import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { DURATION, FACE, FULL, LOW, M, MUSIC_VOL, SFX, SHOTS, WIPES } from "./timeline";
import { PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { Cta, Emas, Hook, VoiceOver, Wipes } from "./Motion";

const F = (p: string) => staticFile(`v22/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;

const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const shot = SHOTS.find(([a, b]) => f >= a && f < b) ?? SHOTS[SHOTS.length - 1];
  const [a, b, s0, s1] = shot;
  const s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px` }}>{children}</AbsoluteFill>;
};
const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const HIDE: [number, number][] = [
  ...Object.values(M).map((r) => [r.from, r.to] as [number, number]),
  [FULL.from, FULL.to],
  ...WIPES,
];

export const RemontPodKlyuch: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      <Video name="Kadr (65.mp4, yuz tozalangan)" src={F("raw.mp4")} muted style={{ width: "100%", height: "100%" }} />
    </Camera>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 52%, rgba(0,0,0,0.3) 78%, rgba(0,0,0,0.15) 100%)" }} />

    <StyleCaptions phrases={PHRASES} top={LOW} hide={HIDE} scale={0.85} />

    <S name="Hook: remont pod klyuch?" r={M.hook}><Hook /></S>
    <S name="Oboy / laminat — emas" r={M.emas}><Emas dur={d(M.emas)} /></S>
    <S name="CTA: kommentariyaga +" r={M.cta}><Cta dur={d(M.cta)} /></S>

    <S name="Ozvuchka: 5 qadam + mebel + shartnoma" r={FULL}><VoiceOver /></S>
    <Wipes />

    <Audio name="Voice (kuchaytirilgan)" src={F("voice.wav")} />
    {SFX.map(([t, file, vol], i) => (
      <Sequence key={i} name={`sfx ${file}`} from={t} durationInFrames={60}>
        <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
      </Sequence>
    ))}
    <Audio name="Music: Princeps Caeli" src={F("music.wav")} volume={(f) => MUSIC_VOL(f)} />
  </AbsoluteFill>
);

export const REMONTPODKLYUCH_DURATION = DURATION;
