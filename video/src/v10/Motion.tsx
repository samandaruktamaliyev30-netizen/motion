import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { Appear, glass, Ico, Low, T, useAppear } from "../v8/Motion";
import { LOW, SEAM } from "./timeline";

// Apple-style family (Sadoqat / Kim bilan biznes): clear glass, thin white frame, one blue accent.
const BLUE = "#0A84FF";
const RED = "#FF453A";
const INK = "#111317";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/* ---------- title: stacked white + red blocks, 0–3 s ---------- */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const outAt = dur - 10;
  const a = spring({ frame: f, fps, config: { damping: 16, stiffness: 170 } });
  const b = spring({ frame: f - 5, fps, config: { damping: 16, stiffness: 170 } });
  const o1 = interpolate(f, [outAt, outAt + 9], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const o2 = interpolate(f, [outAt + 2, outAt + 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const shine = interpolate(f, [16, 40], [-40, 140], clamp);
  const t1 = interpolate(f, [5, 15], [0, 1], { ...clamp, easing: EASE });
  const t2 = interpolate(f, [10, 20], [0, 1], { ...clamp, easing: EASE });
  const word: React.CSSProperties = { fontFamily: INTER, fontWeight: 900, letterSpacing: -1.5, lineHeight: 1, whiteSpace: "nowrap" };
  const block = (bg: string): React.CSSProperties => ({ position: "relative", overflow: "hidden", background: bg, borderRadius: 14, padding: "14px 30px 18px", boxShadow: "0 16px 36px rgba(0,0,0,0.45)" });
  return (
    <div style={{ position: "absolute", top: LOW + 40, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: "rotate(-2deg)" }}>
      <div style={{ ...block("#FFFFFF"), transform: `translateX(${(1 - a) * -700 - o1 * 900}px)`, filter: `blur(${o1 * 12}px)`, opacity: 1 - o1 * 0.8 }}>
        <div style={{ ...word, fontSize: 84, color: INK, transform: `translateY(${(1 - t1) * 110}%)` }}>BIZNESDAGI</div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "18%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)", transform: "skewX(-20deg)", mixBlendMode: "overlay" }} />
      </div>
      <div style={{ ...block("linear-gradient(180deg, #F2423A, #D32F2F)"), border: "3px solid white", transform: `translateX(${(1 - b) * 700 + o2 * 900}px)`, filter: `blur(${o2 * 12}px)`, opacity: 1 - o2 * 0.8 }}>
        <div style={{ ...word, fontSize: 92, color: "white", textShadow: "0 3px 0 rgba(0,0,0,0.18)", transform: `translateY(${(1 - t2) * 110}%)` }}>IKKI XIL ODAM</div>
      </div>
    </div>
  );
};

/* ---------- person tile ---------- */
const Person: React.FC<{ n: number; delay: number }> = ({ n, delay }) => (
  <Appear delay={delay}>
    <div style={{ ...glass(36), width: 260, padding: "22px 0 18px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, position: "relative" }}>
      <Ico size={96} w={1.5}>
        <circle cx="12" cy="8.5" r="4" />
        <path d="M4.8 20.5c0-3.8 3.2-6.2 7.2-6.2s7.2 2.4 7.2 6.2" />
      </Ico>
      <span style={T(38, 700)}>{N(`${n}-tadbirkor`)}</span>
      <div style={{ position: "absolute", top: -18, right: -14, width: 56, height: 56, borderRadius: 28, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 6px 16px ${BLUE}77` }}>
        <span style={{ ...T(32, 800), textShadow: "none" }}>{n}</span>
      </div>
    </div>
  </Appear>
);

/* ---------- "Ikki tadbirkorni tasavvur qiling" (in the bottom half of the split) ---------- */
export const Two: React.FC<{ dur: number }> = ({ dur }) => (
  <Low dur={dur} top={SEAM + 110} gap={18}>
    <Appear delay={0}>
      <div style={{ ...glass(999), padding: "10px 30px" }}><span style={T(38, 700)}>{N("Ikki tadbirkorni tasavvur qiling")}</span></div>
    </Appear>
    <div style={{ display: "flex", gap: 30 }}>
      <Person n={1} delay={6} />
      <Person n={2} delay={11} />
    </div>
  </Low>
);

/* ---------- seam label: which entrepreneur ---------- */
export const Who: React.FC<{ n: number; dur: number }> = ({ n, dur }) => {
  const f = useCurrentFrame();
  const s = useAppear(0);
  const out = interpolate(f, [dur - 6, dur], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: SEAM - 34, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.3) * (1 - out), transform: `scale(${0.85 + s * 0.15})`, filter: `blur(${(1 - Math.min(1, s)) * 8 + out * 8}px)` }}>
      <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 12, padding: "8px 26px 8px 8px", background: "linear-gradient(135deg, rgba(20,24,34,0.55), rgba(20,24,34,0.35))" }}>
        <div style={{ width: 52, height: 52, borderRadius: 26, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ ...T(30, 800), textShadow: "none" }}>{n}</span>
        </div>
        <span style={T(34, 700)}>{N(`${n}-tadbirkor`)}</span>
      </div>
    </div>
  );
};

/* ---------- "uy: kuch oladigan maskan yoki energiyani yo'qotadigan joy" ---------- */
const Battery: React.FC<{ level: number; color: string; charging?: boolean }> = ({ level, color, charging }) => {
  const f = useCurrentFrame();
  const pulse = charging ? 0.6 + Math.sin(f * 0.25) * 0.4 : 1;
  return (
    <svg width={96} height={56} viewBox="0 0 48 28">
      <rect x="1.5" y="3" width="40" height="22" rx="6" fill="none" stroke="white" strokeWidth="2" />
      <rect x="43.5" y="10" width="3" height="8" rx="1.5" fill="white" />
      <rect x="5" y="6.5" width={33 * level} height="15" rx="3.5" fill={color} opacity={pulse} />
      {charging ? <path d="M22 7l-5 8h5l-2 6 7-9h-5l2-5z" fill="white" /> : null}
    </svg>
  );
};
export const Home: React.FC<{ dur: number; a: number; b: number }> = ({ dur, a, b }) => {
  const f = useCurrentFrame();
  const lvA = interpolate(f, [a + 4, a + 30], [0.3, 1], { ...clamp, easing: EASE });
  const lvB = interpolate(f, [b + 4, b + 30], [0.9, 0.12], { ...clamp, easing: EASE });
  return (
    <Low dur={dur} top={LOW - 40} gap={16}>
      <Appear delay={0}>
        <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 14, padding: "10px 30px 10px 12px" }}>
          <div style={{ width: 58, height: 58, borderRadius: 29, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico size={34} w={2.2}><path d="M3 11l9-7 9 7" /><path d="M5.5 9.5V20h13V9.5" /><path d="M10 20v-5h4v5" /></Ico>
          </div>
          <span style={T(40, 700)}>{N("Tadbirkor uchun uy —")}</span>
        </div>
      </Appear>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "stretch" }}>
        <Appear delay={a}>
          <div style={{ ...glass(30), display: "flex", alignItems: "center", gap: 20, padding: "16px 30px" }}>
            <Battery level={lvA} color={BLUE} charging />
            <span style={T(40, 700)}>{N("kuch oladigan maskan")}</span>
          </div>
        </Appear>
        <Appear delay={b}>
          <div style={{ ...glass(30), display: "flex", alignItems: "center", gap: 20, padding: "16px 30px" }}>
            <Battery level={lvB} color={lvB < 0.3 ? RED : "white"} />
            <span style={T(40, 700)}>{N("yoki energiyani yo‘qotadigan joy")}</span>
          </div>
        </Appear>
      </div>
    </Low>
  );
};

/* ---------- CTA: send to your loved ones ---------- */
export const Share: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const tap = 34;
  const press = interpolate(f, [tap - 3, tap, tap + 6], [1, 0.9, 1], clamp);
  const ripple = interpolate(f, [tap, tap + 16], [0, 1], clamp);
  const sent = f >= tap;
  return (
    <Low dur={dur + 12} top={LOW - 10} gap={18}>
      <Appear delay={0}>
        <span style={T(44, 700)}>{N("Video foydali bo‘lsa —")}</span>
      </Appear>
      <Appear delay={6}>
        <div style={{ position: "relative" }}>
          <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 16, padding: "16px 36px 16px 16px", transform: `scale(${press})`, background: sent ? `linear-gradient(135deg, ${BLUE}cc, ${BLUE}99)` : undefined }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: sent ? "white" : BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Ico size={36} w={2.2} color={sent ? BLUE : "white"}><path d="M21 3L10 14" /><path d="M21 3l-7 18-4-7-7-4z" /></Ico>
            </div>
            <span style={T(44, 800)}>{N("Yaqinlaringizga yuboring")}</span>
          </div>
          {sent ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 140, height: 140, marginLeft: -70, marginTop: -70, borderRadius: 70, border: "3px solid white", opacity: 1 - ripple, transform: `scale(${0.5 + ripple * 2.4})` }} /> : null}
        </div>
      </Appear>
    </Low>
  );
};
