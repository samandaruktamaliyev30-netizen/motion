import React from "react";
import { AbsoluteFill, interpolate, Easing, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, BROLL, BROLL_END, CLIPS, DURATION, FACE, LOW, M, SHOTS, TITLE, type Trans } from "./timeline";
import { PHRASES } from "./captions";
import { LyricCaptions } from "../v8/LyricCaptions";
import { Book, Cta, DayOff, NoSystem, Percent, Title } from "./Motion";

const RAW = staticFile("v11/raw.mp4");
const VOICE = staticFile("v11/voice.wav");
const GRADE = "contrast(1.06) saturate(1.04) brightness(1.02)";
const BGRADE = "contrast(1.05) saturate(0.96) brightness(0.95)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const TR = 9; // transition length (frames)

const DirBlur: React.FC<{ id: string; sx: number; sy: number }> = ({ id, sx, sy }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation={`${sx} ${sy}`} />
    </filter>
  </svg>
);

/* Speaker camera: slow pushes; zoom-through into the B-roll block; zoom-out arrival after it. */
const Camera: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const shot = SHOTS.find(([a, b]) => f >= a && f < b) ?? SHOTS[SHOTS.length - 1];
  const [a, b, s0, s1] = shot;
  let s = interpolate(f, [a, b], [s0, s1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  let blur = 0;
  const since = f - a;
  if (a > 0 && since < 4) {
    s *= 1 + (4 - since) * 0.01;
    blur = (4 - since) * 1.0;
  }
  const into = f >= BROLL[0].r.from ? 0 : interpolate(f, [BROLL[0].r.from - TR, BROLL[0].r.from], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const back = f < BROLL_END ? 0 : interpolate(f, [BROLL_END, BROLL_END + 10], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  s *= 1 + into * 0.3 + back * 0.25;
  blur += into * 12 + back * 10;
  // fully hidden under the B-roll block → skip decoding the speaker there (big render-time saving)
  if (f >= BROLL[0].r.from + TR && f < BROLL_END) return null;
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px`, filter: `${GRADE} blur(${blur}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

/* B-roll clip: enters with its transition; stays TR frames past its end under the next clip
   (no speaker/phone peeking through); the last one leaves only after the phone is gone. */
const BRollClip: React.FC<{ src: string; trim: number; pos?: string; dur: number; t: Trans; last: boolean; id: string }> = ({ src, trim, pos = "50% 50%", dur, t, last, id }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, TR], [1, 0], { ...clamp, easing: EASE });
  const push = interpolate(f, [0, dur + TR], [1.0, 1.08]);
  let tf = "";
  let sx = 0;
  let sy = 0;
  let blur = 0;
  if (t === "zoom") {
    tf = `scale(${1 + k * 0.35})`; // no blur here: a blurred, scaled video layer rendered white in full renders
  } else if (t === "whip") {
    tf = `translateX(${k * 100}%)`;
    sx = k * 60;
  } else {
    tf = `translateY(${k * -100}%)`;
    sy = k * 60;
  }
  const out = last ? interpolate(f, [dur, dur + TR], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const filterUrl = sx || sy ? ` url(#${id})` : "";
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {sx || sy ? <DirBlur id={id} sx={sx} sy={sy} /> : null}
      <AbsoluteFill style={{ transform: `${tf} scale(${push * (1 + out * 0.4)})`, filter: blur + out > 0 || filterUrl ? `${BGRADE} blur(${blur + out * 14}px)${filterUrl}` : BGRADE, opacity: 1 - out }}>
        <OffthreadVideo src={staticFile(src)} trimBefore={trim} muted style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pos }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Flash: React.FC<{ at: number[] }> = ({ at: cuts }) => {
  const f = useCurrentFrame();
  const v = Math.max(0, ...cuts.map((c) => interpolate(f, [c - 2, c, c + 7], [0, 0.32, 0], clamp)));
  if (v <= 0) return null;
  // plain translucent white (no mix-blend-mode: "screen" rendered as solid white in full renders)
  return <AbsoluteFill style={{ background: `rgba(255,252,245,${v})` }} />;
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
const CUTS = [...BROLL.map((b) => b.r.from), BROLL_END];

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
      <S key={b.name} name={b.name} r={{ from: b.r.from, to: b.r.to + TR }}>
        <BRollClip src={b.src} trim={0} pos={b.pos} dur={d(b.r)} t={b.t} last={i === BROLL.length - 1} id={`v11db${i}`} />
      </S>
    ))}

    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.38) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, transparent 25%, transparent 50%, rgba(0,0,0,0.32) 64%, rgba(0,0,0,0.2) 100%)" }} />
    <Flash at={CUTS} />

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
    <Sfx name="whoosh" f={BROLL[0].r.from - TR} v={0.4} />
    {BROLL.slice(1).map((b, i) => <Sfx key={i} name={b.t === "whip" ? "rm-whip" : "rm-whoosh"} f={b.r.from - 2} v={0.4} />)}
    <Sfx name="whoosh" f={BROLL_END} v={0.35} />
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
