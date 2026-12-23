import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { DURATION, FACE, FULL, LOW, M, MUSIC_VOL, SFX, SHOTS } from "./timeline";
import { PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { Cta, Hook, Loyiha, Search, VoiceOver, Xavf } from "./Motion";

const F = (p: string) => staticFile(`v17/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;

/** Gentle zoom per section; the camera glides between zoom levels (no snaps). */
const GLIDE = 14;
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const zoomIn = (i: number) => {
    const [a, b, s0, s1] = SHOTS[i];
    return interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  };
  const i = Math.max(0, SHOTS.findIndex(([a, b]) => f >= a && f < b));
  let s = zoomIn(i);
  if (i > 0) {
    const t = interpolate(f, [SHOTS[i][0], SHOTS[i][0] + GLIDE], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    s = SHOTS[i - 1][3] + (s - SHOTS[i - 1][3]) * t;
  }
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px` }}>{children}</AbsoluteFill>;
};

/**
 * Full-screen scene. Fades are 8 frames and sit entirely on one side of every source cut,
 * so neither a jump cut nor the side-angle voice-over shot is ever visible.
 */
const XF = 8;
const Full: React.FC<{ name: string; r: R; fadeIn?: boolean; children: React.ReactNode }> = ({ name, r, fadeIn = true, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    <FullFade len={d(r)} fadeIn={fadeIn}>{children}</FullFade>
  </Sequence>
);
const FullFade: React.FC<{ len: number; fadeIn: boolean; children: React.ReactNode }> = ({ len, fadeIn, children }) => {
  const f = useCurrentFrame();
  const i = fadeIn ? interpolate(f, [0, XF], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }) : 1;
  const o = interpolate(f, [len - XF, len], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const s = 1 + (1 - i) * 0.05 + (1 - o) * 0.04;
  return <AbsoluteFill style={{ opacity: Math.min(i, o), transform: `scale(${s})` }}>{children}</AbsoluteFill>;
};

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const HIDE: [number, number][] = [...Object.values(FULL), ...Object.values(M)].map((r) => [r.from, r.to] as [number, number]);

export const RemontXarajat: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      <Video name="Kadr (54.1.mp4, yuz tozalangan)" src={F("raw.mp4")} muted style={{ width: "100%", height: "100%" }} />
    </Camera>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.22) 75%, rgba(0,0,0,0.1) 100%)" }} />

    <StyleCaptions phrases={PHRASES} top={LOW} hide={HIDE} scale={0.85} />

    <S name="Hook: remont byudjeti" r={M.hook}><Hook /></S>
    <S name="Kutilmagan ishlar → xarajat" r={M.xavf}><Xavf dur={d(M.xavf)} /></S>
    <S name="CTA: bepul konsultatsiya" r={M.cta}><Cta dur={d(M.cta)} /></S>

    <Full name="Qidiruv: remontga qancha pul ketadi?" r={FULL.search}><Search /></Full>
    <Full name="Ozvuchka (13.1–33.2): B-roll + kartochkalar" r={FULL.vo}><VoiceOver /></Full>
    <Full name="Loyiha asosida remont" r={FULL.plan}><Loyiha /></Full>

    <Audio name="Voice (tekislangan)" src={F("voice.wav")} />
    {SFX.map(([t, file, vol], i) => (
      <Sequence key={i} name={`sfx ${file}`} from={t} durationInFrames={60}>
        <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
      </Sequence>
    ))}
    <Audio name="Music: Pharrell – instrumental" src={F("music.wav")} volume={(f) => MUSIC_VOL(f)} />
  </AbsoluteFill>
);

export const REMONTXARAJAT_DURATION = DURATION;
