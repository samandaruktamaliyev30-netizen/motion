import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, CLIPS, DURATION, FACE, LOW, M, SHOTS, SLATES, TITLE } from "./timeline";
import { PHRASES } from "./captions";
import { MarkerCaptions } from "../shared/RefCaptions";
import { Ahead, DateSlate, First, Gift, Secret, Subscribe, Title } from "./Motion";

const RAW = staticFile("v15/raw.mp4");
const RAW_CLOSE = staticFile("v15/raw_close.mp4");
const VOICE = staticFile("v15/voice.wav");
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

/* still wide / close shots; each cut settles from a slight zoom + blur in 6 frames (reference-style hard cut). */
const Camera: React.FC = () => {
  const f = useCurrentFrame();
  // fully hidden under a slate → skip decoding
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
  <Sequence name={name} from={r.from} durationInFrames={r.to - r.from}>
    {children}
  </Sequence>
);
const d = (r: { from: number; to: number }) => r.to - r.from;
const rel = (sec: number, r: { from: number }) => at(sec) - r.from;
const Sfx: React.FC<{ name: string; f: number; v?: number }> = ({ name, f, v = 0.5 }) => (
  <Sequence name={`SFX ${name}`} from={Math.max(0, f)} durationInFrames={45}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const HIDE: [number, number][] = [[TITLE.from, TITLE.to], ...[...Object.values(SLATES), ...Object.values(M)].map((r) => [r.from, r.to] as [number, number])];

export const OtaOna: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.3) 100%)" }} />
    {/* soft dark band behind the caption / motion zone (white shirt + gold wall) */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.28) 60%, rgba(0,0,0,0.28) 80%, transparent 92%)" }} />

    <MarkerCaptions phrases={PHRASES} top={LOW + 20} hide={HIDE} />

    <S name="Sarlavha: HURMATLI OTA-ONALAR (kubiklar)" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="Gift: albatta ma'qul bo'ladi" r={M.gift}><Gift dur={d(M.gift)} popAt={rel(13.19, M.gift)} /></S>
    <S name="Medal: birinchilardan bo'lib" r={M.first}><First dur={d(M.first)} /></S>
    <S name="Obuna tugmasi" r={M.sub}><Subscribe dur={d(M.sub)} tapAt={rel(19.92, M.sub)} /></S>
    <S name="Kinetik: eng qiziqarlisi hali oldinda" r={M.ahead}><Ahead dur={d(M.ahead)} haliAt={rel(26.88, M.ahead)} /></S>
    <S name="Slate: hozircha sir" r={SLATES.secret}><Secret dur={d(SLATES.secret)} /></S>
    <S name="Slate: 23-dekabr" r={SLATES.date}><DateSlate dur={d(SLATES.date)} dateAt={rel(21.96, SLATES.date)} importantAt={rel(23.0, SLATES.date)} /></S>

    {/* sound design */}
    {SHOTS.slice(1).map(([a], i) => <Sfx key={`cut${i}`} name="rm-whoosh" f={a - 3} v={0.16} />)}
    {Object.values(SLATES).map((s, i) => <Sfx key={`wi${i}`} name="rm-whip" f={s.from - 2} v={0.3} />)}
    {Object.values(SLATES).map((s, i) => <Sfx key={`wo${i}`} name="rm-whoosh" f={s.to - 10} v={0.25} />)}
    {[0, 1, 2, 3, 4].map((i) => <Sfx key={`blk${i}`} name="pop" f={8 + i * 4} v={0.18} />)}
    <Sfx name="rm-ding" f={32} v={0.22} />
    <Sfx name="rm-shutter-modern" f={SLATES.secret.from + 50} v={0.35} />
    <Sfx name="bass" f={SLATES.secret.from + 50} v={0.35} />
    <Sfx name="rm-switch" f={SLATES.secret.from + 72} v={0.35} />
    <Sfx name="pop" f={at(13.19)} v={0.35} />
    <Sfx name="rm-ding" f={at(13.19) + 4} v={0.25} />
    <Sfx name="rm-whoosh" f={M.first.from} v={0.22} />
    <Sfx name="rm-ding" f={M.first.from + 14} v={0.22} />
    <Sfx name="rm-mouse-click" f={at(19.92)} v={0.45} />
    <Sfx name="ding" f={at(19.92) + 3} v={0.25} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Sfx key={`pg${i}`} name="rm-page-turn" f={SLATES.date.from + 6 + Math.round((rel(21.96, SLATES.date) - 6) * Math.sqrt((i + 1) / 8))} v={0.12} />)}
    <Sfx name="bass" f={at(21.96)} v={0.45} />
    <Sfx name="pop" f={at(23.0)} v={0.3} />
    <Sfx name="rm-whoosh" f={M.ahead.from - 2} v={0.25} />
    <Sfx name="pop" f={at(26.88)} v={0.3} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: EsDeeKid - Mist (build → drop on 23-dekabr)" src={staticFile("v15/music.wav")} volume={0.55} />
  </AbsoluteFill>
);

export const OTAONA_DURATION = DURATION;
