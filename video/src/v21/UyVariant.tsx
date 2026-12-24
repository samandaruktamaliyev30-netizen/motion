import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";

/**
 * Two matching house videos in the style of the "Econom plus" reference: one frame per room brought to life with a
 * slow 2.5D camera dolly (depth map → parallax, mf_/me_*.mp4), soft dissolves between rooms, about 2 s per room. "Mebelli" uses the real frames; "Mebelsiz" uses the same frames with the
 * furniture removed (segmentation + SDXL inpainting, small leftovers cleaned with LaMa). Colours are the camera's own (HLG → SDR only).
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
  { k: "G", furn: false, move: [1.0, 1.06, 18, -18] }, // built-in kitchen: kept in both versions
  { k: "H", furn: false, move: [1.0, 1.06, 0, 0] },
  { k: "J", furn: true, move: [1.06, 1.0, -16, 16] },
  { k: "K", furn: true, move: [1.0, 1.06, 16, -16] },
  { k: "M", furn: false, move: [1.0, 1.07, 0, 0] },
];
export const UYVARIANT_DURATION = ROOMS.length * SHOT + XF;

const Room: React.FC<{ src: string; first: boolean }> = ({ src, first }) => {
  const f = useCurrentFrame();
  const o = first ? 1 : interpolate(f, [0, XF], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <OffthreadVideo src={staticFile(`v21/${src}`)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

const Video: React.FC<{ empty: boolean }> = ({ empty }) => (
  <AbsoluteFill style={{ backgroundColor: "black" }}>
    {ROOMS.map((r, i) => (
      <Sequence key={r.k} name={`Xona ${i + 1} (${r.k})`} from={i * SHOT} durationInFrames={SHOT + XF}>
        <Room src={empty && r.furn ? `me_${r.k}.mp4` : `mf_${r.k}.mp4`} first={i === 0} />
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
