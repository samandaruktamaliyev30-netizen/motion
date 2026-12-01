import React from "react";
import { AbsoluteFill, interpolate, Easing, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, BROLL, CLIPS, DURATION, FACE, LOW, M, SEAM, SHOTS, SPLIT, SPLIT_SHIFT, TITLE, WHO, type Trans } from "./timeline";
import { PHRASES } from "./captions";
import { LyricCaptions } from "../v8/LyricCaptions";
import { Home, Share, Title, Two, Who } from "./Motion";

const RAW = staticFile("v10/raw.mp4");
const VOICE = staticFile("v10/voice.wav");
const GRADE = "contrast(1.05) saturate(1.03) brightness(1.02)";
const BGRADE = "contrast(1.05) saturate(0.97) brightness(0.96)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const TR = 9;

/** 0 = full frame, 1 = split screen (spring in / out). */
const useSplit = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f - SPLIT.from, fps, config: { damping: 20, stiffness: 120 } });
  const out = spring({ frame: f - (SPLIT.to - 12), fps, config: { damping: 20, stiffness: 120 } });
  if (f < SPLIT.from) return 0;
  return Math.max(0, Math.min(1, inn - out));
};

/* Speaker: full frame with slow pushes; in split mode moved up into the top half. */
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const p = useSplit();
  const shot = SHOTS.find(([a, b]) => f >= a && f < b);
  let s = 1;
  let blur = 0;
  if (shot) {
    const [a, b, s0, s1] = shot;
    s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
    const since = f - a;
    if (a > 0 && since < 4) {
      s *= 1 + (4 - since) * 0.01;
      blur = (4 - since) * 1.0;
    }
  }
  s = s * (1 - p) + 1.0 * p;
  return (
    <AbsoluteFill style={{ transform: `translateY(${SPLIT_SHIFT * p}px) scale(${s})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px`, filter: `${GRADE} blur(${blur}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

const DirBlur: React.FC<{ id: string; sx: number; sy: number }> = ({ id, sx, sy }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation={`${sx} ${sy}`} />
    </filter>
  </svg>
);

/* One clip inside the bottom panel: enters with its transition, stays TR frames under the next one. */
const PanelClip: React.FC<{ src: string; dur: number; t: Trans; pos?: string; id: string; first: boolean }> = ({ src, dur, t, pos = "50% 50%", id, first }) => {
  const f = useCurrentFrame();
  const k = first ? 0 : interpolate(f, [0, TR], [1, 0], { ...clamp, easing: EASE });
  const push = interpolate(f, [0, dur + TR], [1.0, 1.07]);
  let tf = "";
  let sx = 0;
  let sy = 0;
  let blur = 0;
  if (t === "zoom") {
    tf = `scale(${1 + k * 0.4})`;
    blur = k * 14;
  } else if (t === "whip") {
    tf = `translateX(${k * 100}%)`;
    sx = k * 50;
  } else {
    tf = `translateY(${k * 100}%)`;
    sy = k * 50;
  }
  const url = sx || sy ? ` url(#${id})` : "";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {sx || sy ? <DirBlur id={id} sx={sx} sy={sy} /> : null}
      <AbsoluteFill style={{ transform: `${tf} scale(${push})`, filter: blur > 0 || url ? `${BGRADE} blur(${blur}px)${url}` : BGRADE }}>
        <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* Bottom panel of the split screen. */
const Panel: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSplit();
  if (p <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: SEAM, height: 1920 - SEAM, overflow: "hidden", transform: `translateY(${(1 - p) * (1920 - SEAM)}px)`, background: "#000" }}>
      {BROLL.map((b, i) => (
        <Sequence key={b.name} name={b.name} from={b.r.from} durationInFrames={b.r.to - b.r.from + (i < BROLL.length - 1 ? TR : 14)} layout="none">
          <PanelClip src={b.src} dur={b.r.to - b.r.from} t={b.t} pos={b.pos} id={`v10db${i}`} first={i === 0} />
        </Sequence>
      ))}
      {/* readability at the seam + soft bottom vignette */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.0) 30%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.35) 100%)" }} />
      {/* seam line */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 3, background: "rgba(255,255,255,0.75)", boxShadow: "0 0 18px rgba(255,255,255,0.6)", opacity: interpolate(f, [SPLIT.from, SPLIT.from + 10], [0, 1], clamp) }} />
    </div>
  );
};

const Flash: React.FC<{ at: number[] }> = ({ at: cuts }) => {
  const f = useCurrentFrame();
  const v = Math.max(0, ...cuts.map((c) => interpolate(f, [c - 2, c, c + 6], [0, 0.3, 0], clamp)));
  if (v <= 0) return null;
  return <div style={{ position: "absolute", left: 0, right: 0, top: SEAM, bottom: 0, background: "rgba(255,250,240,1)", opacity: v, mixBlendMode: "screen" }} />;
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

const FULL_HIDE: [number, number][] = [[TITLE.from, TITLE.to], [SPLIT.from, SPLIT.to], [M.home.from, M.home.to], [M.share.from, M.share.to]];
const SPLIT_HIDE: [number, number][] = [[0, SPLIT.from], [M.two.from, M.two.to], [SPLIT.to, DURATION]];

export const Ikki: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      {CLIPS.map((c, i) => (
        <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
          <Video src={RAW} muted trimBefore={c.srcStart} />
        </Sequence>
      ))}
    </Camera>

    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.35) 100%)" }} />
    <Panel />
    <Flash at={BROLL.slice(1).map((b) => b.r.from)} />

    <LyricCaptions phrases={PHRASES} top={LOW + 10} hide={FULL_HIDE} />
    <LyricCaptions phrases={PHRASES} top={SEAM + 60} hide={SPLIT_HIDE} />
    {WHO.map((w, i) => (
      <S key={i} name={`${w.n}-tadbirkor`} r={w.r}><Who n={w.n} dur={d(w.r)} /></S>
    ))}

    <S name="Sarlavha: BIZNESDAGI IKKI XIL ODAM" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="Ikki tadbirkor" r={M.two}><Two dur={d(M.two)} /></S>
    <S name="Uy: kuch yoki energiya yo'qotish" r={M.home}><Home dur={d(M.home)} a={rel(51.24, M.home)} b={rel(53.34, M.home)} /></S>
    <S name="CTA: yaqinlaringizga yuboring" r={M.share}><Share dur={d(M.share)} /></S>

    {/* sound design */}
    <Sfx name="bass" f={2} v={0.35} />
    <Sfx name="rm-whoosh" f={TITLE.to - 10} v={0.5} />
    <Sfx name="whoosh" f={SPLIT.from - 2} v={0.45} />
    {BROLL.slice(1).map((b, i) => <Sfx key={i} name={b.t === "whip" ? "rm-whip" : "rm-whoosh"} f={b.r.from - 2} v={0.4} />)}
    {WHO.map((w, i) => <Sfx key={`w${i}`} name="pop" f={w.r.from + 1} v={0.35} />)}
    <Sfx name="whoosh" f={SPLIT.to - 12} v={0.4} />
    <Sfx name="pop" f={M.home.from} v={0.4} />
    <Sfx name="tick" f={at(51.24)} v={0.35} />
    <Sfx name="tick" f={at(53.34)} v={0.35} />
    <Sfx name="rm-mouse-click" f={M.share.from + 33} v={0.45} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} />
      </Sequence>
    ))}
    <Audio name="Music: YOM OFFICIEL - Garden of Eden (Kimyo papkasidan)" src={staticFile("v10/music.wav")} volume={0.9} />
  </AbsoluteFill>
);

export const IKKI_DURATION = DURATION;
