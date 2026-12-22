import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";

/**
 * v58 — kadrlar/48 "Simobli termometr sindi — nima qilish kerak?"
 * Hook 0–3.1 s in black & white, then colour. Safety-infographic motion: Hg tile, breaking thermometer,
 * broom / vacuum "NO", vapour animation, 5-step checklist. Cards below the chin (chin ≤ 890).
 */
const F = (p: string) => staticFile(`v58/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const SIMOB58_DURATION = 1775;
const HOOK = 3.1;
const CT = 1000;
const CAP_TOP = 960;
const NAVY = "#0b1530";
const SKY = "#7fb6ff";
const SILVER = "#cfd6e3";
const NO = "#ff5a6a";
const OK = "#3fcf8e";
const MONO: React.CSSProperties = { fontFamily: INTER, letterSpacing: 3, textTransform: "uppercase" };
const pop = (t: number, at: number) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: 12, stiffness: 190 } }));

// ── glass card ──────────────────────────────────────────────────────────────
const Compact = React.createContext(false);
/** first visible frame when the composition is shown cut (cards that are already on screen re-enter from here) */
const CutStart = React.createContext(0);
const Card: React.FC<{ a: number; b: number; h: number; tag: string; children: (t: number) => React.ReactNode }> = ({ a, b, h, tag, children }) => {
  const f = useCurrentFrame();
  if (f < s(a) || f >= s(b)) return null;
  const t = f - s(a);
  const cut = React.useContext(CutStart);
  const inP = spring({ frame: f - Math.max(s(a), cut), fps: FPS, config: { damping: 16, stiffness: 150 } });
  const out = interpolate(f, [s(b) - 8, s(b)], [1, 0], clamp);
  const compact = React.useContext(Compact);
  const SC = compact ? 0.76 : 1;
  const shift = compact ? 1830 - (CT + h) : 0; // pin the card's bottom near the lower edge
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: CT + shift, height: h, borderRadius: 32, transformOrigin: "50% 100%", background: "linear-gradient(160deg, rgba(36,58,104,0.9), rgba(9,16,34,0.94) 65%)", border: "1.5px solid rgba(190,215,255,0.35)", boxShadow: "0 30px 70px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.25)", overflow: "hidden", opacity: Math.min(1, inP * 1.4) * out, transform: `translateY(${(1 - inP) * 70}px) scale(${SC * (0.96 + 0.04 * Math.min(1, inP))})`, fontFamily: INTER, color: "white" }}>
      <div style={{ position: "absolute", left: 44, top: 30, ...MONO, fontSize: 22, fontWeight: 800, color: SKY, display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ width: 10, height: 10, borderRadius: 5, background: SKY, boxShadow: `0 0 10px ${SKY}` }} />
        {N(tag)}
      </div>
      {children(t)}
    </div>
  );
};

/** liquid-metal droplet */
export const Drop: React.FC<{ x: number; y: number; r: number; o?: number }> = ({ x, y, r, o = 1 }) => (
  <g opacity={o}>
    <ellipse cx={x} cy={y + r * 0.55} rx={r * 1.05} ry={r * 0.3} fill="rgba(0,0,0,0.35)" />
    <circle cx={x} cy={y} r={r} fill="url(#hgG)" />
    <ellipse cx={x - r * 0.35} cy={y - r * 0.4} rx={r * 0.32} ry={r * 0.2} fill="rgba(255,255,255,0.9)" />
  </g>
);
export const HgDefs = () => (
  <defs>
    <radialGradient id="hgG" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stopColor="#ffffff" />
      <stop offset="35%" stopColor="#c9d1de" />
      <stop offset="75%" stopColor="#6f7a8c" />
      <stop offset="100%" stopColor="#3a4250" />
    </radialGradient>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
      <stop offset="50%" stopColor="rgba(255,255,255,0.45)" />
      <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
    </linearGradient>
  </defs>
);

// ── 0. hook (B&W) ────────────────────────────────────────────────────────────
const Hook = () => {
  const f = useCurrentFrame();
  if (f >= s(HOOK) + 6) return null;
  const words = N("Termometr sindimi?").split(" ");
  const out = interpolate(f, [s(HOOK) - 4, s(HOOK) + 4], [1, 0], clamp);
  const k = interpolate(f, [2, 14], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1080, opacity: out, fontFamily: INTER, color: "white" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: NO, borderRadius: 10, padding: "8px 18px", ...MONO, fontSize: 24, fontWeight: 900, transform: `scale(${pop(f, 4)})`, transformOrigin: "left center" }}>
        <svg width={26} height={26} viewBox="0 0 24 24"><path d="M12 2 L23 21 H1 Z" fill="white" /><rect x="11" y="8" width="2" height="7" fill={NO} /><rect x="11" y="17" width="2" height="2" fill={NO} /></svg>
        {N("Diqqat")}
      </div>
      <div style={{ marginTop: 18, fontSize: 104, fontWeight: 900, lineHeight: 1.0, letterSpacing: -2 }}>
        {words.map((w, i) => {
          const p = interpolate(f, [8 + i * 6, 18 + i * 6], [0, 1], { ...clamp, easing: EASE });
          return <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 50}px)` }}>{w}</div>;
        })}
      </div>
      <div style={{ width: 560 * k, height: 8, borderRadius: 4, background: "white", marginTop: 14 }} />
      <div style={{ marginTop: 16, fontSize: 40, fontWeight: 600, color: "rgba(255,255,255,0.85)", opacity: interpolate(f, [30, 42], [0, 1], clamp) }}>{N("Shoshilmang — avval buni ko'ring")}</div>
    </div>
  );
};

// ── 1. Hg + breaking thermometer ─────────────────────────────────────────────
const Thermo: React.FC<{ t: number; crackAt: number }> = ({ t, crackAt }) => {
  const c = t - crackAt;
  const broke = c >= 0;
  const split = broke ? interpolate(c, [0, 10], [0, 1], { ...clamp, easing: EASE }) : 0;
  const fill = interpolate(t, [0, 30], [0.2, 0.75], { ...clamp, easing: EASE });
  const drops = [
    [-60, 70, 16], [-20, 96, 11], [30, 84, 14], [70, 104, 9], [110, 88, 12], [-95, 104, 8], [150, 102, 7],
  ];
  return (
    <svg width={460} height={330} viewBox="-230 -170 460 330" style={{ overflow: "visible" }}>
      <HgDefs />
      {/* left half */}
      <g transform={`translate(${-split * 26} ${split * 10}) rotate(${-split * 8})`}>
        <rect x={-200} y={-22} width={200} height={44} rx={22} fill="url(#glass)" stroke="rgba(255,255,255,0.7)" strokeWidth={3} />
        <circle cx={-196} cy={0} r={30} fill="url(#hgG)" stroke="rgba(255,255,255,0.7)" strokeWidth={3} />
        <rect x={-180} y={-8} width={180 * Math.min(1, fill * 1.4)} height={16} rx={8} fill="url(#hgG)" />
        {Array.from({ length: 6 }, (_, i) => <line key={i} x1={-150 + i * 28} y1={-22} x2={-150 + i * 28} y2={-8} stroke="rgba(255,255,255,0.7)" strokeWidth={2} />)}
      </g>
      {/* right half */}
      <g transform={`translate(${split * 30} ${split * 14}) rotate(${split * 10})`}>
        <rect x={0} y={-22} width={200} height={44} rx={22} fill="url(#glass)" stroke="rgba(255,255,255,0.7)" strokeWidth={3} />
        {!broke && <rect x={0} y={-8} width={Math.max(0, 180 * fill * 1.4 - 180)} height={16} rx={8} fill="url(#hgG)" />}
        {Array.from({ length: 6 }, (_, i) => <line key={i} x1={20 + i * 28} y1={-22} x2={20 + i * 28} y2={-8} stroke="rgba(255,255,255,0.7)" strokeWidth={2} />)}
      </g>
      {broke && <path d="M-6 -30 L4 -8 L-4 6 L6 30" fill="none" stroke="white" strokeWidth={3} opacity={1 - split} />}
      {broke &&
        drops.map(([x, y, r], i) => {
          const p = interpolate(c, [2 + i * 2, 14 + i * 2], [0, 1], { ...clamp, easing: Easing.out(Easing.bounce) });
          return <Drop key={i} x={x * p} y={-0 + y * p} r={r * Math.min(1, p * 1.5)} o={p > 0 ? 1 : 0} />;
        })}
    </svg>
  );
};
const HgCard = () => (
  <Card a={3.12} b={10.9} h={640} tag="Simob · Hg">
    {(t) => {
      const r = (x: number) => s(x) - s(3.12);
      const tile = pop(t, 3);
      return (
        <>
          <div style={{ position: "absolute", left: 44, top: 86, width: 200, height: 220, borderRadius: 22, background: "linear-gradient(160deg,#e9eef6,#aab4c4)", color: NAVY, transform: `scale(${tile}) rotate(${(1 - Math.min(tile, 1)) * -8}deg)`, boxShadow: "0 14px 30px rgba(0,0,0,0.4)" }}>
            <div style={{ position: "absolute", left: 18, top: 12, fontSize: 30, fontWeight: 800 }}>80</div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 46, textAlign: "center", fontSize: 108, fontWeight: 900, lineHeight: 1 }}>Hg</div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center", fontSize: 30, fontWeight: 800 }}>{N("Simob")}</div>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, textAlign: "center", fontSize: 20, fontWeight: 600 }}>200,59</div>
          </div>
          <div style={{ position: "absolute", left: 280, top: 96, right: 30 }}>
            <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.1, opacity: interpolate(t, [8, 16], [0, 1], clamp) }}>{N("Suyuq metall")}</div>
            <div style={{ fontSize: 28, fontWeight: 500, color: SILVER, marginTop: 8, opacity: interpolate(t, [14, 22], [0, 1], clamp) }}>{N("xona haroratida suyuq holda bo'ladi")}</div>
            <div style={{ display: "flex", gap: 10, marginTop: 18, opacity: interpolate(t, [r(7.2), r(7.6)], [0, 1], clamp) }}>
              <div style={{ ...MONO, fontSize: 20, fontWeight: 800, background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.3)", borderRadius: 10, padding: "8px 14px" }}>{N("Termometrda")}</div>
            </div>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 150, display: "flex", justifyContent: "center", transform: "scale(1.45)", transformOrigin: "50% 0%" }}>
            <Thermo t={t} crackAt={r(9.4)} />
          </div>
        </>
      );
    }}
  </Card>
);

// ── 2. broom & vacuum — NO ───────────────────────────────────────────────────
const XMark: React.FC<{ t: number; at: number; size: number }> = ({ t, at, size }) => {
  const p1 = interpolate(t, [at, at + 5], [0, 1], { ...clamp, easing: EASE });
  const p2 = interpolate(t, [at + 3, at + 8], [0, 1], { ...clamp, easing: EASE });
  const sc = pop(t, at);
  if (t < at) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%,-50%) scale(${0.8 + 0.2 * Math.min(sc, 1.2)})`, overflow: "visible" }}>
      <circle cx={50} cy={50} r={44} fill="none" stroke={NO} strokeWidth={8} opacity={p1} />
      <line x1={22} y1={22} x2={22 + 56 * p1} y2={22 + 56 * p1} stroke={NO} strokeWidth={10} strokeLinecap="round" />
      <line x1={78} y1={22} x2={78 - 56 * p2} y2={22 + 56 * p2} stroke={NO} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};
const Tile: React.FC<{ t: number; at: number; src: string; label: string; xAt: number; rot: number }> = ({ t, at, src, label, xAt, rot }) => {
  const p = pop(t, at);
  const shake = t > xAt && t < xAt + 10 ? Math.sin((t - xAt) * 2.2) * (1 - (t - xAt) / 10) * 8 : 0;
  return (
    <div style={{ position: "relative", width: 420, height: 400, transform: `scale(${p}) rotate(${(1 - Math.min(p, 1)) * rot + shake * 0.3}deg) translateX(${shake}px)`, opacity: Math.min(1, p * 2) }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 26, background: "white", boxShadow: "0 16px 36px rgba(0,0,0,0.35)" }} />
      <Img src={F(src)} style={{ position: "absolute", left: 30, top: 24, width: 360, height: 300, objectFit: "contain", filter: t > xAt ? "grayscale(0.6)" : undefined }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", fontSize: 32, fontWeight: 900, color: NAVY }}>{N(label)}</div>
      <XMark t={t} at={xAt} size={280} />
    </div>
  );
};
const NoCard = () => (
  <Card a={14.54} b={20.6} h={640} tag="Mumkin emas">
    {(t) => {
      const r = (x: number) => s(x) - s(14.54);
      const head = interpolate(t, [r(17.0), r(17.4)], [0, 1], { ...clamp, easing: EASE });
      return (
        <>
          <div style={{ position: "absolute", left: 40, right: 40, top: 86, display: "flex", justifyContent: "space-between" }}>
            <Tile t={t} at={r(15.1)} src="vacuum.png" label="Changyutgich" xAt={r(17.2)} rot={-8} />
            <Tile t={t} at={r(16.2)} src="broom.png" label="Supurgi" xAt={r(17.4)} rot={8} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 520, textAlign: "center", fontSize: 50, fontWeight: 900, letterSpacing: 1, opacity: head, transform: `translateY(${(1 - head) * 20}px)` }}>
            {N("Simobni ")}<span style={{ color: NO }}>{N("supurmang, so'rmang!")}</span>
          </div>
        </>
      );
    }}
  </Card>
);

// ── 3. why: evaporates; vacuum makes it worse ────────────────────────────────
const VaporCard = () => (
  <Card a={20.64} b={29.15} h={640} tag="Nega?">
    {(t) => {
      const r = (x: number) => s(x) - s(20.64);
      const split = interpolate(t, [r(27.1), r(28.6)], [0, 1], { ...clamp, easing: EASE });
      const vac = pop(t, r(25.95));
      const W = 980;
      const vapN = Math.round(14 + split * 40);
      return (
        <>
          <div style={{ position: "absolute", left: 44, top: 78, right: 40 }}>
            <div style={{ fontSize: 46, fontWeight: 900, opacity: interpolate(t, [4, 12], [0, 1], clamp) }}>{N("Bug'lanadigan metall")}</div>
            <div style={{ fontSize: 30, fontWeight: 500, color: SILVER, marginTop: 6, opacity: interpolate(t, [r(23.2), r(23.6)], [0, 1], clamp) }}>
              {N("Tez bug'lanadi va ")}<b style={{ color: "white" }}>{N("havoga tarqaladi")}</b>
            </div>
          </div>
          <svg width={W} height={460} style={{ position: "absolute", left: 0, top: 180 }}>
            <HgDefs />
            {/* floor */}
            <rect x={0} y={380} width={W} height={80} fill="rgba(255,255,255,0.06)" />
            {/* drops: few big → many small */}
            {Array.from({ length: 22 }, (_, i) => {
              const big = i < 5;
              const x0 = 300 + (i % 5) * 70, x1 = 140 + ((i * 97) % 700);
              const x = big ? x0 + (x1 - x0) * split : x1;
              const rr = big ? 22 - split * 12 : 6 + (i % 3) * 2;
              const o = big ? 1 : split;
              return <Drop key={i} x={x} y={360} r={rr} o={o} />;
            })}
            {/* vapour */}
            {Array.from({ length: vapN }, (_, i) => {
              const ph = ((t * (0.7 + (i % 5) * 0.12) + i * 23) % 120) / 120;
              const x = 160 + ((i * 131) % 660) + Math.sin(t / 10 + i) * 18;
              const y = 340 - ph * 300;
              const o = interpolate(t, [r(21.0), r(21.6)], [0, 1], clamp) * Math.sin(ph * Math.PI) * 0.75;
              return <circle key={i} cx={x} cy={y} r={10 + ph * 26} fill="rgba(200,215,235,0.35)" opacity={o} style={{ filter: "blur(6px)" }} />;
            })}
          </svg>
          {/* vacuum mini */}
          <div style={{ position: "absolute", right: 40, top: 230, width: 230, height: 230, borderRadius: 24, background: "white", transform: `scale(${vac})`, opacity: Math.min(1, vac * 2), boxShadow: "0 12px 28px rgba(0,0,0,0.35)" }}>
            <Img src={F("vacuum.png")} style={{ position: "absolute", left: 18, top: 14, width: 194, height: 200, objectFit: "contain" }} />
          </div>
          <div style={{ position: "absolute", left: 44, right: 300, top: 250, fontSize: 32, fontWeight: 800, lineHeight: 1.25, opacity: interpolate(t, [r(27.0), r(27.4)], [0, 1], clamp) }}>
            <span style={{ color: NO }}>{N("Changyutgich")}</span>
            {N(" bug'ni ko'paytiradi va maydalab tarqatadi")}
          </div>
        </>
      );
    }}
  </Card>
);

// ── 4. what to do: 5 steps ───────────────────────────────────────────────────
export const Ico: React.FC<{ k: number }> = ({ k }) => {
  const st = { fill: "none", stroke: "white", strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={64} height={64} viewBox="0 0 64 64">
      {k === 0 && (<><rect x={30} y={8} width={26} height={48} rx={3} {...st} /><circle cx={50} cy={34} r={2} fill="white" /><circle cx={16} cy={18} r={6} {...st} /><path d="M16 26 V44 M8 32 H24 M16 44 L10 56 M16 44 L22 56" {...st} /></>)}
      {k === 1 && (<><rect x={8} y={8} width={48} height={48} rx={3} {...st} /><path d="M32 8 V56 M8 32 H56" {...st} /><path d="M40 20 q6 -4 12 0 M40 28 q6 -4 12 0" {...st} /></>)}
      {k === 2 && (<><path d="M14 30 V14 q0 -4 4 -4 q4 0 4 4 V28 M22 26 V10 q0 -4 4 -4 q4 0 4 4 V26 M30 26 V12 q0 -4 4 -4 q4 0 4 4 V30 M38 30 V20 q0 -4 4 -4 q4 0 4 4 V38 q0 14 -14 16 H28 q-10 0 -14 -10 Z" {...st} /></>)}
      {k === 3 && (<><path d="M6 20 H40 V46 H6 Z M40 28 H52 L58 36 V46 H40" {...st} /><circle cx={16} cy={48} r={5} {...st} /><circle cx={48} cy={48} r={5} {...st} /><path d="M18 26 l5 8 h-10 Z" {...st} /></>)}
      {k === 4 && (<><path d="M18 8 l8 12 -6 6 q6 12 18 18 l6 -6 12 8 -6 10 q-30 0 -42 -38 Z" {...st} /></>)}
    </svg>
  );
};
export const STEPS: [number, string, string][] = [
  [29.7, "Bolalarni xonadan chiqaring", "hammani singan joydan uzoqlashtiring"],
  [34.5, "Derazalarni oching", "bug' tashqariga chiqib ketsin"],
  [38.4, "Donachalarni karton bilan yig'ing", "qo'lqop kiyib, qog'oz yoki karton yordamida"],
  [43.8, "Maxsus tashkilotga topshiring", "zaharli chiqindilarni olib ketadigan xizmat"],
  [50.12, "Gilamga tushsa — mutaxassis chaqiring", "maxsus xizmat tozalab beradi"],
];
const StepsCard = () => (
  <Card a={29.22} b={55.1} h={700} tag="Nima qilish kerak?">
    {(t) => {
      let cur = 0;
      STEPS.forEach(([a], i) => {
        if (t >= s(a) - s(29.22)) cur = i;
      });
      return (
        <div style={{ position: "absolute", left: 34, right: 34, top: 82, display: "flex", flexDirection: "column", gap: 10 }}>
          {STEPS.map(([a, title, sub], i) => {
            const at = s(a) - s(29.22);
            const p = pop(t, at);
            const active = i === cur;
            const done = i < cur;
            return (
              <div key={i} style={{ position: "relative", display: "flex", alignItems: "center", gap: 20, height: active ? 150 : 100, borderRadius: 20, padding: "0 22px", background: active ? "rgba(127,182,255,0.18)" : "rgba(255,255,255,0.05)", border: `1.5px solid ${active ? "rgba(127,182,255,0.7)" : "rgba(255,255,255,0.1)"}`, opacity: p > 0 ? Math.min(1, p * 2) * (active ? 1 : 0.8) : 0.18, transform: `translateX(${(1 - Math.min(p, 1)) * 60}px)` }}>
                <div style={{ width: 78, height: 78, borderRadius: 18, flex: "none", display: "flex", alignItems: "center", justifyContent: "center", background: done ? OK : active ? "#2f63d8" : "rgba(255,255,255,0.1)" }}>
                  {done ? (
                    <svg width={44} height={44} viewBox="0 0 24 24"><path d="M5 12 l5 5 L20 7" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg>
                  ) : (
                    <Ico k={i} />
                  )}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: active ? 38 : 30, fontWeight: 900, lineHeight: 1.1 }}>
                    <span style={{ color: SKY, marginRight: 10 }}>{i + 1}.</span>
                    {N(title)}
                  </div>
                  {active && <div style={{ fontSize: 26, fontWeight: 500, color: SILVER, marginTop: 6, opacity: interpolate(t, [at + 6, at + 14], [0, 1], clamp) }}>{N(sub)}</div>}
                </div>
              </div>
            );
          })}
        </div>
      );
    }}
  </Card>
);

const PUNCH: [number, number][] = [[3.12, 1.0], [4.86, 1.1], [11.04, 1.0], [12.74, 1.14], [13.6, 1.05], [14.54, 1.0], [20.64, 1.1], [25.92, 1.03], [29.22, 1.0], [34.5, 1.09], [38.36, 1.0], [43.76, 1.08], [50.12, 1.0], [55.16, 1.12]];
const SECTIONS: [number, string][] = [[3.12, "Simob"], [14.54, "Mumkin emas"], [20.64, "Nega?"], [29.22, "Nima qilish kerak"]];
/** soft light-wipe between sections */
const SectionFx = () => {
  const f = useCurrentFrame();
  let o = 0, x = 0;
  SECTIONS.slice(1).forEach(([t0]) => {
    const d = f - s(t0);
    if (d >= -2 && d < 10) {
      o = Math.max(o, interpolate(d, [-2, 1, 10], [0, 0.45, 0], clamp));
      x = interpolate(d, [-2, 10], [-40, 140], clamp);
    }
  });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: `linear-gradient(105deg, rgba(255,255,255,0) ${x - 40}%, rgba(200,225,255,0.95) ${x}%, rgba(255,255,255,0) ${x + 40}%)`, opacity: o, mixBlendMode: "screen" }} />;
};
/** top bar: topic + section progress */
const TopBar = () => {
  const f = useCurrentFrame();
  const cut = React.useContext(CutStart);
  const inP = interpolate(f, [Math.max(s(3.2), cut), Math.max(s(3.7), cut + 15)], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [SIMOB58_DURATION - 160, SIMOB58_DURATION - 150], [1, 0], clamp);
  let cur = 0;
  SECTIONS.forEach(([t0], i) => {
    if (f >= s(t0)) cur = i;
  });
  return (
    <div style={{ position: "absolute", top: 70, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: inP * out, transform: `translateY(${(1 - inP) * -30}px)`, fontFamily: INTER }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: "rgba(11,21,48,0.88)", borderRadius: 40, padding: "10px 22px 10px 10px", boxShadow: "0 10px 30px rgba(0,0,0,0.3)" }}>
        <div style={{ background: NO, color: "white", borderRadius: 30, padding: "6px 14px", fontWeight: 900, fontSize: 20, letterSpacing: 2 }}>{N("XAVFSIZLIK")}</div>
        <div style={{ color: "white", fontWeight: 700, fontSize: 24 }}>{N(SECTIONS[cur][1])}</div>
        <div style={{ display: "flex", gap: 6, marginLeft: 4 }}>
          {SECTIONS.map((_, i) => <div key={i} style={{ width: i === cur ? 24 : 10, height: 10, borderRadius: 5, background: i <= cur ? SKY : "rgba(255,255,255,0.25)" }} />)}
        </div>
      </div>
    </div>
  );
};
/** "Xavotir yo'q" reassurance chip + question */
const Calm = () => {
  const f = useCurrentFrame();
  const a = s(12.74), b = s(14.45);
  if (f < a || f >= b) return null;
  const t = f - a;
  const p = pop(t, 0);
  const q = interpolate(t, [s(13.6) - a, s(13.6) - a + 8], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [b - 6, b], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1300, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, opacity: out, fontFamily: INTER }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, background: OK, color: "white", borderRadius: 20, padding: "14px 30px", fontWeight: 900, fontSize: 48, transform: `scale(${p})`, boxShadow: "0 16px 40px rgba(63,207,142,0.35)" }}>
        <svg width={46} height={46} viewBox="0 0 24 24"><path d="M5 12 l5 5 L20 7" fill="none" stroke="white" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" /></svg>
        {N("Xavotir yo'q")}
      </div>
      <div style={{ fontSize: 56, fontWeight: 900, color: "white", textShadow: "0 4px 20px rgba(0,0,0,0.7)", opacity: q, transform: `translateY(${(1 - q) * 20}px)` }}>{N("Unda nima qilish kerak?")}</div>
    </div>
  );
};

// ── plate: B&W hook → colour ─────────────────────────────────────────────────
const Plate: React.FC<{ noHook?: boolean }> = ({ noHook }) => {
  const f = useCurrentFrame();
  const bw = noHook ? 0 : interpolate(f, [s(HOOK) - 3, s(HOOK) + 3], [1, 0], clamp);
  let z = f < s(HOOK) && !noHook ? interpolate(f, [0, s(HOOK)], [1.08, 1.02], clamp) : interpolate(f, [s(HOOK), SIMOB58_DURATION], [1.0, 1.04], clamp);
  if (noHook) {
    // punch-ins on phrase starts (alternating framing, quick ease)
    let k = 1;
    PUNCH.forEach(([t0, v], i) => {
      const prev = i ? PUNCH[i - 1][1] : 1;
      if (f >= s(t0)) k = interpolate(f, [s(t0), s(t0) + 5], [prev, v], { ...clamp, easing: EASE });
    });
    z *= k;
  }
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 520px", filter: bw > 0 ? `grayscale(${bw}) contrast(${1 + 0.15 * bw})` : undefined }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};
const HookFx = () => {
  const f = useCurrentFrame();
  if (f > s(HOOK) + 8) return null;
  const bw = interpolate(f, [s(HOOK) - 3, s(HOOK) + 3], [1, 0], clamp);
  const flash = interpolate(f, [s(HOOK) - 1, s(HOOK) + 1, s(HOOK) + 8], [0, 0.55, 0], clamp);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.7))", opacity: bw }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.75), rgba(0,0,0,0) 45%)", opacity: bw }} />
      <AbsoluteFill style={{ background: "white", opacity: flash }} />
    </>
  );
};

const CH: [number, number, string][] = [
  [11.04, 12.6, "Shahardan ko'chib ketishga shoshilmang."],
  [12.74, 13.55, "Xavotir yo'q."],
  [13.6, 14.5, "Unda nima qilish kerak?"],
  [55.16, 57.75, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang."],
  [57.78, 59.16, "Keyingi saboqlarda ko'rishguncha!"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

export const Simob58: React.FC<{ noHook?: boolean; cut?: number }> = ({ noHook, cut = 0 }) => (
  <CutStart.Provider value={cut}>
  <Compact.Provider value={!!noHook}>
  <AbsoluteFill style={{ background: "black" }}>
    <Plate noHook={noHook} />
    {!noHook && <HookFx />}
    {!noHook && <Hook />}
    {noHook && <SectionFx />}
    <HgCard />
    <NoCard />
    <VaporCard />
    <StepsCard />
    <DoskaSub dur={SIMOB58_DURATION} top={1330} />
    {noHook && <Calm />}
    {noHook && <TopBar />}
    <StyleCaptions phrases={noHook ? PHRASES.filter((p) => p.from < s(12.7) || p.from > s(15)) : PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
  </Compact.Provider>
  </CutStart.Provider>
);
