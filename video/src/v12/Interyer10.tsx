import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, DURATION, FACE, LOW, M, MUSIC_VOL, SCENE, SFX, SHOTS } from "./timeline";
import { PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { House3D } from "./House3D";
import { Adc, Buzib, Cta, SceneOverlay, Siz, Stats } from "./Motion";

const F = (p: string) => staticFile(`v12/${p}`);
const GRADE = "contrast(1.06) saturate(0.97) brightness(1.02)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;

// Work-process B-roll for "Biz, A.D.C jamoasi, 7 yillik tajriba…"
const BROLL = [
  { name: "Ofis: chizmalar → jamoa (IMG_0172)", src: "b0172.mp4", from: at(22.0), to: at(23.62), trim: 60 },
  { name: "Ish jarayoni: kompyuterda reja (IMG_0178)", src: "b0178.mp4", from: at(23.62), to: at(25.24), trim: 30 },
  { name: "Ish jarayoni: dizayner (IMG_0176)", src: "b0176a.mp4", from: at(25.24), to: at(26.95), trim: 20 },
];

/** Punch-in camera on the speaker. */
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const shot = SHOTS.find(([a, b]) => f >= a && f < b) ?? SHOTS[SHOTS.length - 1];
  const [a, b, s0, s1] = shot;
  const s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px`, filter: GRADE }}>{children}</AbsoluteFill>;
};

const BRoll: React.FC<{ src: string; dur: number; trim: number }> = ({ src, dur, trim }) => {
  const f = useCurrentFrame();
  const x = interpolate(f, [0, 7], [1080, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const blur = interpolate(f, [0, 7], [14, 0], clamp);
  const s = interpolate(f, [0, dur], [1.04, 1.12]);
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${s})`, filter: `${GRADE} blur(${blur}px)` }}>
      <Video src={src} muted trimBefore={trim} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

/** Full-screen 3D scene: whip-slides in, slides out back to the speaker. */
const Scene3D: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const inn = interpolate(f, [0, 8], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const out = interpolate(f, [dur - 8, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const x = inn * 1080 - out * 1080;
  const blur = (inn + out) * 16;
  return (
    <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 32%, #24364F 0%, #121C2C 55%, #0A111C 100%)" }} />
      <House3D />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,17,28,0.35) 0%, transparent 14%, transparent 62%, rgba(10,17,28,0.75) 100%)" }} />
      <SceneOverlay />
    </AbsoluteFill>
  );
};

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const HIDE: [number, number][] = [[SCENE.from, SCENE.to], ...Object.values(M).map((r) => [r.from, r.to] as [number, number])];

export const Interyer10: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      <Video name="Kadr (20.mp4, yuz tozalangan)" src={F("raw.mp4")} muted style={{ width: "100%", height: "100%" }} />
    </Camera>

    {BROLL.map((b) => (
      <S key={b.name} name={b.name} r={b}>
        <BRoll src={F(b.src)} dur={d(b)} trim={b.trim} />
      </S>
    ))}

    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 45% 40%, transparent 55%, rgba(0,0,0,0.32) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 45%, rgba(0,0,0,0.3) 62%, rgba(0,0,0,0.12) 100%)" }} />

    <S name="3D motion (ovozcha 5.6–22.0)" r={SCENE}><Scene3D dur={d(SCENE)} /></S>

    <StyleCaptions phrases={PHRASES} top={LOW} hide={HIDE} scale={0.85} />

    <S name="Buzib qayta qurish?" r={M.buzib}><Buzib dur={d(M.buzib)} /></S>
    <S name="Aynan siz uchun" r={M.siz}><Siz dur={d(M.siz)} /></S>
    <S name="A.D.C (tilla, shisha ramka)" r={M.adc}><Adc dur={d(M.adc)} /></S>
    <S name="7 yil / 400+ loyiha" r={M.stats}><Stats dur={d(M.stats)} /></S>
    <S name="CTA: bepul konsultatsiya" r={M.cta}><Cta dur={d(M.cta)} /></S>

    <Audio name="Voice (tekislangan)" src={F("voice.wav")} />
    {SFX.map(([t, file, vol], i) => (
      <Sequence key={i} name={`sfx ${file}`} from={t} durationInFrames={60}>
        <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
      </Sequence>
    ))}
    <Audio name="Music: LoVibe – a good man with a broken heart" src={F("music.wav")} volume={(f) => MUSIC_VOL(f)} />
  </AbsoluteFill>
);

export const INTERYER10_DURATION = DURATION;
