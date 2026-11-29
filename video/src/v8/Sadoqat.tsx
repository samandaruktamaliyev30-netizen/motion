import React from "react";
import { AbsoluteFill, interpolate, Easing, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { at, CLIPS, DURATION, FACE, LOW, M, MUSIC_DELAY, SHOTS, TITLE } from "./timeline";
import { PHRASES } from "./captions";
import { StyleCaptions } from "../shared/StyleCaptions";
import { End, Eye, Friend, Love, Sodiq, Title, Values } from "./Motion";

const RAW = staticFile("v8/raw.mp4");
const VOICE = staticFile("v8/voice.wav");
const GRADE = "contrast(1.07) saturate(1.04) brightness(1.02)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* Speaker camera: slow pushes, small steps on phrase changes (hide the jump cuts). */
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
  return (
    <AbsoluteFill style={{ transform: `scale(${s})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px`, filter: `${GRADE} blur(${blur}px)` }}>
      {children}
    </AbsoluteFill>
  );
};

/** Soft light flash at each motion insert's entrance. */
const Flash: React.FC<{ at: number[] }> = ({ at: cuts }) => {
  const f = useCurrentFrame();
  const v = Math.max(0, ...cuts.map((c) => interpolate(f, [c - 2, c, c + 7], [0, 0.28, 0], clamp)));
  if (v <= 0) return null;
  return <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 60%, rgba(255,250,240,1), rgba(255,240,215,0.4) 70%)", opacity: v, mixBlendMode: "screen" }} />;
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

export const Sadoqat: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    <Camera>
      {CLIPS.map((c, i) => (
        <Sequence key={i} name={`Spiker ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
          <Video src={RAW} muted trimBefore={c.srcStart} />
        </Sequence>
      ))}
    </Camera>

    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, transparent 50%, rgba(0,0,0,0.4) 100%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.15) 0%, transparent 25%, transparent 48%, rgba(0,0,0,0.35) 62%, rgba(0,0,0,0.2) 100%)" }} />
    <Flash at={Object.values(M).map((r) => r.from)} />

    <StyleCaptions phrases={PHRASES} top={LOW} hide={HIDE} />

    <S name="Sarlavha: SADOQAT 3 NARSADA NAMOYON BÖLADI" r={TITLE}><Title dur={d(TITLE)} /></S>
    <S name="Hurmat · Sha'n · Prinsip" r={M.values}>
      <Values dur={d(M.values)} on={[2, rel(7.2, M.values), rel(8.8, M.values)]} />
    </S>
    <S name="01 Muhabbatda" r={M.love}><Love dur={d(M.love)} stormAt={rel(16.9, M.love)} /></S>
    <S name="02 Do'stlikda" r={M.friend}><Friend dur={d(M.friend)} backAt={rel(21.4, M.friend)} /></S>
    <S name="03 Va'da · So'z · Vijdon" r={M.promise}>
      <Sodiq dur={d(M.promise)} on={[rel(27.07, M.promise), rel(28.24, M.promise), rel(29.59, M.promise)]} />
    </S>
    <S name="Hech kim ko'rmaganda" r={M.eye}><Eye dur={d(M.eye)} /></S>
    <S name="Yakun: To'g'ri yo'l" r={M.end}><End dur={d(M.end)} roadAt={rel(47.6, M.end)} /></S>

    {/* sound design */}
    <Sfx name="bass" f={2} v={0.4} />
    <Sfx name="rm-whoosh" f={TITLE.to - 9} v={0.55} />
    <Sfx name="pop" f={M.values.from + 2} v={0.4} />
    <Sfx name="tick" f={at(7.2)} v={0.35} />
    <Sfx name="tick" f={at(8.8)} v={0.35} />
    <Sfx name="whoosh" f={M.love.from - 4} v={0.4} />
    <Sfx name="whoosh" f={M.friend.from - 4} v={0.4} />
    <Sfx name="pop" f={at(21.6)} v={0.4} />
    <Sfx name="whoosh" f={M.promise.from - 4} v={0.4} />
    <Sfx name="tick" f={at(27.07)} v={0.35} />
    <Sfx name="tick" f={at(28.24)} v={0.35} />
    <Sfx name="tick" f={at(29.59)} v={0.35} />
    <Sfx name="rm-switch" f={M.eye.from + 16} v={0.4} />
    <Sfx name="whoosh" f={M.end.from - 4} v={0.4} />
    <Sfx name="rm-ding" f={at(47.6) + 24} v={0.3} />

    {CLIPS.map((c, i) => (
      <Sequence key={i} name={`Ovoz ${i + 1}`} from={c.out} durationInFrames={c.srcEnd - c.srcStart}>
        <Audio src={VOICE} trimBefore={c.srcStart} />
      </Sequence>
    ))}
    <Sequence name="Music: LoVibe - a good man with a broken heart (Kimyo papkasidan)" from={MUSIC_DELAY}>
      <Audio src={staticFile("v8/music.wav")} volume={(fr) => Math.min(1, fr / 10) * 1.0} />
    </Sequence>
  </AbsoluteFill>
);

export const SADOQAT_DURATION = DURATION;
