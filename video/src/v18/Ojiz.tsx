import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { BROLL, CLIPS, DURATION, FACE, SHOTS } from "./timeline";
import { PHRASES } from "./captions";
import { STEPS } from "./steps";
import { Board, LeftCaptions } from "./Board";
import { Leak } from "./Motion";

const RAW = staticFile("v18/raw.mp4");
const RAW_CLOSE = staticFile("v18/raw_close.mp4");
const VOICE = staticFile("v18/voice.wav");
const GRADE = "contrast(1.04) saturate(1.02)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* Transition-in styles, cycled at every join (8 frames): punch-zoom, side push, tilt, drop. Never shows an edge. */
const trans = (t: number, type: number): { transform: string; filter: string } => {
  const k = interpolate(t, [0, 8], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const s = 1 + 0.12 * k;
  const ty = type % 4;
  const tr =
    ty === 0 ? `scale(${s})` :
    ty === 1 ? `translateX(${(type % 8 < 4 ? 1 : -1) * 60 * k}px) scale(${s})` :
    ty === 2 ? `rotate(${2.5 * k}deg) scale(${s + 0.02 * k})` :
    `translateY(${-50 * k}px) scale(${s})`;
  return { transform: tr, filter: `blur(${k * 7}px)` };
};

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
  for (const b of BROLL) if (f >= b.r.from + 9 && f < b.r.to) return null;
  const idx = SHOTS.findIndex(([a, b]) => f >= a && f < b);
  const i = idx < 0 ? SHOTS.length - 1 : idx;
  const [a, , s] = SHOTS[i];
  const t = a > 0 ? trans(f - a, i) : { transform: "none", filter: "" };
  return (
    <AbsoluteFill style={{ transform: t.transform, transformOrigin: `540px ${FACE.cy}px`, filter: `${GRADE} ${t.filter}` }}>
      <SpeakerClips src={s > 1.05 ? RAW_CLOSE : RAW} />
    </AbsoluteFill>
  );
};

const BRoll: React.FC<{ src: string; dur: number; trim: number; type: number }> = ({ src, dur, trim, type }) => {
  const f = useCurrentFrame();
  const t = trans(f, type);
  const push = interpolate(f, [0, dur], [1.0, 1.06], clamp);
  return (
    <AbsoluteFill style={{ transform: `${t.transform} scale(${push})`, filter: `${t.filter} contrast(1.03)` }}>
      <Video src={staticFile(src)} muted trimBefore={Math.round(trim * 30)} objectFit="cover" style={{ width: 1080, height: 1920 }} />
    </AbsoluteFill>
  );
};

const S: React.FC<{ name: string; r: { from: number; to: number }; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={r.to - r.from}>{children}</Sequence>
);
const d = (r: { from: number; to: number }) => r.to - r.from;
const Sfx: React.FC<{ name: string; f: number; v?: number }> = ({ name, f, v = 0.5 }) => (
  <Sequence name={`SFX ${name}`} from={Math.max(0, f)} durationInFrames={45}>
    <Audio src={staticFile(`sfx/${name}.wav`)} volume={v} />
  </Sequence>
);

const CUTS = [...new Set([...SHOTS.slice(1).map(([a]) => a), ...BROLL.flatMap((b) => [b.r.from, b.r.to])])].sort((x, y) => x - y);
const WH = ["rm-whoosh", "rm-whip", "whoosh"];

export const Ojiz: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />
    {BROLL.map((b, i) => (
      <S key={i} name={`B-roll ${b.src}`} r={b.r}><BRoll src={b.src} dur={d(b.r)} trim={b.trim} type={i * 3 + 1} /></S>
    ))}
    {CUTS.map((c, i) => (
      <Sequence key={`lk${i}`} name="Light leak" from={c} durationInFrames={12}><Leak flip={i % 2 === 1} /></Sequence>
    ))}
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 55%, rgba(0,0,0,0.3) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 52%, rgba(0,0,0,0.22) 62%, rgba(0,0,0,0.1) 85%)" }} />

    <Board steps={STEPS} leftLabel="XODIM VA OYLIK" rightLabel="BIZNES TIZIMI" />
    <LeftCaptions phrases={PHRASES} />

    {CUTS.map((c, i) => <Sfx key={`cut${i}`} name={WH[i % 3]} f={c - 3} v={0.2} />)}
    {STEPS.slice(1).map((s, i) => <Sfx key={`st${i}`} name={s.big ? "rm-switch" : "tick"} f={s.from} v={s.big ? 0.32 : 0.14} />)}
    <Sfx name="rm-page-turn" f={4} v={0.22} />
    <Sfx name="pop" f={20} v={0.2} />
    <Sfx name="rm-ding" f={STEPS[STEPS.length - 1].from + 20} v={0.2} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: Echo Sax End (past)" src={staticFile("v18/music.wav")} volume={(fr) => 0.5 * Math.min(1, (DURATION - fr) / 45)} />
  </AbsoluteFill>
);

export const OJIZ_DURATION = DURATION;
