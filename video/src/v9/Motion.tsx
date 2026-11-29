import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { Appear, CheckCircle, glass, Ico, Low, T, useAppear } from "../v8/Motion";
import { LOW } from "./timeline";

// Apple-style motion (same family as "Sadoqat"): clear glass, thin white frame, system tints, blur-in springs.
const BLUE = "#0A84FF";
const RED = "#FF453A";
const ORANGE = "#FF9F0A";
const GREEN = "#30D158";
const PURPLE = "#BF5AF2";
const YELLOW = "#FFD60A";
const INK = "#111317";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/* ---------- 1. title: stacked white + red blocks (new frame style), 0–3 s ---------- */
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
    <div style={{ position: "absolute", top: LOW - 60, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: "rotate(-2deg)" }}>
      <div style={{ ...block("#FFFFFF"), transform: `translateX(${(1 - a) * -700 - o1 * 900}px)`, filter: `blur(${o1 * 12}px)`, opacity: 1 - o1 * 0.8 }}>
        <div style={{ ...word, fontSize: 82, color: INK, transform: `translateY(${(1 - t1) * 110}%)` }}>KIM BILAN BIZNES</div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "18%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)", transform: "skewX(-20deg)", mixBlendMode: "overlay" }} />
      </div>
      <div style={{ ...block("linear-gradient(180deg, #F2423A, #D32F2F)"), border: "3px solid white", transform: `translateX(${(1 - b) * 700 + o2 * 900}px)`, filter: `blur(${o2 * 12}px)`, opacity: 1 - o2 * 0.8 }}>
        <div style={{ ...word, fontSize: 92, color: "white", textShadow: "0 3px 0 rgba(0,0,0,0.18)", transform: `translateY(${(1 - t2) * 110}%)` }}>{N("QURIB BO‘LMAYDI")}</div>
      </div>
    </div>
  );
};

/* ---------- factor card: numeral with a progress ring, label, 5-step dots ---------- */
const FactorIcon: React.FC<{ n: number }> = ({ n }) => {
  if (n === 1) // pointing at others
    return (
      <Ico size={56}>
        <path d="M4 12h9" />
        <path d="M10 8l4 4-4 4" />
        <circle cx="19" cy="12" r="2.4" />
      </Ico>
    );
  if (n === 2) // crown
    return (
      <Ico size={56}>
        <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 10H5z" />
      </Ico>
    );
  if (n === 3) // closed book
    return (
      <Ico size={56}>
        <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z" />
        <path d="M5 17a3 3 0 0 1 3-3h11" />
        <path d="M9 4v7l2-1.4L13 11V4" />
      </Ico>
    );
  if (n === 4) // speech bubble with a cross
    return (
      <Ico size={56}>
        <path d="M4 5h16v11H9l-5 4z" />
        <path d="M10 8.5l4 4M14 8.5l-4 4" />
      </Ico>
    );
  return ( // up / down
    <Ico size={56}>
      <path d="M7 19V6M3.5 9.5L7 6l3.5 3.5" />
      <path d="M17 5v13M13.5 14.5L17 18l3.5-3.5" />
    </Ico>
  );
};
const TINT = [RED, ORANGE, BLUE, PURPLE, GREEN];

export const Factor: React.FC<{ dur: number; n: number; label: string; top?: number; children?: React.ReactNode }> = ({ dur, n, label, top = LOW - 30, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tint = TINT[n - 1];
  const num = spring({ frame: f, fps, config: { damping: 11, stiffness: 160 } });
  const ring = interpolate(f, [2, 22], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const R = 74;
  const C = 2 * Math.PI * R;
  return (
    <Low dur={dur} top={top} gap={16}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        {/* numeral */}
        <div style={{ position: "relative", width: 180, height: 180, opacity: Math.min(1, num * 1.4), transform: `scale(${0.5 + num * 0.5})`, filter: `blur(${(1 - Math.min(1, num)) * 10}px)` }}>
          <div style={{ ...glass(999), position: "absolute", inset: 0 }} />
          <svg width={180} height={180} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
            <circle cx={90} cy={90} r={R} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={8} />
            <circle cx={90} cy={90} r={R} fill="none" stroke={tint} strokeWidth={8} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - ring)} style={{ filter: `drop-shadow(0 0 8px ${tint})` }} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 104, color: "white", letterSpacing: -3, textShadow: "0 4px 16px rgba(0,0,0,0.35)", marginTop: -6 }}>{n}</span>
          </div>
        </div>
        {/* label */}
        <Appear delay={6}>
          <div style={{ ...glass(30), padding: "18px 28px", display: "flex", alignItems: "center", gap: 16, maxWidth: 640 }}>
            <div style={{ width: 76, height: 76, borderRadius: 22, background: tint, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 8px 20px ${tint}66` }}>
              <FactorIcon n={n} />
            </div>
            <span style={{ ...T(44, 700), whiteSpace: "normal", lineHeight: 1.1 }}>{N(label)}</span>
          </div>
        </Appear>
      </div>
      {/* 5-step dots */}
      <Appear delay={10}>
        <div style={{ ...glass(999), display: "flex", gap: 12, padding: "12px 20px" }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ width: i === n ? 46 : 14, height: 14, borderRadius: 7, background: i === n ? tint : i < n ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.3)" }} />
          ))}
        </div>
      </Appear>
      {children}
    </Low>
  );
};

/* ---------- 5: success vs. trouble chips (inside factor 5) ---------- */
export const TwoFaces: React.FC<{ a: number; b: number }> = ({ a, b }) => (
  <div style={{ display: "flex", gap: 16 }}>
    <Appear delay={a}>
      <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 12, padding: "12px 26px 12px 14px" }}>
        <div style={{ width: 48, height: 48, borderRadius: 24, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Ico size={30} w={2.4}><path d="M4 16l5-5 4 4 7-7" /><path d="M15 8h5v5" /></Ico>
        </div>
        <span style={T(36, 700)}>{N("Muvaffaqiyatda")}</span>
      </div>
    </Appear>
    <Appear delay={b}>
      <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 12, padding: "12px 26px 12px 14px" }}>
        <div style={{ width: 48, height: 48, borderRadius: 24, background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Ico size={30} w={2.4}><path d="M4 8l5 5 4-4 7 7" /><path d="M15 16h5v-5" /></Ico>
        </div>
        <span style={T(36, 700)}>{N("Qiyinchilikda")}</span>
      </div>
    </Appear>
  </div>
);

/* ---------- "insonni emas — manfaatni hurmat qiladi" (over the money shot) ---------- */
export const Benefit: React.FC<{ dur: number; second: number }> = ({ dur, second }) => {
  const f = useCurrentFrame();
  const cross = interpolate(f, [14, 22], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur} top={LOW - 30} gap={16}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Appear delay={0}>
          <div style={{ ...glass(36), width: 300, padding: "24px 0 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, position: "relative" }}>
            <Ico size={96} w={1.5}>
              <circle cx="12" cy="8.5" r="4" />
              <path d="M4.8 20.5c0-3.8 3.2-6.2 7.2-6.2s7.2 2.4 7.2 6.2" />
            </Ico>
            <span style={T(40, 700)}>Insonni</span>
            <svg width={300} height={200} style={{ position: "absolute", inset: 0 }}>
              <line x1={40} y1={170} x2={40 + 220 * cross} y2={170 - 140 * cross} stroke={RED} strokeWidth={8} strokeLinecap="round" />
            </svg>
          </div>
        </Appear>
        <Appear delay={second}>
          <div style={{ ...glass(36), width: 300, padding: "24px 0 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, boxShadow: `0 0 0 2px ${YELLOW}55, 0 22px 50px rgba(0,0,0,0.28)` }}>
            <div style={{ width: 96, height: 96, borderRadius: 48, background: YELLOW, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 62, color: INK }}>$</span>
            </div>
            <span style={T(40, 700)}>Manfaatni</span>
          </div>
        </Appear>
      </div>
      <Appear delay={second + 6}>
        <span style={T(48, 800)}>{N("hurmat qiladi")}</span>
      </Appear>
    </Low>
  );
};

/* ---------- CTA: comment box ---------- */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const text = N("Mening fikrim...");
  const shown = Math.max(0, Math.min(text.length, Math.floor((f - 10) / 2)));
  const caret = Math.floor(f / 8) % 2 === 0;
  const send = useAppear(10 + text.length * 2 + 4);
  const k = interpolate(f, [16 + text.length * 2, 26 + text.length * 2], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur + 12} top={LOW - 20} gap={16}>
      <Appear delay={0}>
        <span style={T(46, 700)}>{N("Fikringizni izohlarda yozing")}</span>
      </Appear>
      <Appear delay={4}>
        <div style={{ ...glass(999), width: 760, display: "flex", alignItems: "center", gap: 16, padding: "14px 14px 14px 32px" }}>
          <div style={{ flex: 1, ...T(40, 600), display: "flex", alignItems: "center", height: 64 }}>
            {text.slice(0, shown)}
            <span style={{ width: 3, height: 42, marginLeft: 4, background: "white", opacity: caret ? 1 : 0 }} />
          </div>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${0.85 + send * 0.15})` }}>
            {k > 0 ? <CheckCircle size={56} k={k} /> : <Ico size={38} w={2.2}><path d="M5 12h13M13 6l6 6-6 6" /></Ico>}
          </div>
        </div>
      </Appear>
    </Low>
  );
};
