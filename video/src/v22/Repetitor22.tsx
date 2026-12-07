import React from "react";
import { AbsoluteFill, Easing, Freeze, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { CLIPS, CTA, DURATION, PHRASES, TAIL } from "./data";
import { Board22 } from "./Board22";

// v22 "Repetitor va maktab o‘qituvchilari — 2-qism": speaker on top, green chalkboard below
// (laid out like his board photo). Every cut — ours and the two takes already in the file — gets a soft
// dissolve from a held frame with a tiny scale ease, so the jump is hard to notice.
// Voice: high-pass + gentle compression + gain to a normal level. Soft music (LoVibe), low.
const F = (p: string) => staticFile(`v22/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CAP_BOTTOM = 1920 - 958; // sits on the board's frame line; chin ≤ 566 in the plate
const SOURCE_CUTS = [440, 1955]; // source frames where the file itself changes take

const Dissolve: React.FC<{ srcFrame: number; dur: number }> = ({ srcFrame, dur }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, dur], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const s = interpolate(f, [0, dur], [1, 1.015], clamp);
  return (
    <AbsoluteFill style={{ opacity: o, transform: `scale(${s})` }}>
      <Freeze frame={0}>
        <Video src={F("top.mp4")} muted trimBefore={srcFrame} />
      </Freeze>
    </AbsoluteFill>
  );
};

const Plate: React.FC = () => (
  <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960, overflow: "hidden" }}>
    {CLIPS.map(([a, b, o], i) => (
      <Video key={i} name={`Clip ${i + 1}`} src={F("top.mp4")} muted trimBefore={a} from={o} durationInFrames={b - a} />
    ))}
    {CLIPS.slice(1).map(([a, , o], i) => {
      const prevEnd = CLIPS[i][1];
      const dur = SOURCE_CUTS.includes(a) ? 12 : 7;
      return (
        <Sequence key={`d${i}`} name={`Dissolve ${i + 1}`} from={o} durationInFrames={dur}>
          <Dissolve srcFrame={prevEnd - 1} dur={dur} />
        </Sequence>
      );
    })}
    <Sequence name="Hold last frame" from={DURATION - TAIL}>
      <Freeze frame={0}>
        <Video src={F("top.mp4")} muted trimBefore={CLIPS[CLIPS.length - 1][1] - 1} />
      </Freeze>
    </Sequence>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.35))" }} />
  </div>
);

export const Repetitor22: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [DURATION - 8, DURATION], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1410" }}>
      <Plate />
      <Board22 />
      <StyleCaptions phrases={PHRASES} bottom={CAP_BOTTOM} size={46} hide={[[CTA, DURATION]]} />
      <AbsoluteFill style={{ backgroundColor: "black", opacity: fadeOut }} />
      {CLIPS.map(([a, b, o], i) => (
        <Audio key={i} name={`Voice ${i + 1}`} src={F("voice.wav")} trimBefore={a} from={o} durationInFrames={b - a} />
      ))}
      <Audio name="Music: LoVibe (soft bed)" src={F("music.wav")} volume={interpolate(f, [DURATION - 30, DURATION], [1, 0], clamp)} />
    </AbsoluteFill>
  );
};

export const REPETITOR22_DURATION = DURATION;
