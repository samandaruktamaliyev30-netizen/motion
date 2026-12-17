import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, CLIPS, DURATION, FACE, LOW, M, SHOTS, SLATES, TITLE } from "./timeline";
import { PHRASES } from "./captions";
import { MarkerCaptions } from "../shared/RefCaptions";
import { Ads, Budget, Cta, Flow, Guide, S1, S2, S3, S4, Title } from "./Motion";

const RAW = staticFile("v16/raw.mp4");
const RAW_CLOSE = staticFile("v16/raw_close.mp4");
const VOICE = staticFile("v16/voice.wav");
const GRADE = "contrast(1.04) saturate(1.02)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const SpeakerClips: React.FC<{ src: string }> = ({ src }) => (
  <>
    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart} layout="none">
        <Video src={src} muted trimBefore={c.srcStart} objectFit="fill" style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920 }} />
      </Sequence>
    ))}
  </>
);

const Camera: React.FC = () => {
  const f = useCurrentFrame();
  for (const s of Object.values(SLATES)) if (f >= s.from + 12 && f < s.to - 11) return null;
  const idx = SHOTS.findIndex(([a, b]) => f >= a && f < b);
  const [a, , s] = SHOTS[idx < 0 ? SHOTS.length - 1 : idx];
  const k = a > 0 ? interpolate(f - a, [0, 6], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + k * 0.05})`, transformOrigin: `540px ${FACE.cy}px`, filter: `${GRADE} blur(${k * 5}px)` }}>
      <SpeakerClips src={s > 1.05 ? RAW_CLOSE : RAW} />
    </AbsoluteFill>
  );
};

const S: React.FC<{ name: string; r: { from: number; to: number }; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={r.to - r.from}>{children}</Sequence>
);
const d = (r: { from: number; to: number }) => r.to - r.from;
const rel = (sec: number, r: { from: number }) => at(sec) - r.from;
const Sfx: React.FC<{ name: string; f: number; v?: number }> = ({ name, f, v = 0.5 }) => (
  <Sequence name={`SFX ${name}`} from={Math.max(0, f)} durationInFrames={45}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const HIDE: [number, number][] = [[TITLE.from, TITLE.to], ...[...Object.values(SLATES), ...Object.values(M)].map((r) => [r.from, r.to] as [number, number])];
const S4_AT = [37.9, 39.38, 40.0, 40.72, 41.68].map((s) => rel(s, M.s4));

export const Biznes: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.3) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.28) 60%, rgba(0,0,0,0.28) 80%, transparent 92%)" }} />

    <MarkerCaptions phrases={PHRASES} top={LOW + 20} hide={HIDE} />

    <S name="Sarlavha: BIZNESNI TEZ RIVOJLANMASLIK SABABI (ramka)" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="Budjet ↑ sotuv →" r={M.budget}><Budget dur={d(M.budget)} salesAt={rel(4.6, M.budget)} /></S>
    <S name="Slate: reklama ≠ sotuv" r={SLATES.ads}><Ads dur={d(SLATES.ads)} noAt={rel(10.25, SLATES.ads)} /></S>
    <S name="Slate: aniq ketma-ketlik" r={SLATES.flow}><Flow dur={d(SLATES.flow)} /></S>
    <S name="01 tahlil" r={M.s1}><S1 dur={d(M.s1)} /></S>
    <S name="02 segment" r={M.s2}><S2 dur={d(M.s2)} /></S>
    <S name="03 sotuv texnologiyasi" r={M.s3}><S3 dur={d(M.s3)} /></S>
    <S name="04 tizim" r={M.s4}><S4 dur={d(M.s4)} at={S4_AT} joinAt={rel(42.6, M.s4)} /></S>
    <S name="12 bo'limli qo'llanma" r={M.guide}><Guide dur={d(M.guide)} /></S>
    <S name="CTA: izohga 12" r={M.cta}><Cta dur={d(M.cta)} typeAt={rel(52.0, M.cta)} freeAt={rel(54.6, M.cta)} /></S>

    {SHOTS.slice(1).map(([a], i) => <Sfx key={`cut${i}`} name="rm-whoosh" f={a - 3} v={0.16} />)}
    {Object.values(SLATES).map((s, i) => <Sfx key={`wi${i}`} name="rm-whip" f={s.from - 2} v={0.3} />)}
    <Sfx name="rm-whoosh" f={2} v={0.22} />
    <Sfx name="rm-ding" f={30} v={0.2} />
    <Sfx name="rm-shutter-modern" f={at(10.25) + 6} v={0.35} />
    <Sfx name="bass" f={at(10.25) + 6} v={0.3} />
    {[0, 1, 2, 3].map((i) => <Sfx key={`fl${i}`} name="pop" f={SLATES.flow.from + 10 + i * 15} v={0.2} />)}
    {[M.s1, M.s2, M.s3, M.s4, M.guide, M.cta].map((r, i) => <Sfx key={`st${i}`} name="rm-whoosh" f={r.from - 2} v={0.2} />)}
    {S4_AT.map((x, i) => <Sfx key={`ch${i}`} name="pop" f={M.s4.from + x} v={0.22} />)}
    <Sfx name="rm-ding" f={at(42.6) + 10} v={0.25} />
    {[0, 1, 2, 3, 4, 5].map((i) => <Sfx key={`gt${i}`} name="tick" f={M.guide.from + 10 + i * 7} v={0.15} />)}
    <Sfx name="tick" f={at(52.0)} v={0.3} />
    <Sfx name="tick" f={at(52.0) + 5} v={0.3} />
    <Sfx name="rm-mouse-click" f={at(52.0) + 14} v={0.45} />
    <Sfx name="sms" f={at(52.0) + 16} v={0.25} />
    <Sfx name="pop" f={at(54.6)} v={0.35} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: Top Flow - Silver Wind (past)" src={staticFile("v16/music.wav")} volume={0.6} />
  </AbsoluteFill>
);

export const BIZNES_DURATION = DURATION;
