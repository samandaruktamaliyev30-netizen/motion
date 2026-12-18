import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";

/* Reference style (female-expert reel): one persistent cream "board" in the lower third with a faint grid,
   a thin header rule with two small labels, heavy black words, one orange accent, a big step number
   and a grey bar chart whose current bar turns orange. Content changes in place with each sentence. */
const CREAM = "#EFEBE4";
const INK = "#121212";
const GREY = "#8E8A84";
const BAR = "#D6D1CA";
const ORANGE = "#FF6A13";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

export const BOARD = { x: 56, y: 1150, w: 968, h: 430 };

export type Line = { t: string; c?: "ink" | "orange" | "grey"; strike?: boolean; under?: boolean; side?: string };
export type Step = {
  from: number; // frame
  kicker?: string;
  right?: string; // header right label (or counter)
  big?: string; // big number "01"
  title?: boolean; // the 3-second hook: extra large lines
  lines?: Line[];
  bars?: number; // number of bars (0 = none)
  active?: number; // highlighted bar (1-based), 0 = none
  marks?: number[]; // extra beats (frames, relative to step) that reveal lines one by one
};

const col = (c?: Line["c"]) => (c === "orange" ? ORANGE : c === "grey" ? GREY : INK);

const StepBody: React.FC<{ s: Step; t: number }> = ({ s, t }) => {
  const fade = interpolate(t, [0, 6], [0, 1], { ...clamp, easing: EASE });
  const lines = s.lines ?? [];
  const reveal = (i: number) => {
    const d = s.marks?.[i] ?? i * 5;
    return interpolate(t, [d, d + 7], [0, 1], { ...clamp, easing: EASE });
  };
  const big = s.big ? interpolate(t, [0, 8], [0, 1], { ...clamp, easing: EASE }) : 0;
  const size = s.title ? 112 : s.big ? 46 : 62;
  return (
    <div style={{ position: "absolute", left: 36, right: 36, top: 76, bottom: 30, opacity: fade }}>
      {s.kicker && <div style={{ fontFamily: INTER, fontSize: 22, fontWeight: 700, color: GREY, letterSpacing: 1.5, marginBottom: s.title ? 6 : 14 }}>{N(s.kicker)}</div>}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 34, height: "100%" }}>
        {s.big && (
          <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 230, lineHeight: 0.78, color: INK, letterSpacing: -14, transform: `translateY(${(1 - big) * 40}px)`, opacity: big, marginBottom: 18 }}>{s.big}</div>
        )}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: s.big ? "flex-end" : "flex-start", gap: s.title ? 0 : 10, paddingBottom: s.big ? 26 : 0, alignSelf: "stretch" }}>
          {lines.map((l, i) => {
            const k = reveal(i);
            return (
              <div key={i} style={{ display: "flex", alignItems: "baseline", gap: 40, opacity: k, transform: `translateY(${(1 - k) * 18}px)` }}>
                <span style={{ position: "relative", fontFamily: INTER, fontWeight: 800, fontSize: s.title && i > 0 ? size : s.title ? 54 : size, lineHeight: s.title ? 1.0 : 1.08, color: col(l.c), letterSpacing: s.title ? -3 : -1.5, whiteSpace: "nowrap" }}>
                  {N(l.t)}
                  {l.under && <span style={{ position: "absolute", left: 0, bottom: -10, height: 9, width: `${interpolate(t, [(s.marks?.[i] ?? i * 5) + 6, (s.marks?.[i] ?? i * 5) + 16], [0, 100], clamp)}%`, background: ORANGE }} />}
                  {l.strike && (
                    <svg width="100%" height="40" viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: "absolute", left: -6, right: -6, top: "38%", width: "calc(100% + 12px)", overflow: "visible" }}>
                      <path d="M0 5 Q 5 1 10 5 T 20 5 T 30 5 T 40 5 T 50 5 T 60 5 T 70 5 T 80 5 T 90 5 T 100 5" fill="none" stroke={INK} strokeWidth={2.6} vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - interpolate(t, [(s.marks?.[i] ?? 0) + 8, (s.marks?.[i] ?? 0) + 18], [0, 1], clamp)} style={{ strokeWidth: 7 }} />
                    </svg>
                  )}
                </span>
                {l.side && <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 26, color: l.c === "orange" ? ORANGE : GREY }}>{N(l.side)}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const Bars: React.FC<{ n: number; active: number; t: number }> = ({ n, active, t }) => {
  const H = 240;
  return (
    <div style={{ position: "absolute", right: 40, bottom: 44, display: "flex", alignItems: "flex-end", gap: 14 }}>
      {Array.from({ length: n }).map((_, i) => {
        const g = interpolate(t, [i * 3, i * 3 + 12], [0, 1], { ...clamp, easing: EASE });
        const h = ((i + 1) / n) * H * g;
        return (
          <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ width: 54, height: Math.max(2, h), background: i + 1 === active ? ORANGE : BAR }} />
            <span style={{ fontFamily: INTER, fontSize: 14, color: GREY }}>{i + 1}</span>
          </div>
        );
      })}
    </div>
  );
};

export const Board: React.FC<{ steps: Step[]; leftLabel: string; rightLabel: string }> = ({ steps, leftLabel, rightLabel }) => {
  const f = useCurrentFrame();
  const inn = interpolate(f, [0, 10], [0, 1], { ...clamp, easing: EASE });
  let idx = 0;
  steps.forEach((s, i) => { if (f >= s.from) idx = i; });
  const s = steps[idx];
  const t = f - s.from;
  // bars persist between steps that share a chart, so they don't regrow every sentence
  let barFrom = s.from;
  for (let j = idx; j > 0 && steps[j - 1].bars === s.bars && s.bars; j--) barFrom = steps[j - 1].from;
  return (
    <div style={{ position: "absolute", left: BOARD.x, top: BOARD.y, width: BOARD.w, height: BOARD.h, background: CREAM, boxShadow: "0 18px 40px rgba(0,0,0,0.28)", overflow: "hidden", opacity: inn, transform: `translateY(${(1 - inn) * 40}px)` }}>
      {/* faint grid */}
      <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(0,0,0,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.035) 1px, transparent 1px)", backgroundSize: "48px 48px" }} />
      {/* header */}
      <div style={{ position: "absolute", left: 36, right: 36, top: 26, display: "flex", justifyContent: "space-between", fontFamily: INTER, fontSize: 19, fontWeight: 700, color: INK, letterSpacing: 0.5, paddingBottom: 10, borderBottom: `2px solid ${INK}` }}>
        <span>{N(leftLabel)}</span>
        <span>{N(s.right ?? rightLabel)}</span>
      </div>
      {s.bars ? <Bars n={s.bars} active={s.active ?? 0} t={f - barFrom} /> : null}
      <StepBody key={idx} s={s} t={t} />
    </div>
  );
};

/* Reference caption: white, bold, sentence case, left-aligned, words appear one by one, just above the board. */
export const LeftCaptions: React.FC<{ phrases: { from: number; to: number; text: string }[] }> = ({ phrases }) => {
  const f = useCurrentFrame();
  const p = phrases.find((x) => f >= x.from && f < x.to);
  if (!p) return null;
  const words = N(p.text).split(" ");
  const per = (p.to - p.from) / words.length;
  return (
    <div style={{ position: "absolute", left: BOARD.x + 8, right: BOARD.x + 8, bottom: 1920 - BOARD.y + 26, display: "flex", flexWrap: "wrap", gap: "0 14px", fontFamily: INTER, fontSize: 50, fontWeight: 700, color: "white", lineHeight: 1.18, letterSpacing: -0.5, textShadow: "0 2px 6px rgba(0,0,0,0.55), 0 0 22px rgba(0,0,0,0.35)" }}>
      {words.map((w, i) => {
        const k = interpolate(f - p.from - i * per, [0, 4], [0, 1], clamp);
        return <span key={i} style={{ opacity: k, transform: `translateY(${(1 - k) * 8}px)` }}>{w}</span>;
      })}
    </div>
  );
};
