import React from "react";
import { Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { L } from "./timeline";

/**
 * Real photoreal renders (A.D.C project) take over from the schematic 3D model at
 * "3D ko‘rinishda siz uyingiz…": a scan line sweeps down and turns the model into the real render,
 * then the camera glides through the rooms with soft cross-zooms.
 * Scene-local frames (same clock as House3D / SceneOverlay).
 */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const IO = Easing.inOut(Easing.sin);

const START = L(17.54) + 16; // camera has dived into the model
const END = L(22.0);
const XF = 6; // cross-zoom length

type Shot = { src: string; room: string; len: number; fx0: number; fx1: number; s0: number; s1: number; oy?: number };
// fx: horizontal focus (0 = left edge, 1 = right edge of the overflow); s: zoom
const SHOTS: Shot[] = [
  { src: "10000.jpg", room: "Oshxona", len: 40, fx0: 0.1, fx1: 0.62, s0: 1.0, s1: 1.06 },
  { src: "10100.jpg", room: "Bolalar xonasi", len: 24, fx0: 0.35, fx1: 0.6, s0: 1.1, s1: 1.02 },
  { src: "40100.jpg", room: "Hammom", len: 24, fx0: 0.55, fx1: 0.35, s0: 1.02, s1: 1.1 },
  { src: "60100b.jpg", room: "Yotoqxona", len: 24, fx0: 0.3, fx1: 0.55, s0: 1.08, s1: 1.0 },
  { src: "70100.jpg", room: "Garderob", len: 99, fx0: 0.45, fx1: 0.55, s0: 1.0, s1: 1.1 },
];

const Frame: React.FC<{ shot: Shot; t: number; inn: number }> = ({ shot, t, inn }) => {
  const p = interpolate(t, [0, shot.len + XF], [0, 1], { ...cl, easing: IO });
  const fx = shot.fx0 + (shot.fx1 - shot.fx0) * p;
  const s = (shot.s0 + (shot.s1 - shot.s0) * p) * (1 + (1 - inn) * 0.08);
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", opacity: inn, filter: inn < 1 ? `blur(${(1 - inn) * 10}px)` : undefined }}>
      <Img
        src={staticFile(`v12/r/${shot.src}`)}
        style={{ position: "absolute", height: 1920, width: 1920 * (shot.src === "10000.jpg" ? 1.6 : 0.8), left: -fx * (1920 * (shot.src === "10000.jpg" ? 1.6 : 0.8) - 1080), top: 0, transform: `scale(${s})`, transformOrigin: `${fx * 100}% 45%`, filter: "contrast(1.04) saturate(1.04)" }}
      />
    </div>
  );
};

export const Renders: React.FC = () => {
  const s = useCurrentFrame();
  if (s < START || s >= END) return null;
  const t = s - START;

  // scan reveal of the first render over the 3D model
  const scan = interpolate(t, [0, 16], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const lineY = scan * 1920;

  let acc = 0;
  const layers: React.ReactNode[] = [];
  let current = SHOTS[0];
  SHOTS.forEach((sh, i) => {
    const a = acc;
    acc += sh.len;
    if (t < a || t >= acc + XF) return;
    const inn = i === 0 ? 1 : interpolate(t - a, [0, XF], [0, 1], { ...cl, easing: IO });
    if (t >= a) current = sh;
    layers.push(<Frame key={sh.src} shot={sh} t={t - a} inn={inn} />);
  });
  const roomIdx = SHOTS.indexOf(current);
  const roomStart = SHOTS.slice(0, roomIdx).reduce((x, y) => x + y.len, 0);
  const chip = interpolate(t - roomStart - (roomIdx === 0 ? 10 : 2), [0, 8], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <div style={{ position: "absolute", inset: 0, clipPath: scan < 1 ? `inset(0 0 ${1920 - lineY}px 0)` : undefined }}>
        {layers}
        {/* keep text readable at top/bottom */}
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,12,20,0.45) 0%, transparent 16%, transparent 62%, rgba(8,12,20,0.7) 100%)" }} />
      </div>
      {scan < 1 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: lineY - 3, height: 6, background: "linear-gradient(90deg, transparent, #FFE7B0 20%, white 50%, #FFE7B0 80%, transparent)", boxShadow: "0 0 40px 12px rgba(255,214,140,0.55)" }} />
      )}
      {/* room name chip under the brand tag */}
      <div style={{ position: "absolute", top: 205, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: chip }}>
        <div style={{ padding: "10px 28px", borderRadius: 999, background: "rgba(255,255,255,0.16)", border: "1px solid rgba(255,255,255,0.45)", backdropFilter: "blur(18px)", transform: `translateY(${(1 - chip) * -14}px)` }}>
          <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 34, color: "white", letterSpacing: 1 }}>{N(current.room)}</span>
        </div>
      </div>
    </div>
  );
};
