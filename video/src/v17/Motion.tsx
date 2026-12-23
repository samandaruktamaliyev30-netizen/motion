import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { AdcGlass } from "../v11/Scenes";
import { at, FULL, LOW, M, VO } from "./timeline";

/* Light "app UI" look (after the reference): white glass cards, violet accents, typing, counters, clicks. No red. */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EO = Easing.bezier(0.2, 0.9, 0.2, 1);
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: EO });
const sp = (f: number, d = 0, damping = 15, stiffness = 170) => spring({ frame: f - d, fps: 30, config: { damping, stiffness, mass: 0.7 } });
const rel = (sec: number, base: { from: number }) => at(sec) - base.from;
const F = (p: string) => staticFile(`v17/${p}`);

const INK = "#17162B";
const MUTED = "#6B6A85";
const VIOLET = "#6C4DF6";
const VIOLET2 = "#A78BFA";
const AMBER = "#F59E0B";
const GREEN = "#22C55E";
const TG = "#2AABEE";

const card: React.CSSProperties = {
  position: "relative",
  background: "rgba(255,255,255,0.95)",
  border: "1.5px solid rgba(255,255,255,0.9)",
  borderRadius: 32,
  boxShadow: "0 28px 70px rgba(38,28,92,0.28), 0 2px 0 rgba(255,255,255,0.6) inset",
  overflow: "hidden",
};
const T: React.FC<{ s: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, w = 600, c = INK, children, style }) => (
  <span style={{ fontFamily: INTER, fontWeight: w, fontSize: s, color: c, letterSpacing: -s * 0.02, lineHeight: 1.15, ...style }}>{children}</span>
);
const Icon: React.FC<{ size: number; c?: string; w?: number; children: React.ReactNode }> = ({ size, c = VIOLET, w = 2, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const Check: React.FC<{ p: number; size?: number; c?: string }> = ({ p, size = 44, c = GREEN }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: c, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${p})`, boxShadow: `0 6px 16px ${c}55` }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" strokeDasharray={24} strokeDashoffset={24 * (1 - p)} />
    </svg>
  </div>
);
const Pill: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 22px", borderRadius: 40, background: "rgba(255,255,255,0.9)", boxShadow: "0 8px 24px rgba(38,28,92,0.15)", ...style }}>{children}</div>
);
const Cursor: React.FC<{ x: number; y: number; press?: boolean; o?: number }> = ({ x, y, press, o = 1 }) => (
  <svg width={64} height={64} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: y, opacity: o, transform: `scale(${press ? 0.85 : 1})`, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.3))" }}>
    <path d="M4 2l16 9.5-7 1.5 4 7.5-3 1.5-4-7.5-5 5z" fill={INK} stroke="white" strokeWidth={1.4} strokeLinejoin="round" />
  </svg>
);
/** soft lilac/pink app background with drifting blobs */
const LightBg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(170deg, #F6F3FF 0%, #EEE8FF 45%, #FCE9F4 100%)" }}>
    <div style={{ position: "absolute", width: 760, height: 760, borderRadius: 380, left: -200 + Math.sin(f / 40) * 40, top: 1150, background: "radial-gradient(circle, rgba(240,150,200,0.55), transparent 65%)", filter: "blur(20px)" }} />
    <div style={{ position: "absolute", width: 700, height: 700, borderRadius: 350, right: -220, top: 180 + Math.cos(f / 50) * 40, background: "radial-gradient(circle, rgba(167,139,250,0.5), transparent 65%)", filter: "blur(20px)" }} />
  </AbsoluteFill>
);
const DeepBg: React.FC<{ f: number }> = ({ f }) => (
  <AbsoluteFill style={{ background: "linear-gradient(170deg, #120E33 0%, #1F1757 55%, #2A1E73 100%)" }}>
    <div style={{ position: "absolute", width: 800, height: 800, borderRadius: 400, left: -250, top: 1100 + Math.sin(f / 30) * 30, background: "radial-gradient(circle, rgba(108,77,246,0.55), transparent 65%)", filter: "blur(30px)" }} />
    <div style={{ position: "absolute", width: 700, height: 700, borderRadius: 350, right: -250, top: 250, background: "radial-gradient(circle, rgba(236,120,190,0.35), transparent 65%)", filter: "blur(30px)" }} />
  </AbsoluteFill>
);
const Clip: React.FC<{ src: string; dur: number; zoom?: [number, number]; rate?: number }> = ({ src, dur, zoom = [1.04, 1.12], rate = 1 }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], zoom, cl);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})` }}>
      <OffthreadVideo src={F(src)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};
const Low: React.FC<{ children: React.ReactNode; top?: number; style?: React.CSSProperties }> = ({ children, top = LOW, style }) => (
  <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);
/** row that grows open as it appears (so a card never shows empty space) */
const Grow: React.FC<{ p: number; h: number; children: React.ReactNode }> = ({ p, h, children }) => (
  <div style={{ height: h * Math.min(1, Math.max(0, p)), overflow: "hidden" }}>{children}</div>
);
const typed = (text: string, f: number, a: number, b: number) => {
  const n = Math.round(interpolate(f, [a, b], [0, text.length], cl));
  return text.slice(0, n);
};
const Caret: React.FC<{ f: number; h?: number }> = ({ f, h = 52 }) => <span style={{ display: "inline-block", width: 3, height: h, marginLeft: 4, background: VIOLET, opacity: Math.floor(f / 8) % 2 ? 0 : 1, verticalAlign: "middle" }} />;

/* ───────── 0. Hook (below the chin): the renovation budget drains ───────── */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const s = sp(f, 0, 14);
  const drain = interpolate(f, [26, 80], [1, 0.12], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const pct = Math.round(drain * 100);
  const warn = interpolate(drain, [0.25, 0.5], [1, 0], cl);
  const q = sp(f, at(1.9), 11, 200);
  const out = 1 - k(f, 98, 104);
  const barC = warn > 0.5 ? AMBER : VIOLET;
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ ...card, width: 860, padding: "30px 38px 34px", transform: `translateY(${(1 - s) * 90}px) scale(${0.92 + 0.08 * s})` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 58, height: 58, borderRadius: 18, background: "#F1EDFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon size={34}><rect x="2.5" y="6" width="19" height="14" rx="3" /><path d="M2.5 10h19M16 15h2" /><path d="M5 6l9-3.5 2 3.5" /></Icon>
            </div>
            <T s={36} w={700}>{N("Remont byudjeti")}</T>
          </div>
          <T s={44} w={800} c={barC}>{pct}%</T>
        </div>
        <div style={{ marginTop: 24, height: 22, borderRadius: 11, background: "#EEECF6", overflow: "hidden" }}>
          <div style={{ width: `${drain * 100}%`, height: "100%", borderRadius: 11, background: warn > 0.5 ? `linear-gradient(90deg, ${AMBER}, #FBBF24)` : `linear-gradient(90deg, ${VIOLET}, ${VIOLET2})` }} />
        </div>
        <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 12, opacity: Math.min(1, q * 1.4), transform: `translateY(${(1 - q) * 20}px)` }}>
          <Icon size={34} c={AMBER} w={2.2}><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18v.5" /></Icon>
          <T s={38} w={700}>{N("Oxirigacha yetadimi?")}</T>
        </div>
      </div>
    </Low>
  );
};

/* ───────── 1. Search (full): "Remontga qancha pul ketadi?" → only a rough estimate ───────── */
export const Search: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.search;
  const q = "Remontga qancha pul ketadi?";
  const t0 = 12;
  const t1 = rel(5.6, R);
  const click = rel(5.9, R);
  const res = rel(6.25, R);
  const bar = sp(f, 0, 15);
  const cur = interpolate(f, [t1 - 6, click], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const press = f >= click && f < click + 5;
  const rs = sp(f, res, 14);
  const shimmer = ((f - res) * 3) % 140;
  const rows = ["Materiallar", "Ishlar", "Mebel"];
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k(f, 2, 12) }}>
        <Pill><Icon size={28}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></Icon><T s={28} w={600} c={MUTED}>{N("Qidiruv")}</T></Pill>
      </div>
      <div style={{ position: "absolute", top: 620, left: 70, right: 70 }}>
        <div style={{ ...card, padding: "34px 36px 28px", transform: `translateY(${(1 - bar) * 60}px) scale(${0.94 + 0.06 * bar})`, opacity: bar, border: `2px solid ${f > t0 ? "rgba(108,77,246,0.45)" : "rgba(255,255,255,0.9)"}` }}>
          <div style={{ minHeight: 120 }}>
            <T s={54} w={700}>{N(typed(q, f, t0, t1))}</T>
            {f < click && <Caret f={f} h={54} />}
          </div>
          <div style={{ marginTop: 18, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Pill style={{ boxShadow: "none", background: "#F3F0FF", padding: "8px 18px" }}><T s={24} w={600} c={VIOLET}>{N("Hisoblash")}</T></Pill>
            <div style={{ width: 70, height: 70, borderRadius: 35, background: f >= t1 ? VIOLET : "#D9D4F5", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${press ? 0.88 : 1})` }}>
              <Icon size={34} c="white" w={2.6}><path d="M12 19V5M5 12l7-7 7 7" /></Icon>
            </div>
          </div>
        </div>
        <Cursor x={interpolate(cur, [0, 1], [560, 860])} y={interpolate(cur, [0, 1], [420, 250])} press={press} o={k(f, t1 - 8, t1 - 2) * (1 - k(f, res + 10, res + 16))} />
        <div style={{ ...card, marginTop: 30, padding: "28px 36px", opacity: Math.min(1, rs * 1.5), transform: `translateY(${(1 - rs) * 80}px)` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <T s={36} w={700}>{N("Taxminiy hisob")}</T>
            <Pill style={{ boxShadow: "none", background: "#FFF4E0", padding: "8px 18px" }}><T s={24} w={700} c={AMBER}>≈ {N("taxminan")}</T></Pill>
          </div>
          {rows.map((r, i) => {
            const p = sp(f, res + 6 + i * 4, 15);
            return (
              <div key={i} style={{ marginTop: 22, display: "flex", alignItems: "center", justifyContent: "space-between", opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
                <T s={32} w={500} c={MUTED}>{N(r)}</T>
                <div style={{ position: "relative", width: 280, height: 26, borderRadius: 13, background: "#ECEAF4", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shimmer - 40}%`, width: "40%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)" }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 2. Risks (below the chin): what pushes the costs up ───────── */
export const Xavf: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const R = M.xavf;
  const s = sp(f, 0, 14);
  const rows: [number, string][] = [
    [8.94, "Kutilmagan ishlar"],
    [9.92, "Noto‘g‘ri loyiha"],
    [11.14, "Hisob-kitob xatosi"],
  ];
  const up = sp(f, rel(12.0, R), 12);
  const arrow = k(f, rel(12.0, R), rel(12.0, R) + 18);
  const out = 1 - k(f, dur - 6, dur);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ ...card, width: 860, padding: "26px 36px 28px", transform: `translateY(${(1 - s) * 80}px) scale(${0.92 + 0.08 * s})` }}>
        <T s={30} w={600} c={MUTED}>{N("Ish boshlangach…")}</T>
        {rows.map(([t, label], i) => {
          const p = sp(f, rel(t, R), 13);
          return (
            <Grow key={i} p={p} h={70}>
            <div style={{ marginTop: 18, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 60}px)` }}>
              <div style={{ width: 52, height: 52, borderRadius: 16, background: "#FFF4E0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={30} c={AMBER} w={2.4}><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18v.5" /></Icon>
              </div>
              <T s={40} w={700}>{N(label)}</T>
            </div>
            </Grow>
          );
        })}
        <Grow p={up} h={118}>
        <div style={{ marginTop: 22, padding: "18px 22px", borderRadius: 22, background: "linear-gradient(90deg, #FFF4E0, #FFFBF2)", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: up, transform: `scale(${0.9 + 0.1 * up})` }}>
          <T s={40} w={800}>{N("Xarajatlar oshadi")}</T>
          <svg width={110} height={60} viewBox="0 0 110 60" fill="none" stroke={AMBER} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 52 L35 36 L55 44 L100 10" strokeDasharray={130} strokeDashoffset={130 * (1 - arrow)} />
            <path d="M80 10 H100 V30" opacity={arrow > 0.9 ? 1 : 0} />
          </svg>
        </div>
        </Grow>
      </div>
    </Low>
  );
};

/* ───────── 3. Voice-over block (full): B-roll + UI cards ───────── */
const XF = 8;
const BRoll: React.FC<{ src: string; from: number; to: number; rate?: number; first?: boolean }> = ({ src, from, to, rate, first }) => {
  const len = to - from + XF;
  return (
    <Sequence from={from} durationInFrames={len} layout="none">
      <FadeIn first={first}>
        <Clip src={src} dur={len} rate={rate} />
      </FadeIn>
    </Sequence>
  );
};
const FadeIn: React.FC<{ first?: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const f = useCurrentFrame();
  const o = first ? 1 : interpolate(f, [0, XF], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
const Shade: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,16,50,0.05) 35%, rgba(20,16,50,0.55) 100%)" }} />;

/** One checklist that grows while the B-roll changes behind it (muddatlar → materiallar → mebel → elektr). */
const Plan: React.FC = () => {
  const f = useCurrentFrame();
  const base = { from: VO.muddat.from - FULL.vo.from };
  const R0 = VO.muddat.from;
  const r0 = (sec: number) => at(sec) - R0 + base.from;
  const items: [number, string, React.ReactNode][] = [
    [13.92, "Muddatlar", <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>],
    [15.22, "Materiallar hajmi", <><path d="M3 7l9-4 9 4-9 4z" /><path d="M3 7v10l9 4 9-4V7M12 11v10" /></>],
    [16.88, "Mebel joylashuvi", <><path d="M4 12V8a3 3 0 013-3h10a3 3 0 013 3v4" /><path d="M2 13a2 2 0 014 0v2h12v-2a2 2 0 014 0v5H2z" /><path d="M5 18v2M19 18v2" /></>],
    [19.22, "Elektr va yoritish", <><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 00-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0012 3z" /></>],
  ];
  const s = sp(f, base.from, 14);
  const end = VO.elektr.to - FULL.vo.from;
  const out = 1 - k(f, end - 6, end);
  return (
    <div style={{ position: "absolute", top: 1020, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(out, s) }}>
      <div style={{ ...card, width: 860, padding: "26px 34px 20px", transform: `translateY(${(1 - s) * 80}px)` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <T s={38} w={800}>{N("Remont rejasi")}</T>
          <Pill style={{ boxShadow: "none", background: "#F3F0FF", padding: "6px 16px" }}><T s={22} w={700} c={VIOLET}>{N("oldindan")}</T></Pill>
        </div>
        {items.map(([t, label, ic], i) => {
          const p = sp(f, r0(t), 14);
          const c = sp(f, r0(t) + 8, 12, 200);
          const now = f >= r0(t) && (i === items.length - 1 || f < r0(items[i + 1][0]));
          return (
            <Grow key={i} p={p} h={98}>
            <div style={{ marginTop: 14, padding: "14px 18px", borderRadius: 20, background: now ? "#F5F2FF" : "transparent", display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4) * (p > 0.01 ? 1 : 0), transform: `translateY(${(1 - p) * 24}px)` }}>
              <div style={{ width: 56, height: 56, borderRadius: 18, background: "#EFEAFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Icon size={32}>{ic}</Icon>
              </div>
              <T s={40} w={700} style={{ flex: 1 }}>{N(label)}</T>
              <Check p={c} />
            </div>
            </Grow>
          );
        })}
      </div>
    </div>
  );
};

/** Budget overflows when nothing is planned ahead (full, deep violet). */
const Ortiqcha: React.FC = () => {
  const f = useCurrentFrame();
  const R = VO.ortiqcha;
  const fill = interpolate(f, [6, rel(23.4, R)], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const over = interpolate(f, [rel(23.5, R), rel(24.6, R)], [0, 1], { ...cl, easing: EO });
  const shake = over > 0 && over < 1 ? Math.sin(f * 2.2) * 6 * (1 - over) : 0;
  const h = sp(f, 0, 14);
  const lbl = sp(f, rel(23.6, R), 12, 200);
  return (
    <AbsoluteFill>
      <DeepBg f={f} />
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: h, transform: `translateY(${(1 - h) * 40}px)` }}>
        <Pill style={{ background: "rgba(255,255,255,0.12)", boxShadow: "none" }}><T s={28} w={600} c="rgba(255,255,255,0.8)">{N("Oldindan hisoblanmasa")}</T></Pill>
        <T s={120} w={800} c="white" style={{ marginTop: 40, letterSpacing: -4 }}>{N("Byudjet")}</T>
      </div>
      <div style={{ position: "absolute", top: 900, left: 100, right: 100, transform: `translateX(${shake}px)` }}>
        <div style={{ position: "relative", height: 64, borderRadius: 32, background: "rgba(255,255,255,0.12)" }}>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, borderRadius: 32, background: `linear-gradient(90deg, ${VIOLET}, ${VIOLET2})` }} />
          <div style={{ position: "absolute", left: "100%", top: 0, bottom: 0, width: `${over * 34}%`, marginLeft: -32, borderRadius: 32, background: `linear-gradient(90deg, ${AMBER}, #FCD34D)`, boxShadow: over > 0 ? "0 0 40px rgba(245,158,11,0.6)" : undefined }} />
          <div style={{ position: "absolute", left: "100%", top: -24, bottom: -24, width: 4, marginLeft: -2, background: "rgba(255,255,255,0.7)", borderRadius: 2 }} />
        </div>
        <div style={{ marginTop: 22, display: "flex", justifyContent: "space-between" }}>
          <T s={30} w={600} c="rgba(255,255,255,0.6)">0</T>
          <T s={30} w={600} c="rgba(255,255,255,0.6)">{N("reja")}</T>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1130, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: lbl, transform: `scale(${0.8 + 0.2 * lbl})` }}>
        <div style={{ padding: "22px 40px", borderRadius: 30, background: "linear-gradient(90deg, #F59E0B, #FBBF24)", display: "flex", alignItems: "center", gap: 16, boxShadow: "0 20px 50px rgba(245,158,11,0.4)" }}>
          <Icon size={44} c={INK} w={2.6}><path d="M12 19V5M5 12l7-7 7 7" /></Icon>
          <T s={52} w={800}>{N("Ortiqcha xarajat")}</T>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** A.D.C team: gold glass logo + counters (7 years, 416 projects). */
const Jamoa: React.FC = () => {
  const f = useCurrentFrame();
  const c = sp(f, 18, 14);
  const n7 = Math.round(interpolate(f, [22, 50], [0, 7], { ...cl, easing: Easing.out(Easing.cubic) }));
  const n416 = Math.round(interpolate(f, [26, 70], [0, 416], { ...cl, easing: Easing.out(Easing.cubic) }));
  const line = k(f, 48, 64);
  return (
    <>
      <div style={{ position: "absolute", top: 640, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: "scale(0.62)", transformOrigin: "50% 50%" }}><AdcGlass f={f} /></div>
      </div>
      <div style={{ position: "absolute", top: 1020, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, c * 1.4) }}>
        <div style={{ ...card, width: 880, padding: "28px 34px", transform: `translateY(${(1 - c) * 80}px)` }}>
          <div style={{ display: "flex", gap: 24 }}>
            {[
              [String(n7), N("yillik tajriba")],
              [String(n416), N("ta loyiha")],
            ].map(([v, l], i) => (
              <div key={i} style={{ flex: 1, padding: "20px 24px", borderRadius: 24, background: i ? "linear-gradient(135deg, #6C4DF6, #9B7BFF)" : "#F3F0FF" }}>
                <T s={104} w={800} c={i ? "white" : VIOLET} style={{ letterSpacing: -4, lineHeight: 1 }}>{v}{i ? "+" : ""}</T>
                <div><T s={32} w={600} c={i ? "rgba(255,255,255,0.9)" : MUTED}>{l}</T></div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 22, opacity: line, transform: `translateY(${(1 - line) * 14}px)` }}>
            <T s={34} w={600} c={INK}>{N("Shu kungacha interyer dizayn xizmati")}</T>
          </div>
        </div>
      </div>
    </>
  );
};

/** Work order: 4 steps light up one after another. */
const Ketma: React.FC = () => {
  const f = useCurrentFrame();
  const steps = ["O‘lchov", "Dizayn", "Ta’mir", "Topshirish"];
  const s = sp(f, 2, 14);
  const prog = interpolate(f, [8, 56], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: 1080, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.4) }}>
      <div style={{ ...card, width: 900, padding: "28px 30px 30px", transform: `translateY(${(1 - s) * 80}px)` }}>
        <T s={38} w={800}>{N("Ishlar ketma-ketligi")}</T>
        <div style={{ position: "relative", marginTop: 30, display: "flex", justifyContent: "space-between" }}>
          <div style={{ position: "absolute", left: 80, right: 80, top: 30, height: 6, borderRadius: 3, background: "#ECEAF4" }}>
            <div style={{ width: `${prog * 100}%`, height: "100%", borderRadius: 3, background: `linear-gradient(90deg, ${VIOLET}, ${VIOLET2})` }} />
          </div>
          {steps.map((st, i) => {
            const on = prog >= i / 3 - 0.001;
            const p = sp(f, 8 + i * 16, 11, 220);
            return (
              <div key={i} style={{ position: "relative", width: 200, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <div style={{ width: 66, height: 66, borderRadius: 33, background: on ? VIOLET : "white", border: `3px solid ${on ? VIOLET : "#DAD6EA"}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${on ? 0.9 + 0.1 * p : 0.9})` }}>
                  <T s={30} w={800} c={on ? "white" : MUTED}>{i + 1}</T>
                </div>
                <T s={30} w={700} c={on ? INK : MUTED}>{N(st)}</T>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** Estimate sheet with ticks. */
const Smeta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = sp(f, 2, 14);
  const rows = ["Materiallar", "Ta’mirlash ishlari", "Mebel va jihozlar", "Elektr va yoritish"];
  const total = sp(f, 50, 12, 200);
  const out = 1 - k(f, dur - 8, dur);
  return (
    <div style={{ position: "absolute", top: 980, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.4, out) }}>
      <div style={{ ...card, width: 880, padding: "26px 34px 28px", transform: `translateY(${(1 - s) * 80}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Icon size={40}><path d="M6 2h9l5 5v15H6z" /><path d="M14 2v6h6M9 13h8M9 17h8" /></Icon>
          <T s={40} w={800}>{N("Loyiha smetasi")}</T>
        </div>
        {rows.map((r, i) => {
          const p = sp(f, 10 + i * 8, 14);
          return (
            <Grow key={i} p={p} h={76}>
            <div style={{ marginTop: 14, paddingBottom: 14, borderBottom: "1.5px dashed #E5E2F0", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
              <T s={34} w={600} c={MUTED}>{N(r)}</T>
              <Check p={sp(f, 16 + i * 8, 12, 200)} size={38} c={VIOLET} />
            </div>
            </Grow>
          );
        })}
        <Grow p={total} h={100}>
        <div style={{ marginTop: 18, padding: "16px 22px", borderRadius: 20, background: "#ECFDF3", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: total, transform: `scale(${0.9 + 0.1 * total})` }}>
          <T s={38} w={800}>{N("Jami: aniq hisob")}</T>
          <Check p={total} />
        </div>
        </Grow>
      </div>
    </div>
  );
};

export const VoiceOver: React.FC = () => {
  const f = useCurrentFrame();
  const B = FULL.vo.from;
  const o = (r: { from: number; to: number }) => ({ from: r.from - B, to: r.to - B });
  const len = FULL.vo.to - FULL.vo.from;
  const orq = o(VO.ortiqcha);
  return (
    <AbsoluteFill style={{ backgroundColor: "#120E33" }}>
      <BRoll src="b_remont.mp4" {...o({ from: B, to: VO.muddat.to })} first />
      <BRoll src="b_mebel.mp4" {...o(VO.mebel)} />
      <BRoll src="b_light.mp4" {...o(VO.elektr)} />
      <Sequence from={orq.from} durationInFrames={orq.to - orq.from + XF} layout="none">
        <FadeIn><Ortiqcha /></FadeIn>
      </Sequence>
      <BRoll src="t0173.mp4" from={o(VO.jamoa).from} to={o(VO.jamoa).from + 46} />
      <BRoll src="t0171.mp4" from={o(VO.jamoa).from + 46} to={o(VO.jamoa).to} />
      <BRoll src="b_tablet.mp4" {...o(VO.ketma)} />
      <BRoll src="b_plan.mp4" from={o(VO.smeta).from} to={len - XF} />
      {/* shade under the cards (not on the deep-violet scene) */}
      {(f < orq.from || f >= orq.to) && <Shade />}
      <Plan />
      <Sequence from={o(VO.jamoa).from} durationInFrames={o(VO.jamoa).to - o(VO.jamoa).from} layout="none"><Jamoa /></Sequence>
      <Sequence from={o(VO.ketma).from} durationInFrames={o(VO.ketma).to - o(VO.ketma).from} layout="none"><Ketma /></Sequence>
      <Sequence from={o(VO.smeta).from} durationInFrames={len - o(VO.smeta).from} layout="none"><Smeta dur={len - o(VO.smeta).from} /></Sequence>
    </AbsoluteFill>
  );
};

/* ───────── 4. Project-based renovation (full, light) ───────── */
export const Loyiha: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.plan;
  const title = "Loyiha asosida remont";
  const t0 = rel(36.9, R);
  const t1 = rel(38.2, R);
  const s = sp(f, 0, 14);
  const items: [number, string][] = [
    [38.86, "Ortiqcha xarajatlarsiz"],
    [39.4, "Aniq smeta"],
    [39.9, "Ishlar ketma-ketligi"],
  ];
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <div style={{ position: "absolute", top: 560, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k(f, 4, 14) }}>
        <Pill><div style={{ width: 14, height: 14, borderRadius: 7, background: VIOLET }} /><T s={28} w={700} c={VIOLET}>A.D.C</T></Pill>
      </div>
      <div style={{ position: "absolute", top: 660, left: 70, right: 70 }}>
        <div style={{ ...card, padding: "36px 40px 34px", transform: `translateY(${(1 - s) * 60}px) scale(${0.94 + 0.06 * s})`, opacity: s }}>
          <div style={{ minHeight: 84 }}>
            <T s={66} w={800} style={{ letterSpacing: -2 }}>{N(typed(title, f, t0, t1))}</T>
            {f < t1 + 10 && <Caret f={f} h={66} />}
          </div>
          {items.map(([t, l], i) => {
            const p = sp(f, rel(t, R), 13);
            return (
              <Grow key={i} p={p} h={78}>
              <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 50}px)` }}>
                <Check p={sp(f, rel(t, R) + 4, 12, 200)} size={52} />
                <T s={44} w={700}>{N(l)}</T>
              </div>
              </Grow>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 5. CTA (below the chin): arrow down + "Bepul konsultatsiya" button with a click ───────── */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const R = M.cta;
  const s = sp(f, 0, 14);
  const arrow = sp(f, rel(41.06, R), 10, 200);
  const click = rel(41.85, R);
  const cur = interpolate(f, [rel(41.2, R), click], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const press = f >= click && f < click + 5;
  const ring = interpolate(f, [click, click + 18], [0, 1], cl);
  const done = sp(f, click + 6, 12, 200);
  const bob = Math.sin(f / 5) * 8;
  const out = 1 - k(f, dur - 4, dur);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ position: "relative", transform: `translateY(${(1 - s) * 90}px) scale(${(0.9 + 0.1 * s) * (press ? 0.95 : 1)})` }}>
        <div style={{ position: "absolute", inset: -12 - 28 * ring, borderRadius: 70, border: `3px solid rgba(42,171,238,${0.8 * (1 - ring)})` }} />
        <div style={{ ...card, borderRadius: 60, padding: "28px 48px", display: "flex", alignItems: "center", gap: 20, background: `linear-gradient(135deg, ${TG}, #1E88E5)`, border: "1.5px solid rgba(255,255,255,0.5)" }}>
          {done > 0.05 ? (
            <Check p={done} size={56} c="rgba(255,255,255,0.25)" />
          ) : (
            <svg width={56} height={56} viewBox="0 0 24 24" fill="white"><path d="M21.5 4.5L2.9 11.7c-1 .4-1 1.8.1 2.1l4.6 1.4 1.8 5.6c.3.9 1.4 1.1 2 .4l2.6-2.6 4.6 3.4c.8.6 1.9.1 2.1-.8l3.2-15.2c.2-1.1-.9-2-2.4-1.5zM9.6 14.6l8.3-6.9-6.6 8.1-.3 3.2z" /></svg>
          )}
          <T s={50} w={800} c="white">{N("Bepul konsultatsiya")}</T>
        </div>
        <Cursor x={interpolate(cur, [0, 1], [760, 520])} y={interpolate(cur, [0, 1], [230, 70])} press={press} o={k(f, rel(41.2, R), rel(41.35, R))} />
      </div>
      <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 12, opacity: Math.min(1, arrow * 1.4), transform: `translateY(${bob * arrow}px)` }}>
        <Pill><T s={32} w={700} c={INK}>{N("Pastdagi tugmani bosing")}</T><Icon size={36} c={VIOLET} w={2.6}><path d="M12 5v14M5 12l7 7 7-7" /></Icon></Pill>
      </div>
    </Low>
  );
};
