import React from "react";
import { AbsoluteFill, interpolate, Easing, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, BROLL, BROLL_END, CLIPS, DURATION, FACE, LOW, M, SHOTS, TITLE, CLOSE_TX, CLOSE_W } from "./timeline";
import { PHRASES } from "./captions";
import { MarkerCaptions } from "../shared/RefCaptions";
import { Book, Check, Cta, Pillars, Title, Who } from "./Motion";

const RAW = staticFile("v12/raw.mp4");
const RAW_CLOSE = staticFile("v12/raw_close.mp4");
const VOICE = staticFile("v12/voice.wav");
const GRADE = "contrast(1.06) saturate(1.04) brightness(1.02)";
const BGRADE = "contrast(1.05) saturate(0.96) brightness(0.95)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;


/* Speaker camera — same as KimBilanBiznes: hard cuts hidden by wide ↔ close-up framing.
   Wide: normal frame + gentle push. Close-up: sharp 4K-cut source, completely still (never shakes). */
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
  if (f >= BROLL[0].r.from && f < BROLL_END) return null; // hidden under the B-roll block
  const idx = SHOTS.findIndex(([a, b]) => f >= a && f < b);
  const i = idx < 0 ? SHOTS.length - 1 : idx;
  const [a, b, s0, s1] = SHOTS[i];
  // cut transition: the new shot settles from a slight zoom + blur in 6 frames (no white, no slide)
  const k = a > 0 ? interpolate(f - a, [0, 6], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const settle = `scale(${1 + k * 0.05})`;
  const tblur = k * 5;
  if (s0 > 1.1) {
    return (
      <AbsoluteFill style={{ filter: `${GRADE} blur(${tblur}px)`, overflow: "hidden", transform: settle }}>
        <div style={{ position: "absolute", left: CLOSE_TX[i], top: 0, width: CLOSE_W, height: 1920 }}>
          <SpeakerClips src={RAW_CLOSE} width={CLOSE_W} />
        </div>
      </AbsoluteFill>
    );
  }
  const s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) }) * (1 + k * 0.05);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `540px ${FACE.cy}px`, filter: `${GRADE} blur(${tblur}px)` }}>
      <SpeakerClips src={RAW} width={1080} />
    </AbsoluteFill>
  );
};

/* B-roll clip — reference style: plain hard cut in and out, slow push inside the shot. */
const BRollClip: React.FC<{ src: string; dur: number; pos?: string }> = ({ src, dur, pos = "50% 50%" }) => {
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

const HIDE: [number, number][] = [[TITLE.from, TITLE.to], ...Object.values(M).map((r) => [r.from, r.to] as [number, number])];

export const Egasi: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera />

    {BROLL.map((b, i) => (
      <S key={b.name} name={b.name} r={b.r}>
        <BRollClip src={b.src} dur={d(b.r)} pos={b.pos} />
      </S>
    ))}

    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.38) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, transparent 25%, transparent 50%, rgba(0,0,0,0.32) 64%, rgba(0,0,0,0.2) 100%)" }} />

    <MarkerCaptions phrases={PHRASES} top={LOW + 10} hide={HIDE} />

    <S name="Sarlavha: SIZ BIZNES EGASIMISIZ?" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="Biznes egasi | Xodim" r={M.who}><Who dur={d(M.who)} switchAt={rel(4.79, M.who)} /></S>
    <S name="Uch savol" r={M.check}><Check dur={d(M.check)} at={[2, rel(15.51, M.check), rel(17.4, M.check)]} /></S>
    <S name="Vazifa · Mas'uliyat · Nazorat · Boshqaruv" r={M.pillars}>
      <Pillars dur={d(M.pillars)} at={[rel(34.28, M.pillars), rel(35.36, M.pillars), rel(36.45, M.pillars), rel(37.48, M.pillars)]} mech={rel(38.97, M.pillars)} />
    </S>
    <S name="Kitob: Biznes bu san'at, biznes bu tizim" r={M.book}><Book dur={d(M.book)} l1={rel(41.83, M.book)} l2={rel(43.0, M.book)} /></S>
    <S name="CTA: pastdagi tugma" r={M.cta}><Cta dur={d(M.cta)} /></S>

    {/* sound design — soft swoosh only on B-roll cuts (reference style), nothing on speaker cuts */}
    {BROLL.map((b, i) => <Sfx key={`sw${i}`} name="rm-whoosh" f={b.r.from - 3} v={0.18} />)}
    <Sfx name="rm-whoosh" f={BROLL_END - 3} v={0.18} />
    {SHOTS.slice(1).filter(([a]) => a !== BROLL_END).map(([a], i) => <Sfx key={`cut${i}`} name="rm-whoosh" f={a - 3} v={0.16} />)}
    <Sfx name="tick" f={2} v={0.2} />
    <Sfx name="pop" f={20} v={0.35} />
    <Sfx name="rm-whoosh" f={TITLE.to - 9} v={0.4} />
    <Sfx name="rm-switch" f={at(4.79)} v={0.3} />
    <Sfx name="pop" f={M.check.from + 2} v={0.3} />
    <Sfx name="pop" f={at(15.51)} v={0.3} />
    <Sfx name="pop" f={at(17.4)} v={0.3} />
    <Sfx name="tick" f={at(34.28)} v={0.3} />
    <Sfx name="tick" f={at(35.36)} v={0.3} />
    <Sfx name="tick" f={at(36.45)} v={0.3} />
    <Sfx name="tick" f={at(37.48)} v={0.3} />
    <Sfx name="riser" f={M.book.from - 18} v={0.2} />
    <Sfx name="bass" f={M.book.from + 8} v={0.4} />
    <Sfx name="rm-mouse-click" f={M.cta.from + 41} v={0.45} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} volume={(fr) => Math.min(1, (fr + 1) / 3, (c.srcEnd - c.srcStart - fr) / 3)} />
      </Sequence>
    ))}
    <Audio name="Music: YOM OFFICIEL - Garden of Eden (quiet bed, voice first)" src={staticFile("v12/music.wav")} volume={0.6} />
  </AbsoluteFill>
);

export const EGASI_DURATION = DURATION;
