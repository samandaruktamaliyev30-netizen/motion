import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { DURATION, FACE, LOW, M, MUSIC_VOL, SFX, SHOTS } from "./timeline";
import { PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { Emas, Hook, Hujjat, Obuna, Oila, Tizim } from "./Motion";

const F = (p: string) => staticFile(`v15/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;

/** Punch-ins: a different zoom on every sentence and on every hidden jump cut; a quick ease into each new zoom. */
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const i = Math.max(0, SHOTS.findIndex(([a, b]) => f >= a && f < b));
  const [a, b, s0, s1] = SHOTS[i] ?? SHOTS[SHOTS.length - 1];
  const prev = i > 0 ? SHOTS[i - 1][3] : s0;
  const snap = interpolate(f, [a, a + 4], [prev + (s0 - prev) * 0.75, s0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const drift = interpolate(f, [a, b], [0, s1 - s0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return <AbsoluteFill style={{ transform: `scale(${snap + drift})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px` }}>{children}</AbsoluteFill>;
};

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const HIDE: [number, number][] = Object.values(M).map((r) => [r.from, r.to] as [number, number]);

export const UyQurish: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      <Video name="Kadr (26.mp4: pauzalar kesilgan, 1.08×, yorug‘lik+kontrast)" src={F("raw.mp4")} muted style={{ width: "100%", height: "100%" }} />
    </Camera>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.3) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 48%, rgba(0,0,0,0.28) 68%, rgba(0,0,0,0.1) 100%)" }} />

    <StyleCaptions phrases={PHRASES} top={LOW} hide={HIDE} scale={0.85} />

    <S name="Hook: yer sotib oldingizmi?" r={M.hook}><Hook dur={d(M.hook)} /></S>
    <S name="Hali hammasi emas" r={M.emas}><Emas dur={d(M.emas)} /></S>
    <S name="Oila + kelajak" r={M.oila}><Oila dur={d(M.oila)} /></S>
    <S name="Elektr / kanalizatsiya / isitish" r={M.tizim}><Tizim dur={d(M.tizim)} /></S>
    <S name="Loyiha rasmiylashtirildi" r={M.hujjat}><Hujjat dur={d(M.hujjat)} /></S>
    <S name="Obuna" r={M.obuna}><Obuna dur={d(M.obuna)} /></S>

    <Audio name="Voice (tekislangan)" src={F("voice.wav")} />
    {SFX.map(([t, file, vol], i) => (
      <Sequence key={i} name={`sfx ${file}`} from={t} durationInFrames={60}>
        <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
      </Sequence>
    ))}
    <Audio name="Music: Top Flow – Silver Wind" src={F("music.wav")} volume={(f) => MUSIC_VOL(f)} />
  </AbsoluteFill>
);

export const UYQURISH_DURATION = DURATION;
