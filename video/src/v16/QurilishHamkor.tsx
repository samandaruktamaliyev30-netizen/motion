import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { DURATION, FACE, FULL, LOW, M, MUSIC_VOL, SFX, SHOTS } from "./timeline";
import { PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { Adc, Cta, Hook, Loyiha, Split, Taklif, Tri } from "./Motion";

const F = (p: string) => staticFile(`v16/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;

/** Gentle zoom per sentence; the camera glides between zoom levels (no snaps, no cuts). */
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

/** Motion block below the chin (speaker always visible): soft dissolve in/out; back-to-back blocks overlap by XF and cross-dissolve. */
const XF = 8;
/** raw.mp4 frame 857 is the last one before the speaker's eyes drift right. */
const HOLD = 857;
const Full: React.FC<{ name: string; r: R; fadeIn?: boolean; fadeOut?: boolean; extend?: boolean; children: React.ReactNode }> = ({ name, r, fadeIn = true, fadeOut = true, extend = false, children }) => {
  const len = d(r) + (extend ? XF : 0);
  return (
    <Sequence name={name} from={r.from} durationInFrames={len}>
      <FullFade len={len} fadeIn={fadeIn} fadeOut={fadeOut}>{children}</FullFade>
    </Sequence>
  );
};
const FullFade: React.FC<{ len: number; fadeIn: boolean; fadeOut: boolean; children: React.ReactNode }> = ({ len, fadeIn, fadeOut, children }) => {
  const f = useCurrentFrame();
  const i = fadeIn ? interpolate(f, [0, XF], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }) : 1;
  const o = fadeOut ? interpolate(f, [len - XF, len], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) }) : 1;
  const s = 1 - (1 - i) * 0.05 - (1 - o) * 0.04;
  return <AbsoluteFill style={{ opacity: Math.min(i, o), transform: `scale(${s})`, transformOrigin: "50% 68%" }}>{children}</AbsoluteFill>;
};

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const HIDE: [number, number][] = [...Object.values(FULL), ...Object.values(M)].map((r) => [r.from, r.to] as [number, number]);

export const QurilishHamkor: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      <Sequence name="Kadr (30.mp4, yuz tozalangan)" durationInFrames={HOLD}>
        <Video src={F("raw.mp4")} muted style={{ width: "100%", height: "100%" }} />
      </Sequence>
      {/* hold the last frame before the speaker glances to the side; the camera keeps gliding */}
      <Sequence name="Oxirgi kadr (to‘xtatilgan)" from={HOLD}>
        <Img src={F("last.jpg")} style={{ width: "100%", height: "100%" }} />
      </Sequence>
    </Camera>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.3) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 48%, rgba(0,0,0,0.3) 68%, rgba(0,0,0,0.12) 100%)" }} />

    <StyleCaptions phrases={PHRASES} top={LOW} hide={HIDE} scale={0.85} />

    <S name="Maxsus taklif" r={M.taklif}><Taklif dur={d(M.taklif)} /></S>
    <S name="CTA: biz bilan bog‘laning" r={M.cta}><Cta dur={d(M.cta)} /></S>

    <Full name="Hook: qurilish kompaniyangiz bormi?" r={FULL.hook} fadeIn={false}><Hook /></Full>
    <Full name="Arxitektura / Fasad / Interyer" r={FULL.tri} extend><Tri /></Full>
    <Full name="Sifatli loyiha = muhim bosqich" r={FULL.loyiha} extend><Loyiha /></Full>
    <Full name="A.D.C Studio + hamkorlik (jamoa)" r={FULL.adc}><Adc /></Full>
    <Full name="Siz qurasiz / biz loyihalaymiz" r={FULL.split}><Split /></Full>

    <Audio name="Voice (tekislangan)" src={F("voice.wav")} volume={(f) => interpolate(f, [DURATION - 3, DURATION], [1, 0], clamp)} />
    {SFX.map(([t, file, vol], i) => (
      <Sequence key={i} name={`sfx ${file}`} from={t} durationInFrames={60}>
        <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
      </Sequence>
    ))}
    <Audio name="Music: The xx – Intro" src={F("music.wav")} volume={(f) => MUSIC_VOL(f)} />
  </AbsoluteFill>
);

export const QURILISHHAMKOR_DURATION = DURATION;
