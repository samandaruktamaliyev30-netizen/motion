import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";

// v14 look: exam/certificate — white type on frosted glass, gold accent; green = more, red = less.
// Selfie framing: chin ≈ 950 px (max 1037), so every card starts at ≥ 1150.
export const GOLD = "#FFD166";
const GREEN = "#3EE6A8";
const RED = "#FF5A6A";
export const LOW = 1160;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SHADOW = "0 3px 8px rgba(0,0,0,0.5), 0 10px 30px rgba(0,0,0,0.45)";
const glass: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(12,16,26,0.72), rgba(12,16,26,0.5))",
  backdropFilter: "blur(18px) saturate(1.3)",
  border: "1.5px solid rgba(255,255,255,0.18)",
  boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
};

const useIO = (dur: number, inF = 8, outF = 6) => {
  const f = useCurrentFrame();
  return Math.min(
    interpolate(f, [0, inF], [0, 1], { ...clamp, easing: EASE }),
    interpolate(f, [dur - outF, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) }),
  );
};
const Low: React.FC<{ dur: number; top?: number; children: React.ReactNode }> = ({ dur, top = LOW, children }) => {
  const p = useIO(dur);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      {children}
    </div>
  );
};

/* certificate sheet icon */
const Cert: React.FC<{ size?: number }> = ({ size = 130 }) => (
  <svg width={size} height={size * 1.15} viewBox="0 0 100 115">
    <rect x={6} y={4} width={88} height={100} rx={8} fill="#FBF7EE" />
    <rect x={6} y={4} width={88} height={18} rx={8} fill={GOLD} />
    <rect x={18} y={34} width={64} height={6} rx={3} fill="#C9C2B2" />
    <rect x={18} y={48} width={52} height={6} rx={3} fill="#C9C2B2" />
    <rect x={18} y={62} width={58} height={6} rx={3} fill="#C9C2B2" />
    <circle cx={72} cy={88} r={14} fill={GOLD} stroke="#B98A1E" strokeWidth={3} />
    <path d="M64 100 l-4 14 l8 -4 l4 6 l2 -12 M80 100 l4 14 l-8 -4 l-4 6 l-2 -12" fill="#B98A1E" />
  </svg>
);

/* ---------- HOOK: "Sertifikat formati o‘zgaradimi?" ---------- */
export const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = useIO(dur, 6, 6);
  const c = spring({ frame: f, fps, config: { damping: 11 } });
  const t1 = spring({ frame: f - 6, fps, config: { damping: 13, stiffness: 200 } });
  const t2 = spring({ frame: f - 14, fps, config: { damping: 13 } });
  const q = spring({ frame: f - 24, fps, config: { damping: 7 } });
  const swap = Math.floor(f / 10) % 2; // old/new format numbers flicker on the sheet
  return (
    <div style={{ position: "absolute", top: LOW - 20, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ ...glass, borderRadius: 34, padding: "26px 36px", display: "flex", alignItems: "center", gap: 30, transform: `scale(${0.85 + c * 0.15})` }}>
        <div style={{ position: "relative", transform: `rotate(${(1 - c) * -20 - 4}deg)` }}>
          <Cert size={130} />
          <div style={{ position: "absolute", right: -20, top: -20, width: 66, height: 66, borderRadius: 33, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 56, color: "#1A1408", transform: `scale(${q})`, boxShadow: "0 8px 20px rgba(0,0,0,0.4)" }}>?</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, letterSpacing: 5, color: GOLD, opacity: t1 }}>{N("MILLIY SERTIFIKAT")}</div>
          <div style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: 0.95, color: "white", transform: `translateX(${(1 - t1) * -40}px)`, opacity: t1 }}>{N("FORMATI")}</div>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14, opacity: t2, transform: `translateY(${(1 - t2) * 20}px)` }}>
            <span style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: 0.95, color: GOLD }}>{N("O‘ZGARADIMI?")}</span>
          </div>
          <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.7)", marginTop: 4, opacity: t2 }}>
            {swap ? "35 · 5 · 3" : "35 · 10 · 2"}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------- stamp: TASDIQLANMAGAN ---------- */
export const Stamp: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = useIO(dur, 2, 6);
  const s = interpolate(f, [0, 6, 9], [2.2, 0.94, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shake = f >= 6 && f < 14 ? Math.sin(f * 3) * (14 - f) : 0;
  return (
    <Low dur={dur}>
      <div style={{ transform: `rotate(-6deg) scale(${s}) translate(${shake}px, ${shake * 0.5}px)`, opacity: p, border: `8px solid ${RED}`, borderRadius: 20, padding: "10px 34px", background: "rgba(40,6,10,0.45)", backdropFilter: "blur(8px)", boxShadow: `0 0 30px rgba(255,90,106,0.45)` }}>
        <div style={{ fontFamily: BEBAS, fontSize: 120, lineHeight: 1, color: RED, letterSpacing: 6 }}>{N("TASDIQLANMAGAN")}</div>
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.85)", textAlign: "center", letterSpacing: 2 }}>{N("hozircha faqat gap-so‘z")}</div>
      </div>
    </Low>
  );
};

/* number tile */
const Tile: React.FC<{ n: string; label: string; show: number; active: boolean; color?: string; delta?: React.ReactNode; strike?: string }> = ({ n, label, show, active, color = "white", delta, strike }) => (
  <div style={{ ...glass, width: 280, borderRadius: 28, padding: "18px 10px 20px", display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(1, show * 1.3), transform: `translateY(${(1 - show) * 60}px) scale(${active ? 1.06 : 1})`, borderColor: active ? GOLD : "rgba(255,255,255,0.18)", position: "relative" }}>
    {strike ? <div style={{ position: "absolute", top: 10, left: 18, fontFamily: BEBAS, fontSize: 48, color: "rgba(255,255,255,0.45)", textDecoration: "line-through" }}>{strike}</div> : null}
    {delta ? <div style={{ position: "absolute", top: 10, right: 16 }}>{delta}</div> : null}
    <div style={{ fontFamily: BEBAS, fontSize: 150, lineHeight: 1, color }}>{n}</div>
    <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.88)", textAlign: "center", lineHeight: 1.15 }}>{N(label)}</div>
  </div>
);

const Head: React.FC<{ text: string; tag: string; tagColor: string }> = ({ text, tag, tagColor }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
    <span style={{ fontFamily: BEBAS, fontSize: 70, color: "white", letterSpacing: 2, textShadow: SHADOW }}>{N(text)}</span>
    <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, color: "#111", background: tagColor, borderRadius: 999, padding: "6px 16px" }}>{N(tag)}</span>
  </div>
);

/* ---------- old format: 35 · 5 · 3 ---------- */
export const OldFormat: React.FC<{ dur: number; at: number[] }> = ({ dur, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (d: number) => spring({ frame: f - d, fps, config: { damping: 13 } });
  const active = at.filter((x) => f >= x).length - 1; // 0 = intro, 1..3 = explained tile
  return (
    <Low dur={dur} top={LOW - 30}>
      <Head text="Avvalgi format" tag="HOZIRGI" tagColor="rgba(255,255,255,0.85)" />
      <div style={{ display: "flex", gap: 20 }}>
        <Tile n="35" label="variantli savol" show={sp(2)} active={active === 1} />
        <Tile n="5" label="variantsiz savol" show={sp(9)} active={active === 2} />
        <Tile n="3" label="yozma ish" show={sp(16)} active={active === 3} />
      </div>
    </Low>
  );
};

/* ---------- new format: 35 · 10 · 2 ---------- */
const Arrow: React.FC<{ up: boolean; s: number }> = ({ up, s }) => (
  <div style={{ width: 54, height: 54, borderRadius: 27, background: up ? GREEN : RED, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})` }}>
    <svg width={32} height={32} viewBox="0 0 24 24" style={{ transform: up ? "none" : "rotate(180deg)" }}>
      <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="#0B1410" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);
export const NewFormat: React.FC<{ dur: number; at: number[] }> = ({ dur, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = (d: number) => spring({ frame: f - d, fps, config: { damping: 13 } });
  const active = at.filter((x) => f >= x).length - 1;
  const count = (d: number, from: number, to: number) => Math.round(interpolate(f, [d + 4, d + 18], [from, to], clamp));
  return (
    <Low dur={dur} top={LOW - 30}>
      <Head text="Yangi format" tag="KUTILMOQDA" tagColor={GOLD} />
      <div style={{ display: "flex", gap: 20 }}>
        <Tile n="35" label="variantli savol" show={sp(at[0] + 2)} active={active === 0} delta={<div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, color: "rgba(255,255,255,0.7)", paddingTop: 10 }}>=</div>} />
        <Tile n={String(count(at[1], 5, 10))} label="variantsiz savol" show={sp(at[1])} active={active === 1} color={GREEN} strike="5" delta={<Arrow up s={sp(at[1] + 10)} />} />
        <Tile n={String(count(at[2], 3, 2))} label="yozma ish" show={sp(at[2])} active={active === 2} color={RED} strike="3" delta={<Arrow up={false} s={sp(at[2] + 10)} />} />
      </div>
    </Low>
  );
};

/* ---------- foydali yoki zararli? — a balance that rocks ---------- */
export const Balance: React.FC<{ dur: number; at: number }> = ({ dur, at }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12 } });
  const tilt = Math.sin(f / 9) * 12 * interpolate(f, [4, 16], [0, 1], clamp);
  const who = spring({ frame: f - at, fps, config: { damping: 12 } });
  const pan = (label: string, color: string, side: -1 | 1) => (
    <div style={{ position: "absolute", left: side < 0 ? 0 : undefined, right: side > 0 ? 0 : undefined, top: 0, transform: `translateY(${side * tilt * 4.2}px)`, display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ width: 2, height: 70, background: "rgba(255,255,255,0.7)" }} />
      <div style={{ ...glass, borderRadius: 22, padding: "14px 26px", borderColor: color }}>
        <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 44, color }}>{N(label)}</span>
      </div>
    </div>
  );
  return (
    <Low dur={dur} top={LOW - 10}>
      <div style={{ position: "relative", width: 760, height: 300, transform: `scale(${0.8 + s * 0.2})`, opacity: s }}>
        <div style={{ position: "absolute", left: 375, top: 30, width: 10, height: 230, background: "white", borderRadius: 5 }} />
        <div style={{ position: "absolute", left: 300, top: 250, width: 160, height: 16, background: "white", borderRadius: 8 }} />
        <div style={{ position: "absolute", left: 360, top: 14, width: 40, height: 40, borderRadius: 20, background: GOLD }} />
        <div style={{ position: "absolute", left: 80, right: 80, top: 30, height: 8, background: "white", borderRadius: 4, transform: `rotate(${tilt}deg)` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 34 }}>
          {pan("Foydali?", GREEN, -1)}
          {pan("Zararli?", RED, 1)}
        </div>
      </div>
      <div style={{ marginTop: -10, fontFamily: INTER, fontWeight: 700, fontSize: 40, color: "white", textShadow: SHADOW, opacity: who, transform: `translateY(${(1 - who) * 20}px)` }}>
        {N("Kimga foyda, kimga zarar?")}
      </div>
    </Low>
  );
};

/* ---------- CTA: next video + subscribe ---------- */
export const Cta: React.FC<{ dur: number; clickAt: number }> = ({ dur, clickAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f - 2, fps, config: { damping: 13 } });
  const clicked = f >= clickAt;
  const press = interpolate(f, [clickAt - 2, clickAt + 1, clickAt + 7], [1, 0.9, 1], clamp);
  const cur = interpolate(f, [14, clickAt - 2], [220, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const ripple = interpolate(f, [clickAt, clickAt + 14], [0, 1], clamp);
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const arrow = Math.sin(f / 4) * 8;
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 28, opacity: Math.min(inn, out), transform: `translateY(${(1 - inn) * 50}px)` }}>
      <div style={{ ...glass, borderRadius: 999, padding: "14px 32px", display: "flex", alignItems: "center", gap: 14 }}>
        <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 40, color: "white" }}>{N("Keyingi videoda gaplashamiz")}</span>
        <svg width={40} height={40} viewBox="0 0 24 24" style={{ transform: `translateX(${arrow}px)` }}>
          <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div style={{ position: "relative" }}>
        <div style={{ transform: `scale(${press})`, background: clicked ? "rgba(20,24,34,0.55)" : "white", border: "2px solid white", backdropFilter: "blur(12px)", color: clicked ? "white" : "#111", borderRadius: 999, padding: "24px 60px", fontFamily: INTER, fontWeight: 800, fontSize: 50, whiteSpace: "nowrap", boxShadow: "0 14px 36px rgba(0,0,0,0.4)" }}>
          {clicked ? N("✓ Obuna bo‘ldingiz") : N("Obuna bo‘ling")}
        </div>
        {clicked ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 120, height: 120, marginLeft: -60, marginTop: -60, borderRadius: 60, border: "4px solid white", opacity: 1 - ripple, transform: `scale(${0.4 + ripple * 2.2})` }} /> : null}
        <svg width={72} height={72} viewBox="0 0 24 24" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: 50 + cur, marginTop: 8, opacity: f < clickAt + 16 ? 1 : 0, transform: `scale(${press})` }}>
          <path d="M4 2l16 9-7 1.5L9.5 20z" fill="white" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 52%, rgba(0,0,0,0.3) 66%, rgba(0,0,0,0.18) 100%)" }} />
);
