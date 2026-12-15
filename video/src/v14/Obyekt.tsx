import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BROLL, DURATION, FACE, FULL, LOW, M, MUSIC_VOL, SFX, SHOTS } from "./timeline";
import { PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { Adc, Bosh, Cost, Cta, Deliver, Hook, Params, Qulay, Stage } from "./Motion";

const F = (p: string) => staticFile(`v14/${p}`);
const GRADE = "contrast(1.05) saturate(0.95) brightness(1.02)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;
const XF = 6;

const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const shot = SHOTS.find(([a, b]) => f >= a && f < b) ?? SHOTS[SHOTS.length - 1];
  const [a, b, s0, s1] = shot;
  const s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px`, filter: GRADE }}>{children}</AbsoluteFill>;
};

/** Work B-roll: soft zoom-dissolve in and out. */
const BRoll: React.FC<{ src: string; dur: number }> = ({ src, dur }) => {
  const f = useCurrentFrame();
  const i = interpolate(f, [0, XF], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const o = interpolate(f, [dur - XF, dur], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const s = interpolate(f, [0, dur], [1.04, 1.12]) + (1 - i) * 0.05;
  return (
    <AbsoluteFill style={{ opacity: Math.min(i, o), transform: `scale(${s})`, filter: GRADE }}>
      <Video src={src} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const HIDE: [number, number][] = [...Object.values(M), ...Object.values(FULL)].map((r) => [r.from, r.to] as [number, number]);

export const Obyekt: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      <Video name="Kadr (22.mp4, yuz tozalangan)" src={F("raw.mp4")} muted style={{ width: "100%", height: "100%" }} />
    </Camera>
    {BROLL.map((b) => (
      <S key={b.name} name={b.name} r={b}><BRoll src={F(b.src)} dur={d(b)} /></S>
    ))}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.32) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 45%, rgba(0,0,0,0.3) 66%, rgba(0,0,0,0.12) 100%)" }} />

    <S name="Motion: boshidan oxirigacha" r={FULL.bosh}><Bosh dur={d(FULL.bosh)} /></S>
    <S name="Motion: qurilishda qulay" r={FULL.qulay}><Qulay dur={d(FULL.qulay)} /></S>

    <StyleCaptions phrases={PHRASES} top={LOW} hide={HIDE} scale={0.85} />

    <S name="Hook: turar joy / biznes markaz" r={M.hook}><Hook dur={d(M.hook)} /></S>
    <S name="Oxirgi bosqichga qoldirmang" r={M.stage}><Stage dur={d(M.stage)} /></S>
    <S name="Qo‘shimcha xarajat" r={M.cost}><Cost dur={d(M.cost)} /></S>
    <S name="Maydon / vazifa / daraja" r={M.params}><Params dur={d(M.params)} /></S>
    <S name="01 02 03" r={M.deliver}><Deliver dur={d(M.deliver)} /></S>
    <S name="A.D.C (tilla, shisha ramka)" r={M.adc}><Adc dur={d(M.adc)} /></S>
    <S name="CTA" r={M.cta}><Cta dur={d(M.cta)} /></S>

    <Audio name="Voice (tekislangan)" src={F("voice.wav")} />
    {SFX.map(([t, file, vol], i) => (
      <Sequence key={i} name={`sfx ${file}`} from={t} durationInFrames={60}>
        <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
      </Sequence>
    ))}
    <Audio name="Music: Phonk (instrumental)" src={F("music.wav")} volume={(f) => MUSIC_VOL(f)} />
  </AbsoluteFill>
);

export const OBYEKT_DURATION = DURATION;
