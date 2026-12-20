import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { loadFont } from "@remotion/fonts";
import { INTER } from "./StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { Plane, Heart, Hand } from "../v40/Kanal40";

/**
 * "DOSKA" — reusable style for every whiteboard video.
 * Idea: the camera moves, so we never draw on the board itself. Instead each step the teacher
 * explains is re-written as a clean "notebook copy": a white graph-paper card with a navy tab,
 * blue marker ink in a handwriting face (Caveat), formulas with real sup/sub notation, and marker
 * circles / underlines that draw themselves. A small header at the top shows the topic and the
 * step dots (how far along the solution we are). Cards live below the speaker's chin.
 */
export const CAVEAT = "Caveat";
const LATIN =
  "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATIN_EXT =
  "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF";
loadFont({ family: CAVEAT, url: staticFile("fonts/caveat-latin.woff2"), weight: "400 700", unicodeRange: LATIN });
loadFont({ family: CAVEAT, url: staticFile("fonts/caveat-latin-ext.woff2"), weight: "400 700", unicodeRange: LATIN_EXT });

export const N = toNewAlphabet;
export const FPS = 30;
export const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);

// palette — navy / blue ink on white paper (no yellow)
export const D = {
  paper: "#fbfcff",
  grid: "rgba(63,91,216,0.10)",
  ink: "#1b2a6b",
  blue: "#3f5bd8",
  sky: "#6f8cff",
  pale: "#e6ebff",
  navy: "#0d1530",
  mute: "#7a84a8",
  ok: "#2f9e6a",
  no: "#d84a5a",
};

/** frame → seconds helper for edits without cuts */
export const sec = (t: number) => Math.round(t * FPS);

/** card life: 0→1 in, 1 while visible, →0 out. Returns null when hidden. */
export const useLife = (a: number, b: number, inF = 14, outF = 9) => {
  const f = useCurrentFrame();
  if (f < a || f > b) return null;
  const pin = spring({ frame: f - a, fps: FPS, config: { damping: 16, stiffness: 150 } });
  const pout = interpolate(f, [b - outF, b], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  return { f, t: f - a, pin: Math.min(pin, 1.2), pout, inF };
};

// ── paper card ────────────────────────────────────────────────────────────────
export const Paper: React.FC<{
  a: number;
  b: number;
  top: number;
  h: number;
  tab: string;
  children: (t: number, f: number) => React.ReactNode;
  w?: number;
}> = ({ a, b, top, h, tab, children, w = 940 }) => {
  const L = useLife(a, b);
  if (!L) return null;
  const { t, f, pin, pout } = L;
  const y = (1 - pin) * 70 + (1 - pout) * 50;
  const rot = (1 - pin) * -3 - 0.4;
  const tabW = interpolate(t, [4, 16], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", left: (1080 - w) / 2, top, width: w, height: h, transform: `translateY(${y}px) rotate(${rot}deg)`, opacity: Math.min(1, pin * 1.5) * pout, fontFamily: INTER }}>
      <svg width={w} height={h} style={{ position: "absolute", inset: 0, borderRadius: 26, boxShadow: "0 22px 50px rgba(8,14,40,0.38)", background: D.paper }}>
        <defs>
          <pattern id={`g${a}`} width="34" height="34" patternUnits="userSpaceOnUse">
            <path d="M34 0H0V34" fill="none" stroke={D.grid} strokeWidth="1.5" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={w} height={h} rx="26" fill={`url(#g${a})`} />
        <line x1="62" y1="0" x2="62" y2={h} stroke="rgba(63,91,216,0.28)" strokeWidth="2" />
      </svg>
      <div style={{ position: "absolute", left: 34, top: -26, height: 52, padding: "0 26px", borderRadius: 14, background: D.navy, color: "white", display: "flex", alignItems: "center", gap: 12, fontWeight: 800, fontSize: 26, letterSpacing: 1.5, textTransform: "uppercase", clipPath: `inset(0 ${(1 - tabW) * 100}% 0 0 round 14px)`, boxShadow: "0 8px 20px rgba(8,14,40,0.35)" }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: D.sky }} />
        {N(tab)}
      </div>
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", borderRadius: 26 }}>{children(t, f)}</div>
    </div>
  );
};

// ── handwriting ink: reveals left→right like a pen ─────────────────────────────
export const Ink: React.FC<{
  t: number;
  at: number; // frame (relative to card) when writing starts
  children: React.ReactNode;
  size?: number;
  color?: string;
  dur?: number;
  hand?: boolean;
  weight?: number;
  style?: React.CSSProperties;
}> = ({ t, at, children, size = 52, color = D.ink, dur = 18, hand = true, weight, style }) => {
  const p = interpolate(t, [at, at + dur], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  if (p <= 0) return null;
  return (
    <div style={{ fontFamily: hand ? CAVEAT : INTER, fontWeight: weight ?? (hand ? 700 : 800), fontSize: size, color, lineHeight: 1.05, whiteSpace: "nowrap", clipPath: p >= 1 ? "none" : `inset(-20% ${(1 - p) * 100}% -20% -2%)`, paddingRight: 6, ...style }}>
      {children}
    </div>
  );
};

/** nuclide notation: mass number top-left, optional charge bottom-left */
export const Nuc: React.FC<{ m: number | string; z?: number | string; s: string; size?: number; color?: string }> = ({ m, z, s, size = 56, color }) => (
  <span style={{ display: "inline-flex", alignItems: "stretch", color, fontFamily: CAVEAT, fontWeight: 700 }}>
    <span style={{ display: "inline-flex", flexDirection: "column", justifyContent: "space-between", fontSize: size * 0.46, lineHeight: 1, textAlign: "right", marginRight: 2, paddingTop: size * 0.02 }}>
      <span>{m}</span>
      <span>{z ?? ""}</span>
    </span>
    <span style={{ fontSize: size, lineHeight: 1.1 }}>{s}</span>
  </span>
);

/** marker underline that draws itself (slightly wavy) */
export const Underline: React.FC<{ t: number; at: number; w: number; color?: string; dur?: number; stroke?: number }> = ({ t, at, w, color = D.sky, dur = 10, stroke = 7 }) => {
  const p = interpolate(t, [at, at + dur], [0, 1], { ...clamp, easing: EASE });
  const d = `M4 10 C ${w * 0.3} 3, ${w * 0.6} 15, ${w - 4} 6`;
  return (
    <svg width={w} height={20} style={{ display: "block", overflow: "visible" }}>
      <path d={d} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={p > 0 ? 0.85 : 0} />
    </svg>
  );
};

/** marker circle around something (absolute, centred on cx,cy) */
export const Circle: React.FC<{ t: number; at: number; cx: number; cy: number; rx: number; ry: number; color?: string; dur?: number }> = ({ t, at, cx, cy, rx, ry, color = D.sky, dur = 14 }) => {
  const p = interpolate(t, [at, at + dur], [0, 1], { ...clamp, easing: EASE });
  if (p <= 0) return null;
  const pts: string[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = -2.2 + (i / 64) * Math.PI * 2.15;
    const k = 1 + 0.04 * Math.sin(i * 0.7);
    pts.push(`${cx + Math.cos(a) * rx * k},${cy + Math.sin(a) * ry * k}`);
  }
  return (
    <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }} width={1} height={1}>
      <polyline points={pts.join(" ")} fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} opacity={0.85} />
    </svg>
  );
};

/** ✓ / ✕ marks that draw themselves */
export const Mark: React.FC<{ t: number; at: number; ok: boolean; s?: number }> = ({ t, at, ok, s = 56 }) => {
  const p = interpolate(t, [at, at + 9], [0, 1], { ...clamp, easing: EASE });
  const sc = spring({ frame: t - at, fps: FPS, config: { damping: 9, stiffness: 220 } });
  if (t < at) return <div style={{ width: s, height: s }} />;
  const c = ok ? D.ok : D.no;
  return (
    <svg width={s} height={s} viewBox="0 0 56 56" style={{ transform: `scale(${0.6 + 0.4 * sc})` }}>
      <circle cx="28" cy="28" r="25" fill={ok ? "rgba(47,158,106,0.12)" : "rgba(216,74,90,0.12)"} stroke={c} strokeWidth="3" />
      {ok ? (
        <path d="M16 29 L25 38 L41 19" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      ) : (
        <path d="M18 18 L38 38 M38 18 L18 38" fill="none" stroke={c} strokeWidth="6" strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
      )}
    </svg>
  );
};

/** pop-in helper for small elements */
export const pop = (t: number, at: number) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: 12, stiffness: 190 } }));

/** count-up number formatted with spaces */
export const count = (t: number, a: number, b: number, to: number) => {
  const v = Math.round(interpolate(t, [a, b], [0, to], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
};

// ── header: series badge + topic + step dots ───────────────────────────────────
export const DoskaHeader: React.FC<{ topic: string; steps: number[]; end: number; top?: number; label?: string }> = ({ topic, steps, end, top = 70, label = "Mavzu" }) => {
  const f = useCurrentFrame();
  const inP = spring({ frame: f - 4, fps: FPS, config: { damping: 15, stiffness: 140 } });
  const out = interpolate(f, [end - 10, end], [1, 0], clamp);
  let cur = -1;
  steps.forEach((s, i) => {
    if (f >= s) cur = i;
  });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: inP * out, transform: `translateY(${(1 - inP) * -40}px)`, fontFamily: INTER }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, background: "rgba(13,21,48,0.88)", borderRadius: 40, padding: "10px 24px 10px 10px", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
        <div style={{ background: D.paper, color: D.navy, borderRadius: 30, padding: "6px 16px", fontWeight: 900, fontSize: 22, letterSpacing: 2, textTransform: "uppercase" }}>{N(label)}</div>
        <div style={{ color: "white", fontWeight: 700, fontSize: 26 }}>{N(topic)}</div>
        <div style={{ display: "flex", gap: 7, marginLeft: 6 }}>
          {steps.map((s, i) => {
            const on = i <= cur;
            const k = on ? spring({ frame: f - s, fps: FPS, config: { damping: 10, stiffness: 200 } }) : 0;
            return <div key={i} style={{ width: i === cur ? 26 : 11, height: 11, borderRadius: 6, background: on ? D.sky : "rgba(255,255,255,0.25)", transform: `scale(${on ? 0.7 + 0.3 * Math.min(k, 1.1) : 1})` }} />;
          })}
        </div>
      </div>
    </div>
  );
};

// ── waving flag (image sliced into strips, pole on the left) ───────────────────
export const WaveFlag: React.FC<{ src: string; w: number; h: number; t: number; at: number; strips?: number; amp?: number }> = ({ src, w, h, t, at, strips = 28, amp = 9 }) => {
  const un = interpolate(t, [at, at + 22], [0, 1], { ...clamp, easing: EASE });
  const sw = w / strips;
  return (
    <div style={{ position: "relative", width: w, height: h }}>
      <div style={{ position: "absolute", left: -10, top: -14, width: 10, height: h + 40, borderRadius: 5, background: "linear-gradient(90deg,#c9cfe0,#ffffff,#9aa3bd)" }} />
      <div style={{ position: "absolute", left: -15, top: -22, width: 20, height: 20, borderRadius: 10, background: "#dfe4f2" }} />
      <div style={{ position: "absolute", inset: 0, clipPath: `inset(-30px ${(1 - un) * 100}% -30px 0)` }}>
        {Array.from({ length: strips }, (_, i) => {
          const k = i / strips;
          const ph = t * 0.16 - i * 0.42;
          const dy = Math.sin(ph) * amp * k * (0.4 + 0.6 * un);
          const sh = Math.cos(ph) * k;
          return (
            <div key={i} style={{ position: "absolute", left: i * sw - 0.5, top: dy, width: sw + 1, height: h, overflow: "hidden" }}>
              <Img src={src} style={{ position: "absolute", left: -i * sw, top: 0, width: w, height: h, objectFit: "cover" }} />
              <div style={{ position: "absolute", inset: 0, background: sh > 0 ? `rgba(255,255,255,${sh * 0.12})` : `rgba(0,0,20,${-sh * 0.2})` }} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── fraction in handwriting: numerator / bar / denominator, each written in turn ──
export const Frac: React.FC<{
  t: number;
  num: React.ReactNode;
  den: React.ReactNode;
  atNum: number;
  atDen: number;
  size?: number;
  color?: string;
  w?: number;
}> = ({ t, num, den, atNum, atDen, size = 64, color = D.ink, w = 200 }) => {
  const bar = interpolate(t, [Math.min(atNum, atDen) - 6, Math.min(atNum, atDen) + 4], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", minWidth: w }}>
      <div style={{ minHeight: size * 1.08 }}><Ink t={t} at={atNum} size={size} color={color} dur={12}>{num}</Ink></div>
      <div style={{ width: w * bar, height: 5, borderRadius: 3, background: color, margin: "6px 0" }} />
      <div style={{ minHeight: size * 1.08 }}><Ink t={t} at={atDen} size={size} color={color} dur={12}>{den}</Ink></div>
    </div>
  );
};

/** symbol with subscript, e.g. C_M */
export const Sym: React.FC<{ s: string; sub?: string; size?: number; color?: string }> = ({ s, sub, size = 64, color }) => (
  <span style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: size, color, lineHeight: 1 }}>
    {s}
    {sub && <sub style={{ fontSize: size * 0.5 }}>{sub}</sub>}
  </span>
);

// ── HOOK (first ~3 s of every board video): big title sticker below the chin ──
export const DoskaHook: React.FC<{ kicker: string; title: string; sub?: string; end: number; top?: number }> = ({ kicker, title, sub, end, top = 1080 }) => {
  const f = useCurrentFrame();
  if (f > end) return null;
  const inP = spring({ frame: f - 2, fps: FPS, config: { damping: 13, stiffness: 150 } });
  const out = interpolate(f, [end - 8, end], [1, 0], clamp);
  const words = N(title).split(" ");
  const hl = interpolate(f, [16, 30], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top, opacity: out, transform: `translateY(${(1 - Math.min(inP, 1)) * 80}px) rotate(${(1 - Math.min(inP, 1)) * -4 - 1}deg)`, fontFamily: INTER }}>
      <div style={{ position: "relative", background: D.paper, borderRadius: 30, padding: "34px 40px 38px", boxShadow: "0 26px 60px rgba(8,14,40,0.45)" }}>
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, borderRadius: 30 }}>
          <defs>
            <pattern id="hookgrid" width="34" height="34" patternUnits="userSpaceOnUse">
              <path d="M34 0H0V34" fill="none" stroke={D.grid} strokeWidth="1.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" rx="30" fill="url(#hookgrid)" />
        </svg>
        <div style={{ position: "absolute", left: 34, top: -26, height: 52, padding: "0 24px", borderRadius: 14, background: D.navy, color: "white", display: "flex", alignItems: "center", gap: 12, fontWeight: 800, fontSize: 24, letterSpacing: 2, textTransform: "uppercase" }}>
          <span style={{ width: 12, height: 12, borderRadius: 6, background: D.sky }} />
          {N(kicker)}
        </div>
        <div style={{ position: "relative", display: "flex", flexWrap: "wrap", gap: "0 18px", fontWeight: 900, fontSize: 74, lineHeight: 1.06, color: D.ink, letterSpacing: -1 }}>
          {words.map((w, i) => {
            const p = interpolate(f, [4 + i * 4, 14 + i * 4], [0, 1], { ...clamp, easing: EASE });
            return <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)`, display: "inline-block", color: i === words.length - 1 ? D.blue : D.ink }}>{w}</span>;
          })}
        </div>
        <div style={{ position: "relative", width: `${hl * 62}%`, height: 10, borderRadius: 5, background: D.sky, opacity: 0.8, marginTop: 6 }} />
        {sub && (
          <div style={{ position: "relative", fontFamily: CAVEAT, fontWeight: 700, fontSize: 50, color: D.blue, marginTop: 10, opacity: interpolate(f, [24, 34], [0, 1], clamp) }}>{N(sub)}</div>
        )}
      </div>
    </div>
  );
};

// ── small shared bits (from v55) ─────────────────────────────────────────────
export const Chip: React.FC<{ t: number; at: number; children: React.ReactNode; dark?: boolean; size?: number }> = ({ t, at, children, dark, size = 30 }) => {
  const p = pop(t, at);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 14, background: dark ? D.navy : D.pale, color: dark ? "white" : D.ink, border: `2px solid ${dark ? D.navy : "rgba(63,91,216,0.35)"}`, fontFamily: INTER, fontWeight: 800, fontSize: size, transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      {children}
    </div>
  );
};
export const Note: React.FC<{ t: number; at: number; children: React.ReactNode; size?: number; color?: string }> = ({ t, at, children, size = 34, color = D.ink }) => {
  const p = interpolate(t, [at, at + 10], [0, 1], { ...clamp, easing: EASE });
  return <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: size, color, opacity: p, transform: `translateX(${(1 - p) * 20}px)`, lineHeight: 1.25 }}>{children}</div>;
};

export const DoskaSub: React.FC<{ dur: number; top?: number }> = ({ dur, top = 1380 }) => {
  const f = useCurrentFrame();
  const A = dur - 5 * FPS + 6;
  if (f < A) return null;
  const t = f - A;
  const inP = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const PX = [-110, 0, 140], TAP = [14, 24, 36];
  const cx = interpolate(t, [1, TAP[0], TAP[0] + 2, TAP[1], TAP[1] + 2, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [1, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 6 ? 1 - Math.sin((d / 6) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), fontFamily: INTER }}>
      <div style={{ position: "relative", background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={52} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={56} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 30, color: "white", padding: "13px 24px", borderRadius: 14, minWidth: 240, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 3, TAP[2] + 6, TAP[2] + 10], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

