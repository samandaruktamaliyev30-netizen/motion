import React from "react";
import { AbsoluteFill, interpolate, Easing, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, BROLL, CLIPS, DURATION, FACE, LOW, M, SEAM, SHOTS, SPLIT, SPLIT_SHIFT, TITLE, WHO, CLOSE_TX, CLOSE_W } from "./timeline";
import { PHRASES } from "./captions";
import { MarkerCaptions } from "../shared/RefCaptions";
import { Home, Share, Title, Toggle, Two } from "./Motion";

const RAW = staticFile("v10/raw.mp4");
const RAW_CLOSE = staticFile("v10/raw_close.mp4");
const VOICE = staticFile("v10/voice.wav");
const GRADE = "contrast(1.05) saturate(1.03) brightness(1.02)";
const BGRADE = "contrast(1.05) saturate(0.97) brightness(0.96)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0 = full frame, 1 = split screen (spring in / out). */
const useSplit = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f - SPLIT.from, fps, config: { damping: 20, stiffness: 120 } });
  const out = spring({ frame: f - (SPLIT.to - 12), fps, config: { damping: 20, stiffness: 120 } });
  if (f < SPLIT.from) return 0;
  return Math.max(0, Math.min(1, inn - out));
};

/* Speaker — reference style: hard cuts; jump cuts hidden by switching wide ↔ close-up framing (SHOTS),
   also inside the split screen; in split mode moved up into the top half. */
const SpeakerClips: React.FC<{ src: string; width: number }> = ({ src, width }) => (
  <>
    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart} layout="none">
        <Video src={src} muted trimBefore={c.srcStart} objectFit="fill" style={{ position: "absolute", left: 0, top: 0, width, height: 1920 }} />
      </Sequence>
    ))}
  </>
);
const Camera: React.FC = () => {
  const f = useCurrentFrame();
  const p = useSplit();
  const idx = SHOTS.findIndex(([a, b]) => f >= a && f < b);
  const i = idx < 0 ? SHOTS.length - 1 : idx;
  const [a, b, s0, s1] = SHOTS[i];
  const shift = `translateY(${SPLIT_SHIFT * p}px)`;
  if (s0 > 1.1) {
    // close-up: sharp 4K-cut source, completely still (never shakes)
    return (
      <AbsoluteFill style={{ filter: GRADE, overflow: "hidden", transform: shift }}>
        <div style={{ position: "absolute", left: CLOSE_TX[i], top: 0, width: CLOSE_W, height: 1920 }}>
          <SpeakerClips src={RAW_CLOSE} width={CLOSE_W} />
        </div>
      </AbsoluteFill>
    );
  }
  const s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill style={{ transform: `${shift} scale(${s})`, transformOrigin: `540px ${FACE.cy}px`, filter: GRADE }}>
      <SpeakerClips src={RAW} width={1080} />
    </AbsoluteFill>
  );
};

/* One clip inside the bottom panel — reference style: plain hard cut, slow push inside the shot. */
const PanelClip: React.FC<{ src: string; dur: number; pos?: string }> = ({ src, dur, pos = "50% 50%" }) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, dur], [1.0, 1.06]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push})`, filter: BGRADE }}>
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
        <Sequence key={b.name} name={b.name} from={b.r.from} durationInFrames={b.r.to - b.r.from + (i < BROLL.length - 1 ? 0 : 14)} layout="none">
          <PanelClip src={b.src} dur={b.r.to - b.r.from} pos={b.pos} />
        </Sequence>
      ))}
      {/* readability at the seam + soft bottom vignette */}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.0) 30%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.35) 100%)" }} />
      {/* seam line */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 3, background: "rgba(255,255,255,0.75)", boxShadow: "0 0 18px rgba(255,255,255,0.6)", opacity: interpolate(f, [SPLIT.from, SPLIT.from + 10], [0, 1], clamp) }} />
    </div>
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

const FULL_HIDE: [number, number][] = [[TITLE.from, TITLE.to], [SPLIT.from, SPLIT.to], [M.home.from, M.home.to], [M.share.from, M.share.to]];
const SPLIT_HIDE: [number, number][] = [[0, SPLIT.from], [M.two.from, M.two.to], [SPLIT.to, DURATION]];

export const Ikki: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />

    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.35) 100%)" }} />
    <Panel />

    <MarkerCaptions phrases={PHRASES} top={LOW + 10} hide={FULL_HIDE} />
    <MarkerCaptions phrases={PHRASES} top={SEAM + 70} hide={SPLIT_HIDE} />
    <S name="Almashtirgich: 1-tadbirkor | 2-tadbirkor" r={{ from: WHO[0].r.from, to: WHO[WHO.length - 1].r.to }}><Toggle /></S>

    <S name="Sarlavha: BIZNESDAGI IKKI XIL ODAM" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="Ikki tadbirkor" r={M.two}><Two dur={d(M.two)} /></S>
    <S name="Uy: kuch yoki energiya yo'qotish" r={M.home}><Home dur={d(M.home)} a={rel(51.24, M.home)} b={rel(53.34, M.home)} /></S>
    <S name="CTA: yaqinlaringizga yuboring" r={M.share}><Share dur={d(M.share)} /></S>

    {/* sound design — soft swoosh only on B-roll cuts and the split in/out (reference style) */}
    {BROLL.map((b, i) => <Sfx key={`sw${i}`} name="rm-whoosh" f={b.r.from - 3} v={0.16} />)}
    <Sfx name="rm-whoosh" f={SPLIT.to - 12} v={0.16} />
    <Sfx name="bass" f={2} v={0.35} />
    <Sfx name="rm-whoosh" f={TITLE.to - 10} v={0.5} />
    {WHO.slice(1).map((w, i) => <Sfx key={`w${i}`} name="tick" f={w.r.from} v={0.3} />)}
    <Sfx name="pop" f={M.home.from} v={0.4} />
    <Sfx name="tick" f={at(51.24)} v={0.35} />
    <Sfx name="tick" f={at(53.34)} v={0.35} />
    <Sfx name="rm-mouse-click" f={M.share.from + 33} v={0.45} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: YOM OFFICIEL - Garden of Eden (Kimyo papkasidan)" src={staticFile("v10/music.wav")} volume={0.5} />
  </AbsoluteFill>
);

export const IKKI_DURATION = DURATION;
