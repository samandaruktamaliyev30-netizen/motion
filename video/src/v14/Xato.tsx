import React from "react";
import { AbsoluteFill, interpolate, Easing, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, CLIPS, CLOSE_TX, CLOSE_W, DURATION, FACE, LOW, M, PANEL, SEAM, SHOTS, SPLIT_SHIFT, SPLITS, TITLE } from "./timeline";
import { PHRASES } from "./captions";
import { MarkerCaptions } from "../shared/RefCaptions";
import { Cta, Nega, One, Sales, Same, System, Three, Title, Two } from "./Motion";

const RAW = staticFile("v14/raw.mp4");
const RAW_CLOSE = staticFile("v14/raw_close.mp4");
const VOICE = staticFile("v14/voice.wav");
const GRADE = "contrast(1.05) saturate(1.03) brightness(1.02)";
const BGRADE = "contrast(1.05) saturate(0.97) brightness(0.96)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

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
      {PANEL.map((b) => (
        <Sequence key={b.name} name={b.name} from={b.r.from} durationInFrames={b.r.to - b.r.from + 14} layout="none">
          <PanelClip src={b.src} dur={b.r.to - b.r.from} pos={b.pos} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.25) 75%, rgba(0,0,0,0.5) 100%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 3, background: "rgba(255,59,48,0.9)", boxShadow: "0 0 18px rgba(255,59,48,0.7)", opacity: Math.min(1, p * 2) }} />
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

export const Xato: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.35) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 52%, rgba(0,0,0,0.32) 62%, rgba(0,0,0,0.32) 80%, transparent 92%)" }} />
    <Panel />

    <MarkerCaptions phrases={PHRASES} top={LOW + 10} hide={MOTION} />

    <S name="Sarlavha: TADBIRKORLARDAGI BIR XIL XATOLIK (glitch)" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="Nega?" r={M.nega}><Nega dur={d(M.nega)} qAt={rel(3.99, M.nega)} /></S>
    <S name="Bir xil xato: olomon" r={M.same}><Same dur={d(M.same)} xAt={rel(5.89, M.same)} /></S>
    <S name="01 Ajralib turadigan taklif yo'q" r={M.one}><One dur={d(M.one)} /></S>
    <S name="02 Chegirma va arzon narx" r={M.two}><Two dur={d(M.two)} /></S>
    <S name="03 Mijozlar bazasi" r={M.three}><Three dur={d(M.three)} loopAt={rel(17.2, M.three)} /></S>
    <S name="Split: savdo to'xtaydi" r={M.sales}><Sales dur={d(M.sales)} dropAt={rel(24.96, M.sales)} /></S>
    <S name="Tizimsiz boshqaruv" r={M.system}><System dur={d(M.system)} b={rel(30.0, M.system)} /></S>
    <S name="CTA: yuboring + obuna" r={M.cta}><Cta dur={d(M.cta)} subAt={rel(34.93, M.cta)} /></S>

    {SHOTS.slice(1).map(([a], i) => <Sfx key={`cut${i}`} name="rm-whoosh" f={a - 3} v={0.16} />)}
    <Sfx name="buzz" f={0} v={0.18} />
    <Sfx name="buzz" f={30} v={0.14} />
    <Sfx name="rm-whoosh" f={TITLE.to - 9} v={0.35} />
    <Sfx name="pop" f={at(3.99)} v={0.35} />
    <Sfx name="tick" f={at(5.89)} v={0.3} />
    <Sfx name="pop" f={M.one.from + 2} v={0.3} />
    <Sfx name="pop" f={M.two.from + 2} v={0.3} />
    <Sfx name="rm-switch" f={M.two.from + 10} v={0.3} />
    <Sfx name="pop" f={M.three.from + 2} v={0.3} />
    <Sfx name="tick" f={at(17.2) + 26} v={0.3} />
    <Sfx name="bass" f={at(24.96) + 18} v={0.4} />
    <Sfx name="pop" f={at(30.0)} v={0.35} />
    <Sfx name="rm-mouse-click" f={M.cta.from + 30} v={0.4} />
    <Sfx name="rm-mouse-click" f={at(34.93) + 12} v={0.4} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: Metro Boomin - Superhero (quiet bed)" src={staticFile("v14/music.wav")} volume={0.6} />
  </AbsoluteFill>
);

export const XATO_DURATION = DURATION;
