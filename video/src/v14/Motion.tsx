import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { BEBAS } from "../v10/Scene";
import { AdcGlass } from "../v11/Scenes";
import { at, FULL, LOW, M } from "./timeline";

/* Architectural "blueprint" look: dark navy glass, hairline cyan lines, corner ticks, dimension marks. */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EO = Easing.bezier(0.2, 0.9, 0.2, 1);
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: EO });
const sp = (f: number, d = 0, damping = 15, stiffness = 160) => spring({ frame: f - d, fps: 30, config: { damping, stiffness, mass: 0.8 } });
const io = (f: number, dur: number, inn = 8, out = 8) => Math.min(k(f, 0, inn), 1 - interpolate(f, [dur - out, dur], [0, 1], cl));
const rel = (sec: number, base: { from: number }) => at(sec) - base.from;

const CYAN = "#8CCBFF";
const LINE = "rgba(140,203,255,0.55)";
const GOLD = "#E9C27A";
const ORANGE = "#FF9F0A";
const GREEN = "#34D399";
const NAVY = "#0A1626";

const panel: React.CSSProperties = {
  position: "relative",
  background: "linear-gradient(160deg, rgba(14,32,56,0.82), rgba(8,20,36,0.78))",
  backdropFilter: "blur(16px) saturate(1.3)",
  border: `1.5px solid ${LINE}`,
  borderRadius: 20,
  boxShadow: "0 24px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.12)",
};
const T: React.FC<{ s: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, w = 600, c = "white", children, style }) => (
  <span style={{ fontFamily: INTER, fontWeight: w, fontSize: s, color: c, letterSpacing: -s * 0.01, lineHeight: 1.15, ...style }}>{children}</span>
);
const Label: React.FC<{ children: React.ReactNode; c?: string }> = ({ children, c = CYAN }) => (
  <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 24, letterSpacing: 5, color: c }}>{children}</span>
);
/** corner ticks of a technical drawing frame */
const Ticks: React.FC<{ c?: string; inset?: number; size?: number }> = ({ c = CYAN, inset = 10, size = 22 }) => (
  <>
    {[
      { left: inset, top: inset, borderLeft: 1, borderTop: 1 },
      { right: inset, top: inset, borderRight: 1, borderTop: 1 },
      { left: inset, bottom: inset, borderLeft: 1, borderBottom: 1 },
      { right: inset, bottom: inset, borderRight: 1, borderBottom: 1 },
    ].map(({ borderLeft, borderTop, borderRight, borderBottom, ...pos }, i) => (
      <div
        key={i}
        style={{ position: "absolute", width: size, height: size, ...pos, borderLeft: borderLeft && `3px solid ${c}`, borderTop: borderTop && `3px solid ${c}`, borderRight: borderRight && `3px solid ${c}`, borderBottom: borderBottom && `3px solid ${c}` }}
      />
    ))}
  </>
);
/** SVG path that draws itself (p: 0→1) */
const Draw: React.FC<{ d: string; p: number; c?: string; w?: number; len?: number }> = ({ d, p, c = CYAN, w = 3, len = 1000 }) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
);
const Grid: React.FC<{ o?: number; shift?: number }> = ({ o = 1, shift = 0 }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      opacity: o,
      backgroundImage: `linear-gradient(rgba(140,203,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(140,203,255,0.10) 1px, transparent 1px), linear-gradient(rgba(140,203,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(140,203,255,0.05) 1px, transparent 1px)`,
      backgroundSize: "120px 120px, 120px 120px, 24px 24px, 24px 24px",
      backgroundPosition: `0 ${shift}px, 0 ${shift}px, 0 ${shift}px, 0 ${shift}px`,
    }}
  />
);

/* ───────── 1. Hook: two kinds of big objects drawn as blueprints ───────── */
export const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 4, 9);
  const cards = [
    { t: "Ko‘p qavatli turar joy", at: 0, icon: (q: number) => (
      <svg width={170} height={170} viewBox="0 0 100 100">
        <Draw p={q} d="M22 92V14h40v78M62 92V38h22v54M14 92h78" len={420} />
        {[24, 38, 52, 66, 80].map((y, i) => <Draw key={y} p={k(q, 0.3 + i * 0.1, 0.55 + i * 0.1)} d={`M30 ${y}h8M46 ${y}h8`} w={4} len={40} />)}
        <Draw p={k(q, 0.6, 1)} d="M68 48h10M68 62h10M68 76h10" w={4} len={60} />
      </svg>
    ) },
    { t: "Katta biznes markaz", at: rel(1.4, M.hook), icon: (q: number) => (
      <svg width={170} height={170} viewBox="0 0 100 100">
        <Draw p={q} d="M12 92h76M18 92V30l32-16 32 16v62" len={420} />
        <Draw p={k(q, 0.35, 0.9)} d="M30 40v44M42 40v44M58 40v44M70 40v44" w={3} len={200} />
        <Draw p={k(q, 0.6, 1)} d="M44 92V74h12v18" w={3} len={60} />
      </svg>
    ) },
  ];
  return (
    <div style={{ position: "absolute", top: LOW - 20, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 36, opacity: p }}>
      {cards.map((c) => {
        const s = sp(f, c.at, 14);
        const q = interpolate(f - c.at, [2, 30], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
        return (
          <div key={c.t} style={{ ...panel, width: 430, height: 470, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, opacity: Math.min(1, s * 1.6), transform: `translateY(${(1 - s) * 140}px) scale(${0.86 + 0.14 * s})`, filter: s < 0.98 ? `blur(${(1 - s) * 8}px)` : undefined, overflow: "hidden" }}>
            <Grid o={0.8} />
            <Ticks />
            <div style={{ position: "relative" }}>{c.icon(q)}</div>
            <T s={40} w={700} style={{ position: "relative", textAlign: "center", padding: "0 20px", opacity: k(f - c.at, 12, 22) }}>{N(c.t)}</T>
          </div>
        );
      })}
    </div>
  );
};

/* ───────── 2. "Don't leave interior design for the last stage" ───────── */
export const Stage: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur);
  const s = sp(f, 0);
  const steps = ["Loyiha", "Qurilish", "Pardozlash"];
  const drop = rel(4.56, M.stage); // "oxirgi"
  const no = rel(5.58, M.stage); // "qoldirmang"
  const chipX = interpolate(f, [drop - 18, drop + 4], [0, 2], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const bad = k(f, no, no + 8);
  const W = 920;
  const colW = W / 3;
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ ...panel, width: W, padding: "26px 0 30px", transform: `translateY(${(1 - s) * 90}px)`, overflow: "hidden" }}>
        <Grid o={0.6} />
        <div style={{ position: "relative", padding: "0 34px" }}><Label>{N("QURILISH BOSQICHLARI")}</Label></div>
        <div style={{ position: "relative", display: "flex", marginTop: 26 }}>
          {steps.map((t, i) => {
            const q = k(f, 4 + i * 5, 14 + i * 5);
            return (
              <div key={t} style={{ width: colW, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: q }}>
                <div style={{ width: 30, height: 30, borderRadius: 15, border: `3px solid ${CYAN}`, background: i === 2 && bad > 0.5 ? ORANGE : NAVY }} />
                <T s={34} w={600} c="rgba(255,255,255,0.9)">{N(t)}</T>
              </div>
            );
          })}
          <div style={{ position: "absolute", top: 14, left: colW / 2 + 15, width: (colW * 2 - 30) * k(f, 4, 22), height: 3, background: LINE }} />
        </div>
        {/* "Interyer dizayn" chip slides to the very last stage */}
        <div style={{ position: "relative", height: 86, marginTop: 22 }}>
          <div style={{ position: "absolute", left: colW / 2 + chipX * colW - 150, width: 300, top: 0, display: "flex", justifyContent: "center", opacity: k(f, 8, 16) }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 24px", borderRadius: 14, background: bad > 0.5 ? "rgba(255,159,10,0.22)" : "rgba(140,203,255,0.18)", border: `2px solid ${bad > 0.5 ? ORANGE : CYAN}`, transform: `rotate(${Math.sin(f * 0.9) * bad * (1 - k(f, no + 8, no + 20)) * 4}deg)` }}>
              <T s={32} w={700}>{N("Interyer dizayn")}</T>
            </div>
          </div>
        </div>
        <div style={{ position: "relative", display: "flex", justifyContent: "center", marginTop: 8, opacity: bad, transform: `translateY(${(1 - bad) * 16}px)` }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={ORANGE} strokeWidth={2.6} strokeLinecap="round"><path d="M12 3.5 2.8 19.5h18.4z" /><path d="M12 9.5v4.5M12 16.8v.2" /></svg>
            <T s={38} w={700} c={ORANGE}>{N("Oxirgi bosqichga qoldirmang")}</T>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────── 3. Rework + extra costs ───────── */
export const Cost: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur);
  const s = sp(f, 0);
  const rows = [
    { t: "Ayrim joylarni o‘zgartirish", at: rel(8.08, M.cost), icon: <path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4" /> },
    { t: "Qo‘shimcha xarajat", at: rel(9.68, M.cost), icon: <><circle cx="12" cy="12" r="9" /><path d="M14.8 9.2c-.6-.9-1.6-1.3-2.8-1.3-1.6 0-2.8.8-2.8 2.1 0 2.9 5.8 1.4 5.8 4.2 0 1.3-1.3 2.1-3 2.1-1.3 0-2.4-.5-3-1.4M12 6v1.9M12 16.3V18" /></> },
  ];
  const meterA = rel(9.9, M.cost);
  const lvl = interpolate(f, [meterA, meterA + 40], [0.12, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ ...panel, width: 900, padding: "26px 36px 30px", boxSizing: "border-box", transform: `translateY(${(1 - s) * 90}px)`, overflow: "hidden" }}>
        <Grid o={0.5} />
        <div style={{ position: "relative" }}><Label c={ORANGE}>{N("QURILISHDAN KEYIN")}</Label></div>
        {rows.map((r, i) => {
          const q = sp(f, r.at, 14);
          return (
            <div key={r.t} style={{ position: "relative", display: "flex", alignItems: "center", gap: 20, padding: "18px 0", borderTop: i ? `1px dashed ${LINE}` : "none", marginTop: i ? 0 : 8, opacity: Math.min(1, q * 1.6), transform: `translateX(${(1 - q) * 70}px)` }}>
              <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke={ORANGE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{r.icon}</svg>
              <T s={44} w={600}>{N(r.t)}</T>
            </div>
          );
        })}
        <div style={{ position: "relative", marginTop: 8, height: 22, borderRadius: 11, background: "rgba(255,255,255,0.1)", overflow: "hidden", opacity: k(f, meterA - 4, meterA + 4) }}>
          <div style={{ width: `${lvl * 100}%`, height: "100%", borderRadius: 11, background: `linear-gradient(90deg, ${GOLD}, ${ORANGE})` }} />
        </div>
      </div>
    </div>
  );
};

/* ───────── 4. FULL SCREEN: "boshidan oxirigacha" ───────── */
export const Bosh: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const inn = k(f, 0, 9);
  const out = interpolate(f, [dur - 8, dur], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const nodes = ["Konsepsiya", "3D vizualizatsiya", "Ishchi chizmalar", "Qurilish"];
  const line = interpolate(f, [16, 66], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const top = 560;
  const gap = 230;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: inn * (1 - out), transform: `scale(${1 + (1 - inn) * 0.15 + out * 0.1})`, filter: inn < 1 || out > 0 ? `blur(${(1 - inn) * 14 + out * 12}px)` : undefined }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 40%, #13304F 0%, ${NAVY} 70%)` }} />
      <Grid shift={-f * 0.6} />
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ opacity: k(f, 2, 10) }}><Label>{N("INTERYER DIZAYN")}</Label></div>
        <div style={{ fontFamily: BEBAS, fontSize: 150, lineHeight: 1, color: "white", letterSpacing: 4, marginTop: 14, opacity: k(f, 4, 14), transform: `translateY(${(1 - k(f, 4, 14)) * 30}px)` }}>
          {N("BOSHIDAN")} <span style={{ color: GOLD }}>{N("OXIRIGACHA")}</span>
        </div>
      </div>
      {/* vertical route with nodes */}
      <div style={{ position: "absolute", left: 250, top: top + 20, width: 4, height: gap * 3 * line, background: `linear-gradient(${CYAN}, ${GOLD})`, borderRadius: 2 }} />
      {nodes.map((n, i) => {
        const a = 16 + i * 16;
        const q = sp(f, a, 13);
        const last = i === nodes.length - 1;
        return (
          <div key={n} style={{ position: "absolute", left: 222, top: top + i * gap, display: "flex", alignItems: "center", gap: 34, opacity: Math.min(1, q * 1.5) }}>
            <div style={{ width: 60, height: 60, borderRadius: 30, background: last ? GOLD : NAVY, border: `4px solid ${last ? GOLD : CYAN}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})`, boxShadow: `0 0 30px ${last ? "rgba(233,194,122,0.6)" : "rgba(140,203,255,0.5)"}` }}>
              <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, color: last ? NAVY : "white" }}>{String(i + 1).padStart(2, "0")}</span>
            </div>
            <div style={{ ...panel, padding: "18px 30px", transform: `translateX(${(1 - q) * 80}px)` }}>
              <T s={46} w={700}>{N(n)}</T>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ───────── 5. Parameters chips over B-roll ───────── */
export const Params: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 6, 6);
  const items = [
    { t: "Maydon", sub: "m²", at: 0, icon: <><rect x="4" y="4" width="16" height="16" rx="1" /><path d="M4 9h16M9 4v16" /></> },
    { t: "Vazifasi", sub: "funksiya", at: rel(16.8, M.params), icon: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1" /></> },
    { t: "Darajasi", sub: "klass", at: rel(17.56, M.params), icon: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" /> },
  ];
  return (
    <div style={{ position: "absolute", top: 1180, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ ...panel, padding: "12px 26px", marginBottom: 18, opacity: k(f, 0, 8) }}><Label>{N("OBYEKTGA QARAB")}</Label></div>
      <div style={{ display: "flex", gap: 22 }}>
        {items.map((it) => {
          const q = sp(f, it.at, 13);
          return (
            <div key={it.t} style={{ ...panel, width: 290, height: 260, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, opacity: Math.min(1, q * 1.6), transform: `translateY(${(1 - q) * 100}px) scale(${0.85 + 0.15 * q})`, overflow: "hidden" }}>
              <Ticks inset={8} size={18} />
              <svg width={78} height={78} viewBox="0 0 24 24" fill="none" stroke={CYAN} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">{it.icon}</svg>
              <T s={42} w={700}>{N(it.t)}</T>
              <T s={26} w={500} c="rgba(255,255,255,0.6)">{N(it.sub)}</T>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ───────── 6. Deliverables: numbered label per B-roll ───────── */
export const Deliver: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 6, 6);
  const items = [
    { n: "01", t: "Umumiy konsepsiya", at: 0 },
    { n: "02", t: "3D vizualizatsiya", at: rel(19.86, M.deliver) },
    { n: "03", t: "Ishchi chizmalar", at: rel(21.02, M.deliver) },
  ];
  const cur = items.filter((x) => f >= x.at).length - 1;
  const it = items[cur];
  const q = sp(f, it.at, 14);
  return (
    <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ ...panel, display: "flex", alignItems: "center", gap: 26, padding: "22px 40px 22px 26px", transform: `translateY(${(1 - q) * 40}px)`, opacity: Math.min(1, q * 1.4) }}>
        <div style={{ fontFamily: BEBAS, fontSize: 110, lineHeight: 0.9, color: GOLD, letterSpacing: 2 }}>{it.n}</div>
        <div style={{ width: 2, height: 80, background: LINE }} />
        <T s={56} w={700}>{N(it.t)}</T>
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
        {items.map((x, i) => (
          <div key={x.n} style={{ width: i === cur ? 60 : 18, height: 8, borderRadius: 4, background: i <= cur ? GOLD : "rgba(255,255,255,0.35)" }} />
        ))}
      </div>
    </div>
  );
};

/* ───────── 7. FULL SCREEN: plan that is easy to build ───────── */
export const Qulay: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const inn = k(f, 0, 9);
  const out = interpolate(f, [dur - 8, dur], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const ok = rel(24.84, FULL.qulay);
  const d1 = interpolate(f, [8, 50], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const d2 = interpolate(f, [30, 66], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const dims = k(f, 50, 62);
  const c = sp(f, ok, 11);
  return (
    <div style={{ position: "absolute", inset: 0, opacity: inn * (1 - out), transform: `scale(${1 + (1 - inn) * 0.15 + out * 0.1})`, filter: inn < 1 || out > 0 ? `blur(${(1 - inn) * 14 + out * 12}px)` : undefined }}>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse at 50% 45%, #13304F 0%, ${NAVY} 70%)` }} />
      <Grid shift={f * 0.5} />
      <div style={{ position: "absolute", top: 220, left: 0, right: 0, textAlign: "center" }}>
        <div style={{ opacity: k(f, 2, 10) }}><Label c={GOLD}>{N("ENG MUHIMI")}</Label></div>
      </div>
      {/* floor plan drawing */}
      <svg width={900} height={900} viewBox="0 0 100 100" style={{ position: "absolute", left: 90, top: 330, transform: `scale(${1 - c * 0.04})`, opacity: 1 - c * 0.25 }}>
        <Draw p={d1} d="M8 8h84v84H8z" w={1.1} len={340} c="white" />
        <Draw p={d2} d="M8 46h34M56 46h36M50 8v22M50 40v52M26 46v-6M70 92V70h22" w={0.7} len={260} />
        <Draw p={d2} d="M30 92a12 12 0 0 1 12-12M50 30a10 10 0 0 1 10 10" w={0.5} len={60} c={GOLD} />
        <g opacity={dims} fontFamily="Inter" fontSize={3.2} fill={CYAN} textAnchor="middle">
          <path d="M8 4h84M8 2.5v3M92 2.5v3" stroke={CYAN} strokeWidth={0.35} />
          <text x={50} y={3}>24 000</text>
          <path d="M96 8v84M94.5 8h3M94.5 92h3" stroke={CYAN} strokeWidth={0.35} />
          <text x={98.5} y={51} transform="rotate(90 98.5 51)">18 000</text>
        </g>
        <g opacity={dims} fontFamily="Inter" fontSize={3.4} fill="rgba(255,255,255,0.75)" textAnchor="middle">
          <text x={28} y={28}>Lobbi</text>
          <text x={72} y={28}>Ofis</text>
          <text x={30} y={70}>Kafe</text>
          <text x={62} y={62}>Zal</text>
        </g>
      </svg>
      {/* verdict */}
      <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, c * 1.5) }}>
        <div style={{ ...panel, display: "flex", alignItems: "center", gap: 22, padding: "26px 40px", border: `2px solid ${GREEN}`, transform: `scale(${0.8 + 0.2 * c})`, boxShadow: "0 0 50px rgba(52,211,153,0.35)" }}>
          <div style={{ width: 76, height: 76, borderRadius: 38, background: GREEN, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <T s={58} w={800}>{N("Qurilishda qulay")}</T>
            <T s={30} w={500} c="rgba(255,255,255,0.7)">{N("amalga oshirish oson loyiha")}</T>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────── 8. A.D.C (gold glass) ───────── */
export const Adc: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 4, 8);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <AdcGlass f={f} />
      <div style={{ ...panel, marginTop: 22, padding: "14px 30px", opacity: k(f, 26, 36) }}>
        <T s={36} w={600}>{N("Professional dizayn jamoasi")}</T>
      </div>
    </div>
  );
};

/* ───────── 9. CTA ───────── */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 6, 10);
  const s = sp(f, 0);
  const click = rel(32.4, M.cta);
  const press = interpolate(f, [click - 3, click, click + 7], [1, 0.93, 1], cl);
  const pressed = f >= click;
  const done = k(f, rel(33.1, M.cta), rel(33.1, M.cta) + 8);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ ...panel, width: 860, padding: "30px 40px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - s) * 90}px)`, overflow: "hidden" }}>
        <Ticks />
        <Label c={GOLD}>{N("A.D.C · KATTA OBYEKTLAR")}</Label>
        <div style={{ marginTop: 22, padding: "24px 46px", borderRadius: 16, background: pressed ? GOLD : "white", display: "flex", alignItems: "center", gap: 14, transform: `scale(${press})`, boxShadow: pressed ? "0 0 40px rgba(233,194,122,0.6)" : "0 10px 30px rgba(0,0,0,0.3)" }}>
          <T s={46} w={800} c={NAVY}>{N(done > 0.5 ? "Qabul qilindi" : "Ma’lumot qoldirish")}</T>
          <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">{done > 0.5 ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M5 12h14M13 6l6 6-6 6" />}</svg>
        </div>
      </div>
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", alignItems: "center", opacity: k(f, 6, 16) }}>
        {[0, 1, 2].map((i) => (
          <svg key={i} width={60} height={34} viewBox="0 0 24 14" style={{ marginTop: -6, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(f * 0.25 - i * 0.9)) }}>
            <path d="M3 3l9 8 9-8" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ))}
        <T s={30} w={700} c="white" style={{ marginTop: 4, letterSpacing: 3, textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>{N("PASTDAGI TUGMANI BOSING")}</T>
      </div>
    </div>
  );
};
