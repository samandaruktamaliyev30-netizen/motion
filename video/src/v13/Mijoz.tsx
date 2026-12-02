import React from "react";
import { AbsoluteFill, interpolate, Easing, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, CLIPS, CLOSE_TX, CLOSE_W, DURATION, FACE, LOW, M, PANEL, SEAM, SHOTS, SPLIT_SHIFT, SPLITS, TITLE } from "./timeline";
import { PHRASES } from "./captions";
import { MarkerCaptions } from "../shared/RefCaptions";
import { Cta, Seam, Title } from "./Motion";
import { Chart, CoinStamp, Help, Kinetic, Loop, Scale } from "./Motion2";

const RAW = staticFile("v13/raw.mp4");
const RAW_CLOSE = staticFile("v13/raw_close.mp4");
const VOICE = staticFile("v13/voice.wav");
const GRADE = "contrast(1.05) saturate(1.03) brightness(1.02)";
const BGRADE = "contrast(1.05) saturate(0.97) brightness(0.96)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 0 = full frame, 1 = split screen (spring in / out per block). */
const useSplit = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  let p = 0;
  for (const s of SPLITS) {
    if (f < s.from || f >= s.to + 14) continue;
    const inn = spring({ frame: f - s.from, fps, config: { damping: 20, stiffness: 130 } });
    const out = spring({ frame: f - (s.to - 10), fps, config: { damping: 20, stiffness: 130 } });
    p = Math.max(0, Math.min(1, inn - out));
  }
  return p;
};

/* Speaker — still shots (wide / sharp close-up), hard cuts that settle from a slight zoom + blur in 6 frames. */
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
  const [a, , s0] = SHOTS[i];
  const k = a > 0 ? interpolate(f - a, [0, 6], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const tf = `translateY(${SPLIT_SHIFT * p}px) scale(${1 + k * 0.05})`;
  const filter = `${GRADE} blur(${k * 5}px)`;
  if (s0 > 1.05) {
    return (
      <AbsoluteFill style={{ filter, overflow: "hidden", transform: tf, transformOrigin: `540px ${FACE.cy}px` }}>
        <div style={{ position: "absolute", left: CLOSE_TX[i], top: 0, width: CLOSE_W, height: 1920 }}>
          <SpeakerClips src={RAW_CLOSE} width={CLOSE_W} />
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ transform: tf, transformOrigin: `540px ${FACE.cy}px`, filter }}>
      <SpeakerClips src={RAW} width={1080} />
    </AbsoluteFill>
  );
};

/* Bottom panel clip: hard cut that settles from a slight zoom + blur; slow push inside. */
const PanelClip: React.FC<{ src: string; dur: number; pos?: string }> = ({ src, dur, pos = "50% 50%" }) => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, dur], [1.0, 1.06]);
  const k = interpolate(f, [0, 6], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push * (1 + k * 0.06)})`, filter: `${BGRADE} blur(${k * 5}px)` }}>
        <OffthreadVideo src={staticFile(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Panel: React.FC = () => {
  const p = useSplit();
  if (p <= 0.001) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: SEAM, height: 1920 - SEAM, overflow: "hidden", transform: `translateY(${(1 - p) * (1920 - SEAM)}px)`, background: "#000" }}>
      {PANEL.map((b) => {
        const end = SPLITS.some((s) => s.to === b.r.to) ? 14 : 0;
        return (
          <Sequence key={b.name} name={b.name} from={b.r.from} durationInFrames={b.r.to - b.r.from + end} layout="none">
            <PanelClip src={b.src} dur={b.r.to - b.r.from} pos={b.pos} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 75%, rgba(0,0,0,0.35) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 3, background: "rgba(255,255,255,0.75)", boxShadow: "0 0 18px rgba(255,255,255,0.6)", opacity: Math.min(1, p * 2) }} />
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

const MOTION: [number, number][] = [[TITLE.from, TITLE.to], ...Object.values(M).map((r) => [r.from, r.to] as [number, number])];
const FULL_HIDE: [number, number][] = [...MOTION, ...SPLITS.map((s) => [s.from, s.to] as [number, number])];
const SPLIT_HIDE: [number, number][] = [...MOTION, [0, SPLITS[0].from], [SPLITS[0].to, SPLITS[1].from], [SPLITS[1].to, DURATION]];

export const Mijoz: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.35) 100%)" }} />
    {/* white shirt → keep white text readable: soft dark band behind the caption/motion area */}
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 52%, rgba(0,0,0,0.32) 62%, rgba(0,0,0,0.32) 80%, transparent 92%)" }} />
    <Panel />

    <MarkerCaptions phrases={PHRASES} top={LOW + 10} hide={FULL_HIDE} />
    <MarkerCaptions phrases={PHRASES} top={SEAM + 70} hide={SPLIT_HIDE} />

    <S name="Sarlavha: BIZNESDAGI ENG KATTA XATOLARDAN BIRI BU…" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="Tanga + XATO muhri" r={M.money}><CoinStamp dur={d(M.money)} /></S>
    <S name="Qo'l berib ko'rishish: chin dildan yordam" r={M.help}><Help dur={d(M.help)} at2={rel(15.12, M.help)} /></S>
    <S name="Kinetik: Lekin mijoz ahmoq emas" r={M.kinetic}>
      <Kinetic dur={d(M.kinetic)} words={[{ w: "Lekin", at: 0 }, { w: "mijoz", at: rel(23.63, M.kinetic) }, { w: "AHMOQ", at: rel(24.07, M.kinetic), big: true }, { w: "EMAS", at: rel(24.5, M.kinetic), big: true }]} />
    </S>
    <S name="Seam: tezroq sotish" r={SPLITS[1]}><Seam dur={d(SPLITS[1])} label="Tezroq sotish" /></S>
    <S name="Tarozi: ehtiyoj yoki pul" r={M.sense}><Scale dur={d(M.sense)} b={rel(27.61, M.sense)} see={rel(29.07, M.sense)} /></S>
    <S name="Grafik: sifat · ishonch · obro'" r={M.grow}><Chart dur={d(M.grow)} at={[rel(43.21, M.grow), rel(44.4, M.grow), rel(45.93, M.grow)]} /></S>
    <S name="Aylana: qayta-qayta sotib oladi" r={M.trust}><Loop dur={d(M.trust)} again={rel(53.37, M.trust)} /></S>
    <S name="CTA: fikringizni qoldiring" r={M.cta}><Cta dur={d(M.cta)} /></S>

    {/* sound design — soft swoosh on every cut and panel change, quiet pops for the cards */}
    {SHOTS.slice(1).map(([a], i) => <Sfx key={`cut${i}`} name="rm-whoosh" f={a - 3} v={0.16} />)}
    {PANEL.filter((b) => !SPLITS.some((s) => s.from === b.r.from)).map((b, i) => <Sfx key={`pn${i}`} name="rm-whoosh" f={b.r.from - 3} v={0.16} />)}
    <Sfx name="pop" f={6} v={0.3} />
    <Sfx name="rm-whoosh" f={TITLE.to - 9} v={0.35} />
    <Sfx name="rm-switch" f={M.money.from + 26} v={0.3} />
    <Sfx name="pop" f={M.help.from + 6} v={0.3} />
    <Sfx name="pop" f={at(15.12)} v={0.3} />
    <Sfx name="pop" f={at(29.07)} v={0.3} />
    <Sfx name="bass" f={M.money.from + 30} v={0.4} />
    <Sfx name="pop" f={at(24.07)} v={0.35} />
    <Sfx name="pop" f={at(24.5)} v={0.35} />
    <Sfx name="tick" f={at(43.21)} v={0.3} />
    <Sfx name="tick" f={at(44.4)} v={0.3} />
    <Sfx name="tick" f={at(45.93)} v={0.3} />
    <Sfx name="pop" f={at(53.37)} v={0.3} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: YOM OFFICIEL - Garden of Eden (from 0:20, quiet bed)" src={staticFile("v13/music.wav")} volume={0.6} />
  </AbsoluteFill>
);

export const MIJOZ_DURATION = DURATION;
