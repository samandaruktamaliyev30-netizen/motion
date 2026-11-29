import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { INTER, type Phrase } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

/**
 * Captions for "Sadoqat" (user asked for a new look, Apple-like): Apple Music live-lyrics style.
 * No box — bold white words; the phrase blurs in, words light up as they are spoken
 * (dim → full white with a soft glow), then the line blurs out. Fixed position, new alphabet.
 */
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

export const LyricCaptions: React.FC<{ phrases: Phrase[]; top: number; hide?: [number, number][] }> = ({ phrases, top, hide = [] }) => {
  const f = useCurrentFrame();
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const p = phrases.find((x) => f >= x.from && f < x.to);
  if (!p) return null;
  const t = f - p.from;
  const dur = p.to - p.from;
  const inn = interpolate(t, [0, 9], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [p.to - 5, p.to], [0, 1], clamp);
  const words = toNewAlphabet(p.text).split(" ");
  // word timing ∝ length, across the phrase
  const total = words.reduce((s, w) => s + w.length + 2, 0);
  const span = Math.max(1, dur - 6);
  let acc = 0;
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        opacity: inn * (1 - out),
        filter: `blur(${(1 - inn) * 10 + out * 8}px)`,
        transform: `translateY(${(1 - inn) * 22}px) scale(${0.96 + inn * 0.04})`,
      }}
    >
      <div style={{ maxWidth: 960, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 16px" }}>
        {words.map((w, i) => {
          const start = 2 + (acc / total) * span;
          acc += w.length + 2;
          const lit = interpolate(t, [start, start + 5], [0, 1], { ...clamp, easing: EASE });
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                fontFamily: INTER,
                fontWeight: 800,
                fontSize: 64,
                lineHeight: 1.18,
                letterSpacing: -1,
                color: `rgba(255,255,255,${0.55 + lit * 0.45})`,
                textShadow: `0 2px 4px rgba(0,0,0,0.55), 0 4px 18px rgba(0,0,0,0.55), 0 0 ${lit * 22}px rgba(255,255,255,${lit * 0.35})`,
                transform: `translateY(${(1 - lit) * 4}px) scale(${1 + lit * 0.02})`,
              }}
            >
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
