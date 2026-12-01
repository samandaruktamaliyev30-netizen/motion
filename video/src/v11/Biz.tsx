import React from "react";
import { AbsoluteFill, interpolate, Easing, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, BROLL, BROLL_END, CLIPS, DURATION, FACE, LOW, M, SHOTS, TITLE } from "./timeline";
import { PHRASES } from "./captions";
import { LyricCaptions } from "../v8/LyricCaptions";
import { Book, Cta, DayOff, NoSystem, Percent, Title } from "./Motion";

const RAW = staticFile("v11/raw.mp4");
const VOICE = staticFile("v11/voice.wav");
const GRADE = "contrast(1.06) saturate(1.04) brightness(1.02)";
const BGRADE = "contrast(1.05) saturate(0.96) brightness(0.95)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;


/* Speaker camera — reference style: hard cuts; every jump cut is hidden by switching framing
   (wide ↔ close-up, alternating SHOTS); slow push inside each shot; no blur, no zoom-through. */
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const shot = SHOTS.find(([a, b]) => f >= a && f < b) ?? SHOTS[SHOTS.length - 1];
  const [a, b, s0, s1] = shot;
  const s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  // fully hidden under the B-roll block → skip decoding the speaker there (big render-time saving)
  if (f >= BROLL[0].r.from && f < BROLL_END) return null;
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px`, filter: GRADE }}>
      {children}
    </AbsoluteFill>
  );
};

/* B-roll clip — reference style: plain hard cut in and out, slow push inside the shot. */
const BRollClip: React.FC<{ src: string; dur: number; pos?: string }> = ({ src, dur, pos = "50% 50%" }) => {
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

export const Biz: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      {CLIPS.map((c, i) => (
        <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
          <Video src={RAW} muted trimBefore={c.srcStart} />
        </Sequence>
      ))}
    </Camera>

    {BROLL.map((b, i) => (
      <S key={b.name} name={b.name} r={b.r}>
        <BRollClip src={b.src} dur={d(b.r)} pos={b.pos} />
      </S>
    ))}

    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.38) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, transparent 25%, transparent 50%, rgba(0,0,0,0.32) 64%, rgba(0,0,0,0.2) 100%)" }} />

    <LyricCaptions phrases={PHRASES} top={LOW + 10} hide={HIDE} />

    <S name="Sarlavha: NEGA BIZNESLAR TEZ RIVOJLANMAYDI" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="Necha foizi?" r={M.percent}><Percent dur={d(M.percent)} /></S>
    <S name="Bir kun ishga bormasa" r={M.dayOff}><DayOff dur={d(M.dayOff)} /></S>
    <S name="Sabab: tizim yo'q" r={M.noSystem}><NoSystem dur={d(M.noSystem)} /></S>
    <S name="Ensiklopediya (TIZIM 360)" r={M.book}><Book dur={d(M.book)} bookAt={rel(48.82, M.book)} infoAt={rel(57.6, M.book)} /></S>
    <S name="CTA: pastdagi tugma" r={M.cta}><Cta dur={d(M.cta)} /></S>

    {/* sound design */}
    <Sfx name="bass" f={0} v={0.35} />
    <Sfx name="pop" f={4} v={0.35} />
    <Sfx name="pop" f={13} v={0.35} />
    <Sfx name="rm-whoosh" f={TITLE.to - 10} v={0.5} />
    <Sfx name="pop" f={M.percent.from} v={0.4} />
    <Sfx name="buzz" f={M.dayOff.from + 12} v={0.2} />
    <Sfx name="rm-switch" f={M.noSystem.from + 12} v={0.35} />
    <Sfx name="pop" f={M.book.from} v={0.4} />
    <Sfx name="riser" f={at(48.82) - 20} v={0.25} />
    <Sfx name="bass" f={at(48.82) + 6} v={0.45} />
    <Sfx name="rm-ding" f={at(57.6)} v={0.25} />
    <Sfx name="rm-mouse-click" f={M.cta.from + 39} v={0.45} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1} (asl)`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} />
      </Sequence>
    ))}
    <Audio name="Music: YOM OFFICIEL - Garden of Eden (quiet bed, voice first)" src={staticFile("v11/music.wav")} volume={0.6} />
  </AbsoluteFill>
);

export const BIZ_DURATION = DURATION;
