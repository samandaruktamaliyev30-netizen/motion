import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { fontFamily as MONT } from "../reel/ui";
import { BEBAS } from "../v10/Scene";
import { AdcGlass } from "../v11/Scenes";
import { L, LOW } from "./timeline";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: EO });
const sp = (f: number, d = 0, damping = 12) => spring({ frame: f - d, fps: 30, config: { damping, stiffness: 160, mass: 0.7 } });
const GOLD = "#E9C27A";
const GOLD2 = "#C9963A";
const AMBER = "#FFB547";
const CYAN = "#7FD8FF";
const SHADOW = "0 3px 6px rgba(0,0,0,0.45), 0 10px 30px rgba(0,0,0,0.45)";
const GOLD_TEXT: React.CSSProperties = {
  background: `linear-gradient(180deg, #FFF1C9 0%, ${GOLD} 45%, ${GOLD2} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
const glass: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(14,20,32,0.72), rgba(14,20,32,0.5))",
  backdropFilter: "blur(18px) saturate(1.3)",
  border: "1.5px solid rgba(255,255,255,0.22)",
  borderRadius: 34,
  boxShadow: "0 24px 60px rgba(0,0,0,0.35)",
};
/** in / out envelope for an insert of length dur */
const io = (f: number, dur: number, inn = 8, out = 7) => Math.min(k(f, 0, inn), 1 - interpolate(f, [dur - out, dur], [0, 1], cl));

// ───────────── tiny icons ─────────────
const Ico: React.FC<{ size: number; color: string; children: React.ReactNode; w?: number }> = ({ size, color, children, w = 2.2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);
const IBolt = (c: string, s = 70) => <Ico size={s} color={c}><path d="M13 2 4 14h7l-1 8 9-12h-7z" /></Ico>;
const IBulb = (c: string, s = 70) => <Ico size={s} color={c}><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" /></Ico>;
const IKitchen = (c: string, s = 70) => <Ico size={s} color={c}><rect x="3" y="4" width="18" height="16" rx="1.5" /><path d="M3 10h18M9 10v10M7 7h2M15 7h2M12.5 14h3" /></Ico>;
const IQ = (c: string, s = 70) => <Ico size={s} color={c}><circle cx="12" cy="12" r="9.5" /><path d="M9.5 9.2a2.6 2.6 0 0 1 5 1c0 1.8-2.5 2.2-2.5 3.8M12 17.2v.2" /></Ico>;
const IRuler = (c: string, s = 70) => <Ico size={s} color={c}><path d="M3 16.5 16.5 3l4.5 4.5L7.5 21z" /><path d="M7 12.5l2 2M9.8 9.7l1.5 1.5M12.6 6.9l2 2" /></Ico>;
const ICheck = (c: string, s = 44) => <Ico size={s} color={c} w={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></Ico>;
const ICoin = (c: string, s = 70) => <Ico size={s} color={c}><circle cx="12" cy="12" r="9" /><path d="M14.8 9.2c-.6-.9-1.6-1.3-2.8-1.3-1.6 0-2.8.8-2.8 2.1 0 2.9 5.8 1.4 5.8 4.2 0 1.3-1.3 2.1-3 2.1-1.3 0-2.4-.5-3-1.4M12 6v1.9M12 16.3V18" /></Ico>;

// ───────────── 3D scene overlay: one beat per phrase ─────────────
type Beat = { a: number; b: number; icon: React.ReactNode; title: string; sub?: string; color: string };
const BEATS: Beat[] = [
  { a: L(5.6), b: L(6.86), icon: IBolt(AMBER), title: "ELEKTR SIMLARI", color: AMBER },
  { a: L(6.86), b: L(7.54), icon: IBulb("#FFE2A8"), title: "YORITISH", color: "#FFE2A8" },
  { a: L(7.54), b: L(8.34), icon: IKitchen("white"), title: "OSHXONA · SHKAFLAR", color: "white" },
  { a: L(8.34), b: L(9.86), icon: IQ(AMBER), title: "OLDINDAN HISOBLANMASA?", color: AMBER },
  { a: L(12.28), b: L(14.3), icon: IRuler(CYAN), title: "O‘LCHAYMIZ", sub: "kvartirangizni aniq o‘lchab", color: CYAN },
];

const BeatCard: React.FC<{ s: number; beat: Beat }> = ({ s, beat }) => {
  const f = s - beat.a;
  const d = beat.b - beat.a;
  const p = io(f, d, 7, 5);
  const pop = sp(f, 0, 11);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1450, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ ...glass, display: "flex", alignItems: "center", gap: 24, padding: "22px 40px", transform: `translateY(${(1 - pop) * 60}px) scale(${0.9 + 0.1 * pop})` }}>
        <div style={{ transform: `scale(${pop}) rotate(${(1 - pop) * -30}deg)` }}>{beat.icon}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: BEBAS, fontSize: beat.title.length > 16 ? 74 : 92, lineHeight: 1, letterSpacing: 2, color: beat.color, textShadow: SHADOW, whiteSpace: "nowrap" }}>{N(beat.title)}</span>
          {beat.sub && <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 32, color: "rgba(255,255,255,0.85)", opacity: k(f, 6, 14) }}>{N(beat.sub)}</span>}
        </div>
      </div>
    </div>
  );
};

/** "ORTIQCHA XARAJAT" with a cost meter that climbs */
const CostBeat: React.FC<{ s: number }> = ({ s }) => {
  const a = L(9.86);
  const d = L(12.28) - a;
  const f = s - a;
  if (f < 0 || f > d) return null;
  const p = io(f, d, 6, 6);
  const pop = sp(f, 0, 9);
  const lvl = interpolate(f, [4, 50], [0.15, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const shake = f < 12 ? Math.sin(f * 2.2) * (12 - f) * 0.8 : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1420, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ ...glass, width: 880, padding: "24px 36px 30px", boxSizing: "border-box", transform: `translateX(${shake}px) scale(${0.9 + 0.1 * pop})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {ICoin(AMBER, 76)}
          <span style={{ fontFamily: BEBAS, fontSize: 96, lineHeight: 1, letterSpacing: 2, color: AMBER, textShadow: SHADOW }}>{N("ORTIQCHA XARAJAT")}</span>
          <svg width={64} height={64} viewBox="0 0 24 24" fill="none" stroke={AMBER} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" style={{ transform: `translateY(${-Math.abs(Math.sin(f * 0.25)) * 8}px)` }}>
            <path d="M12 20V4M6 10l6-6 6 6" />
          </svg>
        </div>
        <div style={{ marginTop: 18, height: 26, borderRadius: 13, background: "rgba(255,255,255,0.12)", overflow: "hidden" }}>
          <div style={{ width: `${lvl * 100}%`, height: "100%", borderRadius: 13, background: `linear-gradient(90deg, ${GOLD}, ${AMBER})` }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10, fontFamily: INTER, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.7)" }}>
          <span>{N("reja")}</span>
          <span>{N("remont paytida")}</span>
        </div>
      </div>
    </div>
  );
};

/** "Xohishingiz / byudjetingiz / interyer dizayn" — stacked check rows */
const DesignBeat: React.FC<{ s: number }> = ({ s }) => {
  const a = L(14.3);
  const d = L(17.54) - a;
  const f = s - a;
  if (f < 0 || f > d) return null;
  const p = io(f, d, 6, 6);
  const rows = [
    { t: "XOHISHINGIZGA MOS", at: 6 },
    { t: "BYUDJETINGIZGA MOS", at: 26 },
    { t: "INTERYER DIZAYN", at: 52 },
  ];
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1380, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: p }}>
      {rows.map((r, i) => {
        const q = sp(f, r.at, 11);
        const last = i === 2;
        return (
          <div key={r.t} style={{ ...glass, ...(last ? { background: "linear-gradient(135deg, rgba(47,93,80,0.85), rgba(30,60,52,0.7))", border: `1.5px solid ${GOLD}` } : {}), display: "flex", alignItems: "center", gap: 18, padding: "14px 34px", opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * (i % 2 ? 140 : -140)}px)` }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: last ? GOLD : "#2F5D50", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}>{ICheck(last ? "#1B2A26" : "white", 36)}</div>
            <span style={{ fontFamily: BEBAS, fontSize: 70, lineHeight: 1, letterSpacing: 2, ...(last ? GOLD_TEXT : { color: "white" }), textShadow: last ? undefined : SHADOW }}>{N(r.t)}</span>
          </div>
        );
      })}
    </div>
  );
};

/** big gold "3D" + "remontdan keyingi holat" */
const ThreeDBeat: React.FC<{ s: number }> = ({ s }) => {
  const a = L(17.54);
  const d = L(22.0) - a;
  const f = s - a;
  if (f < 0 || f > d) return null;
  const p = io(f, d, 6, 8);
  const pop = sp(f, 0, 9);
  const shine = interpolate(f, [10, 40], [-40, 140], cl);
  const sub = k(f, L(18.98) - a, L(18.98) - a + 12);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1360, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ position: "relative", overflow: "hidden", padding: "0 30px" }}>
        <span style={{ display: "block", fontFamily: BEBAS, fontSize: 300, lineHeight: 0.9, letterSpacing: 8, ...GOLD_TEXT, filter: "drop-shadow(0 10px 30px rgba(0,0,0,0.55))", transform: `scale(${0.6 + 0.4 * pop})`, opacity: Math.min(1, pop * 2) }}>3D</span>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "22%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)", transform: "skewX(-20deg)", mixBlendMode: "overlay" }} />
      </div>
      <div style={{ ...glass, marginTop: 6, padding: "14px 34px", opacity: sub, transform: `translateY(${(1 - sub) * 30}px)` }}>
        <span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 44, color: "white" }}>{N("Remontdan keyin — xuddi shunday")}</span>
      </div>
    </div>
  );
};

export const SceneOverlay: React.FC = () => {
  const s = useCurrentFrame();
  return (
    <>
      {/* brand tag */}
      <div style={{ position: "absolute", top: 110, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k(s, 4, 16) }}>
        <div style={{ ...glass, padding: "12px 30px", borderRadius: 999, display: "flex", gap: 14, alignItems: "center" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 44, letterSpacing: 4, ...GOLD_TEXT }}>A.D.C</span>
          <span style={{ width: 2, height: 30, background: "rgba(255,255,255,0.3)" }} />
          <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 28, letterSpacing: 3, color: "rgba(255,255,255,0.85)" }}>{N("INTERYER DIZAYN")}</span>
        </div>
      </div>
      {BEATS.map((b) => (s >= b.a && s < b.b ? <BeatCard key={b.title} s={s} beat={b} /> : null))}
      <CostBeat s={s} />
      <DesignBeat s={s} />
      <ThreeDBeat s={s} />
    </>
  );
};

// ───────────── speaker-side inserts (below the chin) ─────────────
export const Buzib: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur);
  const hit = 22; // "buzib" (2.64 s)
  const crack = k(f, hit, hit + 8);
  const shake = f >= hit && f < hit + 12 ? Math.sin((f - hit) * 2.4) * (hit + 12 - f) * 1.2 : 0;
  const q = k(f, 34, 46); // "qaytadan qurish"
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ ...glass, position: "relative", overflow: "hidden", padding: "26px 50px", display: "flex", flexDirection: "column", alignItems: "center", transform: `translateX(${shake}px) scale(${0.9 + 0.1 * sp(f)})` }}>
        <div style={{ position: "relative" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 130, lineHeight: 1, letterSpacing: 4, color: "white", textShadow: SHADOW }}>{N("BUZIB")}</span>
          <svg width="100%" height="100%" viewBox="0 0 300 130" preserveAspectRatio="none" style={{ position: "absolute", inset: 0 }}>
            <path d="M-5 30 L70 62 L110 40 L160 88 L205 55 L250 92 L305 70" fill="none" stroke={AMBER} strokeWidth={7} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - crack} />
          </svg>
        </div>
        <span style={{ fontFamily: BEBAS, fontSize: 92, lineHeight: 1, letterSpacing: 3, color: AMBER, opacity: q, transform: `translateY(${(1 - q) * 40}px)`, textShadow: SHADOW }}>{N("QAYTA QURISHMI?")}</span>
      </div>
    </div>
  );
};

export const Siz: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 6, 6);
  const pop = sp(f, 0, 9);
  const words = ["AYNAN", "SIZ", "UCHUN"];
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ display: "flex", gap: 24, alignItems: "baseline" }}>
        {words.map((w, i) => {
          const s = sp(f, i * 4, 10);
          const big = w === "SIZ";
          return (
            <span key={w} style={{ fontFamily: BEBAS, fontSize: big ? 200 : 120, lineHeight: 1, letterSpacing: 3, ...(big ? GOLD_TEXT : { color: "white" }), filter: big ? "drop-shadow(0 8px 24px rgba(0,0,0,0.6))" : undefined, textShadow: big ? undefined : SHADOW, display: "inline-block", transform: `translateY(${(1 - s) * 80}px) scale(${big ? 0.7 + 0.3 * s : 1})`, opacity: Math.min(1, s * 2) }}>
              {w}
            </span>
          );
        })}
      </div>
      <div style={{ width: 460 * pop, height: 6, borderRadius: 3, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, marginTop: 4 }} />
    </div>
  );
};

export const Adc: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: "absolute", top: LOW - 40, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: io(f, dur, 4, 6) }}>
      <AdcGlass f={f} />
    </div>
  );
};

export const Stats: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur);
  const yil = Math.round(interpolate(f, [2, 20], [0, 7], { ...cl, easing: Easing.out(Easing.cubic) }));
  const loy = Math.round(interpolate(f, [16, 48], [0, 400], { ...cl, easing: Easing.out(Easing.cubic) }));
  const card = (i: number, num: string, label: string, d: number) => {
    const s = sp(f, d, 11);
    return (
      <div style={{ ...glass, width: 440, padding: "26px 0 22px", display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - s) * 90}px)`, opacity: Math.min(1, s * 2) }}>
        <span style={{ fontFamily: BEBAS, fontSize: 170, lineHeight: 0.95, letterSpacing: 2, ...GOLD_TEXT, filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.5))" }}>{num}</span>
        <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 34, letterSpacing: 6, color: "white" }}>{N(label)}</span>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", top: LOW - 20, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 30, opacity: p }}>
      {card(0, `${yil}`, "YILLIK TAJRIBA", 0)}
      {card(1, `${loy}+`, "LOYIHA", 14)}
    </div>
  );
};

export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 8, 10);
  const pop = sp(f, 0, 10);
  const click = 46; // ≈ 28.5 s
  const press = interpolate(f, [click - 3, click, click + 6], [1, 0.93, 1], cl);
  const pulse = 1 + 0.025 * Math.sin(f * 0.25);
  const shine = interpolate((f % 50) / 50, [0, 1], [-40, 140]);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ position: "relative", overflow: "hidden", borderRadius: 999, padding: "30px 60px", background: "linear-gradient(135deg, #2F5D50, #1E3F37)", border: `2px solid ${GOLD}`, boxShadow: `0 20px 50px rgba(0,0,0,0.45), 0 0 ${f >= click ? 40 : 0}px rgba(233,194,122,0.6)`, transform: `scale(${pop * press * pulse})`, display: "flex", alignItems: "center", gap: 20 }}>
        <svg width={64} height={64} viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 84, lineHeight: 1, letterSpacing: 3, ...GOLD_TEXT }}>{N("BEPUL KONSULTATSIYA")}</span>
          <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 28, color: "rgba(255,255,255,0.85)" }}>{N("hoziroq yoziling")}</span>
        </div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "18%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)", transform: "skewX(-20deg)" }} />
      </div>
      {/* arrows pointing to the button below the video */}
      <div style={{ marginTop: 26, display: "flex", flexDirection: "column", alignItems: "center", opacity: k(f, 50, 60) }}>
        {[0, 1, 2].map((i) => (
          <svg key={i} width={70} height={40} viewBox="0 0 24 14" style={{ marginTop: -8, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(f * 0.25 - i * 0.9)) }}>
            <path d="M3 3l9 8 9-8" fill="none" stroke={GOLD} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ))}
        <span style={{ marginTop: 6, fontFamily: INTER, fontWeight: 700, fontSize: 32, letterSpacing: 4, color: "white", textShadow: SHADOW }}>{N("PASTDAGI TUGMANI BOSING")}</span>
      </div>
      {/* cursor */}
      <svg width={84} height={84} viewBox="0 0 24 24" style={{ position: "absolute", left: interpolate(k(f, 18, click - 2), [0, 1], [900, 640]), top: interpolate(k(f, 18, click - 2), [0, 1], [260, 80]), opacity: k(f, 16, 22) * (1 - k(f, click + 14, click + 22)), transform: `scale(${f >= click && f < click + 6 ? 0.85 : 1})` }}>
        <path d="M5 3l13 8-6 1.5 3.5 6.5-2.5 1.3-3.5-6.6L5 18z" fill="white" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
