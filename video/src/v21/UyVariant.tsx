import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";

/**
 * Two matching house videos in the style of the "Econom plus" reference: one still per room, a very slow camera
 * drift, soft dissolves between rooms, about 2 s per room. "Mebelli" uses the real frames; "Mebelsiz" uses the same frames with the
 * furniture removed (segmentation + LaMa + Stable Diffusion inpainting). Colours are the camera's own (HLG → SDR only).
 * Sound: each room keeps the natural sound recorded in that room (levelled), crossfading with the picture.
 */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SHOT = 60; // 2 s per room
const XF = 16; // soft dissolve into the next room

// yard → front door → stairs → living room → table room → kitchen → doorway → kids' room → bedroom → arched-window room
const ROOMS: { k: string; furn: boolean; move: [number, number, number, number] }[] = [
  { k: "A", furn: false, move: [1.0, 1.06, -20, 20] },
  { k: "C", furn: false, move: [1.06, 1.0, 0, 0] },
  { k: "D", furn: false, move: [1.0, 1.06, 20, -20] },
  { k: "E", furn: true, move: [1.0, 1.06, -16, 16] },
  { k: "F", furn: true, move: [1.06, 1.0, 0, 0] },
  { k: "G", furn: true, move: [1.0, 1.06, 18, -18] },
  { k: "H", furn: false, move: [1.0, 1.06, 0, 0] },
  { k: "J", furn: true, move: [1.06, 1.0, -16, 16] },
  { k: "K", furn: true, move: [1.0, 1.06, 16, -16] },
  { k: "M", furn: false, move: [1.0, 1.07, 0, 0] },
];
export const UYVARIANT_DURATION = ROOMS.length * SHOT + XF;

const Still: React.FC<{ src: string; move: [number, number, number, number]; first: boolean }> = ({ src, move, first }) => {
  const f = useCurrentFrame();
  const [s0, s1, x0, x1] = move;
  const t = f / (SHOT + XF);
  const o = first ? 1 : interpolate(f, [0, XF], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  const s = interpolate(t, [0, 1], [s0, s1], cl) * 1.04; // 1.04 keeps the edges covered while drifting
  const x = interpolate(t, [0, 1], [x0, x1], cl);
  return (
    <AbsoluteFill style={{ opacity: o, transform: `translateX(${x}px) scale(${s})` }}>
      <Img src={staticFile(`v21/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const Video: React.FC<{ empty: boolean }> = ({ empty }) => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {ROOMS.map((r, i) => (
      <Sequence key={r.k} name={`Xona ${i + 1} (${r.k})`} from={i * SHOT} durationInFrames={SHOT + XF}>
        <Still src={empty && r.furn ? `e_${r.k}.jpg` : `f_${r.k}.jpg`} move={r.move} first={i === 0} />
        <Audio
          src={staticFile(`v21/a_${r.k}.wav`)}
          volume={(t) => Math.min(i === 0 ? 1 : interpolate(t, [0, XF], [0, 1], cl), i === ROOMS.length - 1 ? interpolate(t, [SHOT - 10, SHOT + XF], [1, 0], cl) : interpolate(t, [SHOT, SHOT + XF], [1, 0], cl))}
        />
      </Sequence>
    ))}
  </AbsoluteFill>
);

export const UyMebelli: React.FC = () => <Video empty={false} />;
export const UyMebelsiz: React.FC = () => <Video empty />;
