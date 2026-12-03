import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { CLIPS, DURATION, LEVEL_AT, M, PHRASES, SHELF_B, SHOTS } from "./data";
import { Books, Cta, First, Hook, Level, Pct, Rank, Shelf, Think, Translate, Verdict, Vignette } from "./Motion";

// "Kimyo: rus yoki o‘zbek guruh?" — motion-heavy edit. The 4K take is used twice: a wide frame and a
// close-up cropped from 4K (no upscaling), switched with a punch-zoom + flash on every shot change.
// Short pauses cut; the voice itself is not processed. No colour grade. Cards below the chin.
const F = (p: string) => staticFile(`v16/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type R = { from: number; to: number };
const d = (r: R) => r.to - r.from;
const CAP_TOP = 1060; // chin: wide ≈ 876, close-up ≈ 1010
const ANCHOR = { W: "581px 700px", C: "540px 720px" }; // on the face, so it never leaves frame

const Camera: React.FC = () => {
  const f = useCurrentFrame();
  const k = SHOTS.findIndex(([a, b]) => f >= a && f < b);
  const [a, b, type] = SHOTS[Math.max(0, k)];
  const push = interpolate(f, [a, b], type === "W" ? [1.0, 1.1] : [1.0, 1.06], clamp);
  const punch = interpolate(f, [a, a + 8], [0.14, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const blur = interpolate(f, [a, a + 5], [6, 0], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${push + punch})`, transformOrigin: ANCHOR[type], filter: `blur(${blur}px)` }}>
      {CLIPS.map(([sa, sb, o], i) => {
        // only mount the pieces of this clip that overlap the current shot
        const from = Math.max(o, a);
        const to = Math.min(o + (sb - sa), b);
        if (to <= from) return null;
        return (
          <Sequence key={`${k}-${i}`} from={from} durationInFrames={to - from} layout="none">
            <Video src={F(type === "C" ? "close.mp4" : "raw.mp4")} muted trimBefore={sa + (from - o)} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const Flash: React.FC = () => {
  const f = useCurrentFrame();
  const c = SHOTS.map(([a]) => a).filter((x) => x > 0).find((x) => f >= x && f < x + 4);
  if (c === undefined) return null;
  return <AbsoluteFill style={{ background: "white", opacity: interpolate(f - c, [0, 4], [0.22, 0]) }} />;
};

const S: React.FC<{ name: string; r: R; children: React.ReactNode }> = ({ name, r, children }) => (
  <Sequence name={name} from={r.from} durationInFrames={d(r)}>
    {children}
  </Sequence>
);

const HIDE: [number, number][] = Object.values(M).map((r) => [r.from, r.to] as [number, number]);
const SFX: [number, string, number][] = [
  [0, "bass.wav", 0.55],
  [0, "rm-whoosh.wav", 0.4],
  [12, "rm-whip.wav", 0.35],
  ...SHOTS.slice(1).map(([a]) => [a, "rm-whoosh.wav", 0.18] as [number, string, number]),
  ...LEVEL_AT.slice(0, 2).map((x) => [M.level.from + x, "pop.wav", 0.35] as [number, string, number]),
  [M.level.from + LEVEL_AT[2], "rm-ding.wav", 0.25],
  [M.first.from, "bass.wav", 0.35],
  [M.shelf.from + SHELF_B, "buzz.wav", 0.18],
  [M.verdict.from + 7, "bass.wav", 0.4],
  [M.cta.from + 8, "pop.wav", 0.3],
  [M.cta.from + 14, "pop.wav", 0.3],
];

export const Guruh: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [DURATION - 8, DURATION], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      <Camera />
      <Vignette />
      <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />

      <S name="HOOK: rus vs o‘zbek" r={M.hook}><Hook dur={d(M.hook)} /></S>
      <S name="Fikrlaydigan tilda" r={M.think}><Think dur={d(M.think)} /></S>
      <S name="Rus tili darajasi" r={M.level}><Level dur={d(M.level)} at={LEVEL_AT} /></S>
      <S name="Rus adabiyotlari ∞" r={M.books}><Books dur={d(M.books)} /></S>
      <S name="Ingliz > rus > o‘zbek" r={M.rank}><Rank dur={d(M.rank)} /></S>
      <S name="90% ingliz tilida" r={M.pct}><Pct dur={d(M.pct)} /></S>
      <S name="1-o‘rin: rus" r={M.first}><First dur={d(M.first)} /></S>
      <S name="Oliy ta’lim kitoblari" r={M.shelf}><Shelf dur={d(M.shelf)} b={SHELF_B} /></S>
      <S name="Tarjima testlar" r={M.translate}><Translate dur={d(M.translate)} /></S>
      <S name="Xulosa: rus guruh" r={M.verdict}><Verdict dur={d(M.verdict)} /></S>
      <S name="CTA: komment" r={M.cta}><Cta dur={d(M.cta)} /></S>
      <Flash />
      <AbsoluteFill style={{ backgroundColor: "black", opacity: fadeOut }} />

      {CLIPS.map(([a, b, o], i) => (
        <Audio key={i} name={`Voice ${i + 1}`} src={F("orig.wav")} trimBefore={a} from={o} durationInFrames={b - a} />
      ))}
      <Audio name="Music: YOM – Garden of Eden (quiet)" src={F("music.wav")} />
      {SFX.map(([fr, file, v], i) => (
        <Sequence key={i} from={fr} durationInFrames={50} name={`sfx ${file}`}>
          <Audio src={staticFile(`sfx/${file}`)} volume={v} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const GURUH_DURATION = DURATION;
