import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { Appear, glass, Ico, Low, T, useAppear } from "../v8/Motion";
import { LOW, SEAM, WHO } from "./timeline";

// Apple-style family (Sadoqat / Kim bilan biznes): clear glass, thin white frame, one blue accent.
const BLUE = "#0A84FF";
const RED = "#FF453A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/* ---------- title (new style for this video): dark glass card with a rotating gradient frame,
   spaced small caps on top, big gradient headline whose letters blur in one by one, 0–3 s ---------- */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const outAt = dur - 10;
  const card = spring({ frame: f, fps, config: { damping: 16, stiffness: 150 } });
  const o = interpolate(f, [outAt, outAt + 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const top = interpolate(f, [4, 16], [0, 1], { ...clamp, easing: EASE });
  const spin = f * 4; // degrees
  const head = "IKKI XIL ODAM".split("");
  return (
    <div style={{ position: "absolute", top: LOW + 20, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          padding: 3,
          borderRadius: 34,
          overflow: "hidden",
          opacity: Math.min(1, card * 1.4) * (1 - o),
          transform: `scale(${(0.85 + card * 0.15) * (1 - o * 0.12)})`,
          filter: `blur(${(1 - Math.min(1, card)) * 10 + o * 14}px)`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.5), 0 0 40px rgba(90,140,255,0.25)",
        }}
      >
        {/* rotating gradient frame */}
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 1400, height: 1400, marginLeft: -700, marginTop: -700, background: "conic-gradient(from 0deg, #5AC8FA, #0A84FF, #BF5AF2, #FF375F, #FFD60A, #5AC8FA)", transform: `rotate(${spin}deg)` }} />
        <div style={{ position: "relative", borderRadius: 31, background: "linear-gradient(160deg, rgba(14,18,30,0.92), rgba(10,12,22,0.86))", backdropFilter: "blur(20px)", padding: "22px 52px 28px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 40, letterSpacing: 14, marginRight: -14, color: "rgba(255,255,255,0.85)", opacity: top, transform: `translateY(${(1 - top) * 14}px)` }}>BIZNESDAGI</div>
          <div style={{ display: "flex", whiteSpace: "pre" }}>
            {head.map((ch, i) => {
              const k = interpolate(f, [8 + i * 1.3, 18 + i * 1.3], [0, 1], { ...clamp, easing: EASE });
              return (
                <span
                  key={i}
                  style={{
                    display: "inline-block",
                    fontFamily: INTER,
                    fontWeight: 900,
                    fontSize: 98,
                    lineHeight: 1.05,
                    letterSpacing: -2,
                    backgroundImage: "linear-gradient(180deg, #FFFFFF 30%, #9CC9FF 100%)",
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                    opacity: k,
                    filter: `blur(${(1 - k) * 10}px)`,
                    transform: `translateY(${(1 - k) * 24}px) scale(${0.9 + k * 0.1})`,
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>
        </div>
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

/* ---------- "Biznes egasi | Xodim"-style toggle on the seam: both labels, the active one lit ---------- */
export const Toggle: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const base = WHO[0].r.from;
  const cur = WHO.find((w) => f + base >= w.r.from && f + base < w.r.to) ?? WHO[WHO.length - 1];
  const inn = spring({ frame: f, fps, config: { damping: 18, stiffness: 160 } });
  const pill = (n: number) => {
    const on = cur.n === n;
    return (
      <div style={{ padding: "10px 26px", borderRadius: 12, background: on ? BLUE : "rgba(255,255,255,0.95)", boxShadow: on ? `0 6px 18px ${BLUE}66` : "0 4px 12px rgba(0,0,0,0.25)" }}>
        <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 34, color: on ? "white" : "#14161A" }}>{N(`${n}-tadbirkor`)}</span>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: SEAM - 32, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 14, opacity: Math.min(1, inn * 1.3), transform: `scale(${0.9 + inn * 0.1})` }}>
      {pill(1)}
      {pill(2)}
    </div>
  );
};
