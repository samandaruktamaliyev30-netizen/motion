import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";

/**
 * House walkthrough (clips IMG_8052–8062): no voice, no graphics, no colour changes (HLG footage tone-mapped to SDR only).
 * Music: Princeps Caeli (instrumental, ≈96 BPM, from 1:27.18 — music.wav starts on a downbeat).
 * Every cut lands on the first beat of a bar; shots last 2 bars or 1 bar, played at 0.9× for a calm pace.
 * Transitions are soft cross-dissolves (one beat long) with a barely visible settle of the incoming shot.
 */
const F = (p: string) => staticFile(`v20/${p}`);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fr = (s: number) => Math.round(s * 30);

// downbeats (s, relative to music.wav): bars at beats 8, 12, 20, 24, 32, 36, 44, 48, 56 (end at beat 64)
const CUTS = [4.92, 7.43, 12.49, 14.88, 19.83, 22.31, 27.3, 29.84, 34.92].map(fr);
export const UY_DURATION = fr(40.8);
const X = 18; // dissolve length (frames) ≈ one beat, centred on the downbeat
const H = X / 2;

// s00 yard → s01 facade → s02 stairs → s03 living room → s04 kitchen → s05 sunlit doorway →
// s06 sunlit room → s07 bedroom → s08 bathroom → s09 dining room
const Shot: React.FC<{ i: number; first: boolean }> = ({ i, first }) => {
  const f = useCurrentFrame();
  const e = Easing.inOut(Easing.sin)(Math.min(1, f / X));
  const style: React.CSSProperties = first ? {} : { opacity: e, transform: `scale(${1.03 - 0.03 * e})` };
  return (
    <AbsoluteFill style={style}>
      <OffthreadVideo src={F(`s${String(i).padStart(2, "0")}.mp4`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

export const UyAtmosfera: React.FC = () => {
  const f = useCurrentFrame();
  const starts = [0, ...CUTS];
  const ends = [...CUTS, UY_DURATION];
  const fadeIn = interpolate(f, [0, 12], [1, 0], cl);
  const fadeOut = interpolate(f, [UY_DURATION - 30, UY_DURATION], [0, 1], cl);
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden" }}>
      {starts.map((s, i) => {
        const from = i === 0 ? 0 : s - H;
        const to = i === starts.length - 1 ? ends[i] : ends[i] + H;
        return (
          <Sequence key={i} name={`Kadr ${i + 1}`} from={from} durationInFrames={to - from}>
            <Shot i={i} first={i === 0} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ backgroundColor: "black", opacity: Math.max(fadeIn, fadeOut) }} />
      <Audio name="Music: Princeps Caeli" src={F("music.wav")} volume={0.9} />
    </AbsoluteFill>
  );
};
