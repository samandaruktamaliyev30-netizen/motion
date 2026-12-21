import React from "react";
import { useCurrentFrame } from "remotion";
import { INTER } from "./StyleCaptions";

/**
 * Channel watermark: "abilkasimov.akmal" in small lowercase letters, slowly travelling around
 * the edges of the frame (one lap ≈ `lap` seconds). Low opacity so it never disturbs the content.
 */
const W = 1080, H = 1920;
export const Watermark: React.FC<{ text?: string; lap?: number; opacity?: number; inset?: number }> = ({
  text = "abilkasimov.akmal",
  lap = 48,
  opacity = 0.42,
  inset = 70,
}) => {
  const f = useCurrentFrame();
  // perimeter path (clockwise) of an inset rectangle; the label rides along it
  const x0 = inset + 120, x1 = W - inset - 120, y0 = inset + 40, y1 = H - inset - 40;
  const segs: [number, number, number, number][] = [
    [x0, y0, x1, y0],
    [x1, y0, x1, y1],
    [x1, y1, x0, y1],
    [x0, y1, x0, y0],
  ];
  const lens = segs.map(([a, b, c, d]) => Math.hypot(c - a, d - b));
  const total = lens.reduce((p, q) => p + q, 0);
  let d = ((f / 30 / lap) % 1) * total;
  let x = x0, y = y0;
  for (let i = 0; i < 4; i++) {
    if (d <= lens[i]) {
      const [a, b, c, e] = segs[i];
      const k = d / lens[i];
      x = a + (c - a) * k;
      y = b + (e - b) * k;
      break;
    }
    d -= lens[i];
  }
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translate(-50%,-50%)",
        fontFamily: INTER,
        fontWeight: 600,
        fontSize: 24,
        letterSpacing: 1.5,
        color: `rgba(255,255,255,${opacity})`,
        textShadow: `0 1px 4px rgba(0,0,0,${opacity * 0.9})`,
        whiteSpace: "nowrap",
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
};
