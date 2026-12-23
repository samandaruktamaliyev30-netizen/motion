import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { DURATION, FACE, FULL, HOOK, LOW, M, MUSIC_VOL, SFX, SHOTS } from "./timeline";
import { HOOK_PHRASES, PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { Arzon, Chek, Cta, Hook, Maqsad, Obyekt, Savol } from "./Motion";

const F = (p: string) => staticFile(`v19/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;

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

/** Full-screen scene; 8-frame fades never overlap a source cut, so no jump cut is ever visible. */
const XF = 8;
const Full: React.FC<{ name: string; r: R; fadeIn?: boolean; fadeOut?: boolean; children: React.ReactNode }> = ({ name, r, fadeIn = true, fadeOut = true, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    <FullFade len={d(r)} fadeIn={fadeIn} fadeOut={fadeOut}>{children}</FullFade>
  </Sequence>
);
const FullFade: React.FC<{ len: number; fadeIn: boolean; fadeOut: boolean; children: React.ReactNode }> = ({ len, fadeIn, fadeOut, children }) => {
  const f = useCurrentFrame();
  const i = fadeIn ? interpolate(f, [0, XF], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) }) : 1;
  const o = fadeOut ? interpolate(f, [len - XF, len], [1, 0], { ...clamp, easing: Easing.inOut(Easing.sin) }) : 1;
  const s = 1 + (1 - i) * 0.05 + (1 - o) * 0.06;
  return <AbsoluteFill style={{ opacity: Math.min(i, o), transform: `scale(${s})` }}>{children}</AbsoluteFill>;
};
const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const HIDE: [number, number][] = [...Object.values(FULL), ...Object.values(M)].map((r) => [r.from, r.to] as [number, number]);

export const EkspertJavob: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Sequence name="Kadr (56.mp4, yuz tozalangan + tiniqlashtirilgan)" from={HOOK}>
      <Camera>
        <Video src={F("raw.mp4")} muted style={{ width: "100%", height: "100%" }} />
      </Camera>
    </Sequence>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.22) 75%, rgba(0,0,0,0.1) 100%)" }} />

    <StyleCaptions phrases={PHRASES} top={LOW} hide={HIDE} scale={0.85} />

    <S name="Savollar + qo‘shimcha xarajat" r={M.savol}><Savol dur={d(M.savol)} /></S>
    <S name="Kvartira / ofis / noturar + jamoa" r={M.obyekt}><Obyekt dur={d(M.obyekt)} /></S>

    <Full name="Hook: boshqa studiya va’dasi (yuz yopilgan)" r={FULL.hook} fadeIn={false}>
      <Hook />
      <StyleCaptions phrases={HOOK_PHRASES} top={1380} scale={0.85} />
    </Full>
    <Full name="Arzon dizayn: faqat planirovka / sifatsiz 3D" r={FULL.arzon}><Arzon /></Full>
    <Full name="Hisob: chizmalar va smeta alohida" r={FULL.chek} fadeOut={false}><Chek /></Full>
    <Full name="Maqsadimiz: to‘liq loyiha (jamoa)" r={FULL.maqsad}><Maqsad /></Full>
    <Full name="CTA: bepul konsultatsiya" r={FULL.cta} fadeOut={false}><Cta /></Full>

    <Audio name="Hook ovozi (boshqa studiya)" src={F("hook_voice.wav")} />
    <Sequence name="Voice 56 (tekislangan)" from={HOOK}>
      <Audio src={F("voice.wav")} />
    </Sequence>
    {SFX.map(([t, file, vol], i) => (
      <Sequence key={i} name={`sfx ${file}`} from={t} durationInFrames={60}>
        <Audio src={staticFile(`sfx/${file}`)} volume={vol} />
      </Sequence>
    ))}
    <Audio name="Music: Metro Boomin – instrumental" src={F("music.wav")} volume={(f) => MUSIC_VOL(f)} />
  </AbsoluteFill>
);

export const EKSPERTJAVOB_DURATION = DURATION;
