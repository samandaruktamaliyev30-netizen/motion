import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";

/**
 * House walkthrough (11 clips IMG_8052–8062): no voice, no graphics, no colour changes.
 * Cuts land on every 3rd beat of the music (Garden of Eden, 68 BPM); each cut is a short transition.
 */
const F = (p: string) => staticFile(`v20/${p}`);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const fr = (s: number) => Math.round(s * 30);

// beat times of the music (music.wav starts on a beat), every 3rd beat is a cut
const CUTS = [2.67, 5.29, 8.01, 10.63, 13.25, 16.06, 18.71, 21.47, 24.19, 26.93, 29.6, 32.22, 34.99].map(fr);
export const UY_DURATION = fr(38.5);
const H = 5; // half of a transition (frames)

type Tr = "zoom" | "whipL" | "whipR" | "whipU" | "whipD" | "dissolve" | "spin";
// s00 yard → s01 facade → s02 front door → s03 stairs → s04 living room → s05 kitchen → s06 kitchen cabinets →
// s07 sunlit doorway → s08 sunlit room → s09 bedroom → s10 bathroom → s11 chandelier → s12 dining room → s13 hall
const TR: Tr[] = ["zoom", "whipL", "whipU", "zoom", "whipL", "dissolve", "whipR", "zoom", "whipL", "spin", "whipU", "zoom", "dissolve"];

const look = (t: Tr, p: number, incoming: boolean): React.CSSProperties => {
  // p: 0 → 1 over the transition; returns the style of the outgoing (incoming=false) or incoming shot
  const e = Easing.inOut(Easing.cubic)(p);
  const blurPeak = (x: number) => Math.sin(Math.PI * x);
  switch (t) {
    case "zoom":
      return incoming
        ? { opacity: interpolate(p, [0.35, 0.6], [0, 1], cl), transform: `scale(${1.35 - 0.35 * e})`, filter: `blur(${(1 - e) * 14}px)` }
        : { transform: `scale(${1 + 0.6 * e})`, filter: `blur(${e * 14}px)` };
    case "whipL":
    case "whipR": {
      const d = t === "whipL" ? -1 : 1;
      const x = incoming ? (1 - e) * -d * 1080 : e * d * 1080;
      return { transform: `translateX(${x}px)`, filter: `blur(${blurPeak(p) * 22}px)` };
    }
    case "whipU":
    case "whipD": {
      const d = t === "whipU" ? 1 : -1;
      const y = incoming ? (1 - e) * -d * 1920 : e * d * 1920;
      return { transform: `translateY(${y}px)`, filter: `blur(${blurPeak(p) * 22}px)` };
    }
    case "spin":
      return incoming
        ? { opacity: interpolate(p, [0.4, 0.6], [0, 1], cl), transform: `rotate(${(1 - e) * -40}deg) scale(${1.4 - 0.4 * e})`, filter: `blur(${(1 - e) * 16}px)` }
        : { transform: `rotate(${e * 40}deg) scale(${1 + 0.4 * e})`, filter: `blur(${e * 16}px)` };
    case "dissolve":
      return incoming ? { opacity: e } : {};
  }
};

const Shot: React.FC<{ i: number; len: number; inTr?: Tr; outTr?: Tr; rate?: number }> = ({ i, len, inTr, outTr, rate = 1 }) => {
  const f = useCurrentFrame();
  const T = 2 * H;
  let style: React.CSSProperties = {};
  if (inTr && f < T) style = look(inTr, f / T, true);
  if (outTr && f >= len - T) style = look(outTr, (f - (len - T)) / T, false);
  return (
    <AbsoluteFill style={{ ...style, transformOrigin: "50% 50%" }}>
      <OffthreadVideo src={F(`s${String(i).padStart(2, "0")}.mp4`)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

export const UyAtmosfera: React.FC = () => {
  const f = useCurrentFrame();
  const starts = [0, ...CUTS];
  const ends = [...CUTS, UY_DURATION];
  const fadeIn = interpolate(f, [0, 8], [1, 0], cl);
  const fadeOut = interpolate(f, [UY_DURATION - 24, UY_DURATION], [0, 1], cl);
  return (
    <AbsoluteFill style={{ backgroundColor: "black", overflow: "hidden" }}>
      {starts.map((s, i) => {
        const from = i === 0 ? 0 : s - H;
        const to = i === starts.length - 1 ? ends[i] : ends[i] + H;
        return (
          <Sequence key={i} name={`Kadr ${i + 1}${i ? ` (${TR[i - 1]})` : ""}`} from={from} durationInFrames={to - from}>
            <Shot i={i} len={to - from} inTr={i ? TR[i - 1] : undefined} outTr={i < TR.length ? TR[i] : undefined} rate={i === starts.length - 1 ? 0.95 : 1} />
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ backgroundColor: "black", opacity: Math.max(fadeIn, fadeOut) }} />
      <Audio name="Music: Garden of Eden" src={F("music.wav")} volume={(fr2) => interpolate(fr2, [0, 6], [0, 0.9], cl)} />
    </AbsoluteFill>
  );
};
