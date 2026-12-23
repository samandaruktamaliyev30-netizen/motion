import React from "react";
import { AbsoluteFill, Easing, interpolate, spring } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { LOW } from "./timeline";

/* Light "app UI" look (after the reference): white glass cards, violet accents, typing, counters, clicks. No red. */
export const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EO = Easing.bezier(0.2, 0.9, 0.2, 1);
export const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: EO });
export const sp = (f: number, d = 0, damping = 15, stiffness = 170) => spring({ frame: f - d, fps: 30, config: { damping, stiffness, mass: 0.7 } });

export const INK = "#17162B";
export const MUTED = "#6B6A85";
export const VIOLET = "#6C4DF6";
export const VIOLET2 = "#A78BFA";
export const AMBER = "#F59E0B";
export const GREEN = "#22C55E";
export const TG = "#2AABEE";

export const card: React.CSSProperties = {
  position: "relative",
  background: "rgba(255,255,255,0.95)",
  border: "1.5px solid rgba(255,255,255,0.9)",
  borderRadius: 32,
  boxShadow: "0 28px 70px rgba(38,28,92,0.28), 0 2px 0 rgba(255,255,255,0.6) inset",
  overflow: "hidden",
};
export const T: React.FC<{ s: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, w = 600, c = INK, children, style }) => (
  <span style={{ fontFamily: INTER, fontWeight: w, fontSize: s, color: c, letterSpacing: -s * 0.02, lineHeight: 1.15, ...style }}>{children}</span>
);
export const Icon: React.FC<{ size: number; c?: string; w?: number; children: React.ReactNode }> = ({ size, c = VIOLET, w = 2, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
export const Check: React.FC<{ p: number; size?: number; c?: string }> = ({ p, size = 44, c = GREEN }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: c, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: `0 6px 16px ${c}55` }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray={24} strokeDashoffset={24 * (1 - p)} />
    </svg>
  </div>
);
export const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 40, background: "rgba(255,255,255,0.9)", boxShadow: "0 8px 24px rgba(38,28,92,0.15)", ...style }}>{children}</div>
);
export const Cursor: React.FC<{ x: number; y: number; press?: boolean; o?: number }> = ({ x, y, press, o = 1 }) => (
  <svg width={64} height={64} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, opacity: o, transform: `scale(${press ? 0.85 : 1})`, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))" }}>
    <path d="M4 2l16 9.5-7 1.5 4 7.5-3 1.5-4-7.5-5 5z" fill={INK} stroke="white" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);
/** soft lilac/pink app background with drifting blobs */
export const LightBg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(170deg, #F6F3FF 0%, #EEE8FF 45%, #FCE9F4 100%)" }}>
    <div style={{ position: "absolute", width: 760, height: 760, borderRadius: 380, left: -200 + Math.sin(f / 40) * 40, top: 1150, background: "radial-gradient(circle, rgba(240,150,200,0.55), transparent 65%)", filter: "blur(20px)" }} />
    <div style={{ position: "absolute", width: 700, height: 700, borderRadius: 350, right: -220, top: 180 + Math.cos(f / 50) * 40, background: "radial-gradient(circle, rgba(167,139,250,0.5), transparent 65%)", filter: "blur(20px)" }} />
  </AbsoluteFill>
);
export const DeepBg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(170deg, #120E33 0%, #1F1757 55%, #2A1E73 100%)" }}>
    <div style={{ position: "absolute", width: 800, height: 800, borderRadius: 400, left: -250, top: 1100 + Math.sin(f / 30) * 30, background: "radial-gradient(circle, rgba(108,77,246,0.55), transparent 65%)", filter: "blur(30px)" }} />
    <div style={{ position: "absolute", width: 700, height: 700, borderRadius: 350, right: -250, top: 250, background: "radial-gradient(circle, rgba(236,120,190,0.35), transparent 65%)", filter: "blur(30px)" }} />
  </AbsoluteFill>
);
export const Low: React.FC<{ children: React.ReactNode; top?: number; style?: React.CSSProperties }> = ({ children, top = LOW, style }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);
/** row that grows open as it appears (so a card never shows empty space) */
export const Grow: React.FC<{ p: number; h: number; children: React.ReactNode }> = ({ p, h, children }) => (
  <div style={{ height: h * Math.min(1, Math.max(0, p)), overflow: "hidden" }}>{children}</div>
);
export const typed = (text: string, f: number, a: number, b: number) => {
  const n = Math.round(interpolate(f, [a, b], [0, text.length], cl));
  return text.slice(0, n);
};
export const Caret: React.FC<{ f: number; h?: number }> = ({ f, h = 52 }) => <span style={{ display: "inline-block", width: 3, height: h, marginLeft: 4, background: VIOLET, opacity: Math.floor(f / 8) % 2 ? 0 : 1, verticalAlign: "middle" }} />;

