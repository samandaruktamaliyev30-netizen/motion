import React from "react";
// v20: same edit as v18 (assets reused from public/v18), only the board is now a green chalkboard with chalk writing.
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { CLIPS, CTA, DURATION, PHRASES } from "./data";
import { Board } from "./Board";

// "Repetitorga yoki maktabga?" — split screen: speaker on top (face never covered),
// a whiteboard below that fills in point by point as he speaks (like his own board photo).
// Pauses cut; the whole 4th point (58.2–80.6 s) is left uncut, as asked. Hair shine reduced (hair18.py). Voice: high-pass + linear
// gain only (the pauses are already clean, so no denoise). Music quietly under the voice. No board SFX.
const F = (p: string) => staticFile(`v18/${p}`);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CAP_BOTTOM = 1920 - 958; // pill sits right on top of the board's frame line (board frame at y 974)

// subtle alternate framing per clip to soften jump cuts
const Plate: React.FC = () => {
  const f = useCurrentFrame();
  let i = 0;
  CLIPS.forEach(([, , o], k) => {
    if (f >= o) i = k;
  });
  const base = i % 2 ? 1.05 : 1.0;
  const o = CLIPS[i][2];
  const settle = interpolate(f, [o, o + 6], [0.015, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960, overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${base + (i ? settle : 0)})`, transformOrigin: "540px 360px" }}>
        {CLIPS.map(([a, b, o2], k) => (
          <Video key={k} name={`Clip ${k + 1}`} src={F("top.mp4")} muted trimBefore={a} from={o2} durationInFrames={b - a} />
        ))}
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: "linear-gradient(180deg, transparent, rgba(0,0,0,0.35))" }} />
    </div>
  );
};

export const RepetitorMaktab3: React.FC = () => {
  const f = useCurrentFrame();
  const fadeOut = interpolate(f, [DURATION - 8, DURATION], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#171614" }}>
      <Plate />
      <Board />
      <StyleCaptions phrases={PHRASES} bottom={CAP_BOTTOM} size={46} hide={[[CTA, DURATION]]} />
      <AbsoluteFill style={{ backgroundColor: "black", opacity: fadeOut }} />
      {CLIPS.map(([a, b, o], i) => (
        <Audio key={i} name={`Voice ${i + 1}`} src={F("voice.wav")} trimBefore={a} from={o} durationInFrames={b - a} />
      ))}
      <Audio name="Music: LoVibe (quiet bed)" src={F("music.wav")} />
    </AbsoluteFill>
  );
};

export const REPETITOR3_DURATION = DURATION;
