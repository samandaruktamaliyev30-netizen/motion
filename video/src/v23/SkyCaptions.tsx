import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { INTER, Phrase } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

// v23 colours: chemistry's own light blue is an ACCENT only (title words, card labels) — never in captions.
export const SKY = "#a6dcff";
export const SKY2 = "#62b8f0";
export const NAVY = "rgba(10, 24, 42, 0.58)";

const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// v23 caption style (user: no pill/frame, no progress line, no blue): clean white Inter 700 words with a
// soft dark shadow, each word rising out of a light blur one after another. Fixed position below the chin.
export const CleanCaptions: React.FC<{ phrases: Phrase[]; top: number; size?: number; hide?: [number, number][] }> = ({
  phrases,
  top,
  size = 46,
  hide = [],
}) => {
  const f = useCurrentFrame();
  if (hide.some(([a, b]) => f >= a && f < b)) return null;
  const p = phrases.find((x) => f >= x.from && f < x.to);
  if (!p) return null;
  const t = f - p.from;
  const out = interpolate(f, [p.to - 4, p.to], [1, 0], clamp);
  const words = toNewAlphabet(p.text).split(" ");
  return (
    <div style={{ position: "absolute", top, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 13px", opacity: out }}>
      {words.map((w, i) => {
        const k = interpolate(t, [i * 2, 8 + i * 2], [0, 1], { ...clamp, easing: EASE });
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontFamily: INTER,
              fontWeight: 700,
              fontSize: size,
              lineHeight: 1.25,
              letterSpacing: -0.4,
              color: "white",
              opacity: k,
              transform: `translateY(${(1 - k) * 22}px)`,
              filter: `blur(${(1 - k) * 6}px)`,
              textShadow: "0 2px 4px rgba(0,0,0,0.75), 0 0 22px rgba(0,0,0,0.55)",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};
