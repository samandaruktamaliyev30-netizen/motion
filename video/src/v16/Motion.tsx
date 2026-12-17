import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { LOW } from "./timeline";

/* "Biznesni tez rivojlanmaslik sababi" — reference palette: warm cream paper, deep brown ink, orange accent. */
const CREAM = "#F5ECE1";
const PAPER = "#FBF6EF";
const BROWN = "#4A2E1C";
const INK = "#1D1410";
const ORANGE = "#F26B1D";
const MUTED = "rgba(74,46,28,0.45)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SH = "0 2px 4px rgba(0,0,0,0.6), 0 6px 22px rgba(0,0,0,0.45)";
const sp = (f: number, fps: number, d = 0, cfg = { damping: 14, stiffness: 190 }) => (f < d ? 0 : spring({ frame: f - d, fps, config: cfg }));
const ink = (size: number, weight = 800, color = INK): React.CSSProperties => ({ fontFamily: INTER, fontSize: size, fontWeight: weight, color, letterSpacing: -0.8, whiteSpace: "nowrap" });

/** Card that rises from below the chin and leaves with a quick drop + blur. */
const Rise: React.FC<{ dur: number; children: React.ReactNode; top?: number }> = ({ dur, children, top = LOW }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = sp(f, fps, 0, { damping: 16, stiffness: 180 });
  const out = interpolate(f, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, inn * 1.6) * (1 - out), transform: `translateY(${(1 - inn) * 120 + out * 60}px) scale(${0.94 + inn * 0.06})`, filter: `blur(${out * 8}px)` }}>
      {children}
    </div>
  );
};
const Paper: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => (
  <div style={{ width: w, borderRadius: 30, background: PAPER, boxShadow: "0 24px 50px rgba(0,0,0,0.38), 0 2px 0 rgba(255,255,255,0.6) inset", padding: "30px 38px", ...style }}>{children}</div>
);
const Kicker: React.FC<{ left: string; right?: string }> = ({ left, right = "BOBODO‘ST · SOTUV" }) => (
  <div style={{ display: "flex", justifyContent: "space-between", fontFamily: INTER, fontSize: 20, fontWeight: 700, letterSpacing: 2, color: MUTED, marginBottom: 14 }}>
    <span>{N(left)}</span>
    <span>{N(right)}</span>
  </div>
);

/* ===== TITLE (hook, 3 s) — new style: a cream "certificate" frame — double border, corner brackets,
   brown ink letters typed in line by line, an orange underline sweeps; exits by folding down. ===== */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const frame = sp(f, fps, 0, { damping: 15, stiffness: 170 });
  const corner = interpolate(f, [6, 18], [0, 1], { ...clamp, easing: EASE });
  const lines: [string, number, string][] = [
    ["BIZNESNI TEZ", 8, INK],
    ["RIVOJLANMASLIK", 14, INK],
    ["SABABI", 20, ORANGE],
  ];
  const under = interpolate(f, [26, 40], [0, 1], { ...clamp, easing: EASE });
  const fold = interpolate(f, [dur - 9, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const C = 54;
  const br = (s: React.CSSProperties) => <div style={{ position: "absolute", width: C * corner, height: C * corner, borderColor: ORANGE, borderStyle: "solid", borderWidth: 0, ...s }} />;
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 45%, rgba(12,8,4,0.45) 62%, rgba(12,8,4,0.55))", opacity: Math.min(frame, 1 - fold) }} />
      <div style={{ position: "absolute", top: LOW - 60, left: 0, right: 0, display: "flex", justifyContent: "center", perspective: 1600 }}>
        <div style={{ position: "relative", width: 900, padding: "44px 40px 40px", borderRadius: 26, background: PAPER, boxShadow: "0 30px 70px rgba(0,0,0,0.45)", transformOrigin: "50% 100%", transform: `translateY(${(1 - frame) * 160}px) rotateX(${fold * 85}deg) scale(${0.9 + frame * 0.1})`, opacity: Math.min(1, frame * 2) * (1 - fold * 0.7) }}>
          <div style={{ position: "absolute", inset: 14, borderRadius: 18, border: `2px solid ${MUTED}` }} />
          {br({ left: 26, top: 26, borderLeftWidth: 6, borderTopWidth: 6, borderTopLeftRadius: 12 })}
          {br({ right: 26, top: 26, borderRightWidth: 6, borderTopWidth: 6, borderTopRightRadius: 12 })}
          {br({ left: 26, bottom: 26, borderLeftWidth: 6, borderBottomWidth: 6, borderBottomLeftRadius: 12 })}
          {br({ right: 26, bottom: 26, borderRightWidth: 6, borderBottomWidth: 6, borderBottomRightRadius: 12 })}
          <div style={{ textAlign: "center", fontFamily: INTER, fontSize: 22, fontWeight: 700, letterSpacing: 6, color: MUTED, marginBottom: 8, opacity: corner }}>{N("SOTUV · MARKETING · TIZIM")}</div>
          {lines.map(([t, d, c], i) => {
            const k = interpolate(f, [d, d + 9], [0, 1], { ...clamp, easing: EASE });
            return (
              <div key={i} style={{ textAlign: "center", fontFamily: BEBAS, fontSize: i === 2 ? 150 : 124, lineHeight: 0.92, color: c, letterSpacing: 3, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`, transform: `translateY(${(1 - k) * 14}px)` }}>{N(t)}</div>
            );
          })}
          <div style={{ margin: "6px auto 0", width: 360 * under, height: 8, borderRadius: 4, background: ORANGE }} />
        </div>
      </div>
    </>
  );
};

/* "marketingga ko'p budjet ishlatib ham sotuvlar sonini oshira olmaydi" — two meters: budget shoots up, sales stays flat. */
export const Budget: React.FC<{ dur: number; salesAt: number }> = ({ dur, salesAt }) => {
  const f = useCurrentFrame();
  const bud = interpolate(f, [6, 34], [0.1, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sal = interpolate(f, [salesAt, salesAt + 22], [0, 1], { ...clamp, easing: EASE });
  const bars = [0.22, 0.24, 0.21, 0.23, 0.22];
  return (
    <Rise dur={dur} top={LOW - 40}>
      <Paper w={860}>
        <Kicker left="MARKETING BUDJETI" right="NATIJA" />
        <div style={{ display: "flex", alignItems: "flex-end", gap: 40 }}>
          <div style={{ flex: 1 }}>
            <div style={{ ...ink(34, 800), marginBottom: 10 }}>{N("Budjet")} <span style={{ color: ORANGE }}>↑ {Math.round(bud * 300)}%</span></div>
            <div style={{ height: 210, display: "flex", alignItems: "flex-end", gap: 10 }}>
              {[0.25, 0.45, 0.65, 0.85, 1].map((h, i) => <div key={i} style={{ flex: 1, height: `${Math.max(0.05, Math.min(1, bud * 1.2 - i * 0.04)) * h * 100}%`, borderRadius: 8, background: i === 4 ? ORANGE : "#E6D6C4" }} />)}
            </div>
          </div>
          <div style={{ width: 2, alignSelf: "stretch", background: "#E6D6C4" }} />
          <div style={{ flex: 1, opacity: sal }}>
            <div style={{ ...ink(34, 800), marginBottom: 10 }}>{N("Sotuv")} <span style={{ color: MUTED }}>→ 0%</span></div>
            <div style={{ height: 210, display: "flex", alignItems: "flex-end", gap: 10 }}>
              {bars.map((h, i) => <div key={i} style={{ flex: 1, height: `${h * 100 * sal}%`, borderRadius: 8, background: BROWN }} />)}
            </div>
          </div>
        </div>
      </Paper>
    </Rise>
  );
};

/* ===== full-screen cream slate: slides up as a sheet with rounded top, leaves upward (reference b) ===== */
const Sheet: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const inn = interpolate(f, [0, 10], [1, 0], { ...clamp, easing: Easing.bezier(0.7, 0, 0.2, 1) });
  const out = interpolate(f, [dur - 9, dur], [0, 1], { ...clamp, easing: Easing.bezier(0.7, 0, 0.3, 1) });
  return (
    <AbsoluteFill style={{ transform: `translateY(${inn * 1920 - out * 1920}px)`, background: CREAM, borderRadius: inn > 0.01 || out > 0.01 ? 60 : 0, boxShadow: "0 -20px 60px rgba(0,0,0,0.35)", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 30%, rgba(255,255,255,0.7), transparent 65%)" }} />
      {children}
    </AbsoluteFill>
  );
};

/* "ko'proq reklama qilish yetarli emas" — REKLAMA ≠ SOTUV, the equals gets struck out. */
export const Ads: React.FC<{ dur: number; noAt: number }> = ({ dur, noAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = sp(f, fps, 4, { damping: 12, stiffness: 200 });
  const b = sp(f, fps, 14, { damping: 12, stiffness: 200 });
  const strike = interpolate(f, [noAt, noAt + 8], [0, 1], { ...clamp, easing: EASE });
  const stamp = sp(f, fps, noAt + 6, { damping: 9, stiffness: 260 });
  const megaphones = [0, 1, 2];
  return (
    <Sheet dur={dur}>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
        <div style={{ display: "flex", gap: 18, marginBottom: 20 }}>
          {megaphones.map((i) => {
            const k = sp(f, fps, 2 + i * 3, { damping: 10, stiffness: 220 });
            return (
              <svg key={i} width={110} height={110} viewBox="0 0 24 24" fill="none" stroke={BROWN} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" style={{ transform: `scale(${k}) rotate(${-10 + i * 10}deg)` }}>
                <path d="M3 10v4h3l6 4V6L6 10z" fill="#E6D6C4" /><path d="M16 9a4 4 0 0 1 0 6" /><path d="M19 6.5a8 8 0 0 1 0 11" />
              </svg>
            );
          })}
        </div>
        <div style={{ fontFamily: BEBAS, fontSize: 170, lineHeight: 0.9, color: INK, transform: `translateX(${(1 - a) * -400}px)`, opacity: a }}>{N("KO‘PROQ REKLAMA")}</div>
        <div style={{ position: "relative", fontFamily: BEBAS, fontSize: 200, lineHeight: 0.8, color: ORANGE }}>
          =
          <div style={{ position: "absolute", left: -20, right: -20, top: "48%", height: 14, borderRadius: 7, background: INK, transform: `rotate(-35deg) scaleX(${strike})` }} />
        </div>
        <div style={{ fontFamily: BEBAS, fontSize: 170, lineHeight: 0.9, color: INK, transform: `translateX(${(1 - b) * 400}px)`, opacity: b }}>{N("KO‘PROQ SOTUV")}</div>
        <div style={{ marginTop: 30, transform: `scale(${f < noAt + 6 ? 0 : 2 - stamp}) rotate(-6deg)`, opacity: Math.min(1, stamp * 2), padding: "12px 34px", border: `6px solid ${ORANGE}`, borderRadius: 14 }}>
          <span style={{ fontFamily: BEBAS, fontSize: 84, color: ORANGE, letterSpacing: 3 }}>{N("YETARLI EMAS")}</span>
        </div>
      </div>
    </Sheet>
  );
};

/* "aniq ketma-ketlikda ishlash kerak" — a winding path; four pills pop in along it (reference b). */
export const Flow: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(f, [8, 70], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pills: [string, number, number][] = [
    ["1 · Tahlil", 300, 560],
    ["2 · Kuchli taklif", 720, 820],
    ["3 · Sotuv texnologiyasi", 330, 1100],
    ["4 · Yagona tizim", 700, 1380],
  ];
  const head = sp(f, fps, 2);
  return (
    <Sheet dur={dur}>
      <div style={{ position: "absolute", top: 260, left: 0, right: 0, textAlign: "center", fontFamily: BEBAS, fontSize: 130, lineHeight: 0.9, color: INK, opacity: head, transform: `translateY(${(1 - head) * 40}px)` }}>
        {N("ANIQ")} <span style={{ color: ORANGE }}>{N("KETMA-KETLIK")}</span>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d="M300 560 C 300 700, 720 680, 720 820 S 330 960, 330 1100 S 700 1240, 700 1380 L 700 1560" fill="none" stroke={BROWN} strokeWidth={6} strokeLinecap="round" strokeDasharray="2 18" pathLength={1} style={{ strokeDasharray: undefined }} opacity={0.25} />
        <path d="M300 560 C 300 700, 720 680, 720 820 S 330 960, 330 1100 S 700 1240, 700 1380 L 700 1560" fill="none" stroke={ORANGE} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} />
      </svg>
      {pills.map(([t, x, y], i) => {
        const k = sp(f, fps, 10 + i * 15, { damping: 10, stiffness: 230 });
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${k})`, padding: "16px 34px", borderRadius: 999, background: i === 3 ? ORANGE : BROWN, boxShadow: "0 12px 24px rgba(74,46,28,0.3)" }}>
            <span style={{ ...ink(44, 800, "white") }}>{N(t)}</span>
          </div>
        );
      })}
    </Sheet>
  );
};

/* ===== numbered step card (reference a): big number, label, growing bar ladder with the current step in orange ===== */
const Step: React.FC<{ dur: number; n: number; title: string; sub: string; children?: React.ReactNode }> = ({ dur, n, title, sub, children }) => {
  const f = useCurrentFrame();
  const num = interpolate(f, [2, 12], [0, 1], { ...clamp, easing: EASE });
  return (
    <Rise dur={dur} top={LOW - 30}>
      <Paper w={900}>
        <Kicker left={`${n}-QADAM`} right="SOTUVNI OSHIRISH" />
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          <div style={{ fontFamily: BEBAS, fontSize: 170, lineHeight: 0.8, color: INK, clipPath: `inset(${(1 - num) * 100}% 0 0 0)`, marginTop: 10 }}>{`0${n}`}</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={ink(26, 700, MUTED)}>{N(sub)}</span>
            <span style={{ ...ink(50, 900, ORANGE), whiteSpace: "normal", lineHeight: 1.02 }}>{N(title)}</span>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 150 }}>
            {[1, 2, 3, 4].map((i) => {
              const g = interpolate(f, [6 + i * 3, 16 + i * 3], [0, 1], { ...clamp, easing: EASE });
              return <div key={i} style={{ width: 30, height: `${(i / 4) * 100 * g}%`, borderRadius: 5, background: i === n ? ORANGE : i < n ? BROWN : "#E6D6C4" }} />;
            })}
          </div>
        </div>
        {children}
      </Paper>
    </Rise>
  );
};

export const S1: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const scan = interpolate(f, [14, dur - 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const pts = [0.7, 0.62, 0.66, 0.3, 0.58, 0.55];
  return (
    <Step dur={dur} n={1} title="Sotuvlarni tahlil qilish" sub="Hozirgi holat">
      <div style={{ position: "relative", height: 120, marginTop: 18, borderTop: "2px solid #E6D6C4" }}>
        <svg width={824} height={120} style={{ position: "absolute", inset: 0 }}>
          <polyline points={pts.map((p, i) => `${30 + i * 150},${120 - p * 110}`).join(" ")} fill="none" stroke={BROWN} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={30 + 3 * 150} cy={120 - 0.3 * 110} r={14} fill="none" stroke={ORANGE} strokeWidth={5} opacity={scan > 0.5 ? 1 : 0} />
        </svg>
        <svg width={90} height={90} viewBox="0 0 24 24" fill="none" stroke={ORANGE} strokeWidth={2.4} strokeLinecap="round" style={{ position: "absolute", left: 20 + scan * 700, top: 0 }}>
          <circle cx="10" cy="10" r="6.5" fill="rgba(255,255,255,0.5)" /><path d="M15 15l6 6" />
        </svg>
      </div>
    </Step>
  );
};

export const S2: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const split = interpolate(f, [16, 40], [0, 1], { ...clamp, easing: EASE });
  const groups = [ORANGE, BROWN, "#B08968"];
  return (
    <Step dur={dur} n={2} title="Mijozlarni segmentlash" sub="Kimga sotamiz?">
      <div style={{ position: "relative", height: 130, marginTop: 14 }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const g = i % 3;
          const x0 = 60 + (i * 61) % 700;
          const x1 = 90 + g * 270 + Math.floor(i / 3) * 52;
          const x = x0 + (x1 - x0) * split;
          return (
            <svg key={i} width={46} height={46} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: 40 + (i % 2) * (1 - split) * 30 }}>
              <circle cx="12" cy="7.5" r="4" fill={split > 0.5 ? groups[g] : MUTED} />
              <path d="M4 22c0-4.4 3.6-8 8-8s8 3.6 8 8" fill={split > 0.5 ? groups[g] : MUTED} />
            </svg>
          );
        })}
      </div>
    </Step>
  );
};

export const S3: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const nodes = ["Mijoz", "E’tiroz", "Bitim ✓"];
  return (
    <Step dur={dur} n={3} title="Sotuv texnologiyasi" sub="Boshidan oxirigacha">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 20 }}>
        {nodes.map((t, i) => {
          const k = interpolate(f, [12 + i * 16, 20 + i * 16], [0, 1], { ...clamp, easing: EASE });
          return (
            <React.Fragment key={i}>
              {i > 0 && <div style={{ flex: 1, height: 6, margin: "0 12px", borderRadius: 3, background: `linear-gradient(90deg, ${ORANGE} ${k * 100}%, #E6D6C4 ${k * 100}%)` }} />}
              <div style={{ padding: "12px 26px", borderRadius: 999, background: k > 0.5 ? (i === 2 ? ORANGE : BROWN) : "#EFE4D6", transform: `scale(${0.9 + k * 0.1})` }}>
                <span style={ink(36, 800, k > 0.5 ? "white" : MUTED)}>{N(t)}</span>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </Step>
  );
};

/* 04 — marketing, sotuv jamoasi, CRM, KPI, hisobotlar snap into one system (each chip on its word). */
export const S4: React.FC<{ dur: number; at: number[]; joinAt: number }> = ({ dur, at, joinAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const chips = ["Marketing", "Sotuv jamoasi", "CRM", "KPI", "Hisobotlar"];
  const join = interpolate(f, [joinAt, joinAt + 16], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const hub = sp(f, fps, joinAt + 10, { damping: 10, stiffness: 220 });
  const pos = [[-300, -95], [300, -95], [-330, 60], [330, 60], [0, 150]];
  return (
    <Step dur={dur} n={4} title="Hammasi bitta tizimda" sub="Boshqaruv">
      <div style={{ position: "relative", height: 330, marginTop: 10 }}>
        <svg width={824} height={330} style={{ position: "absolute", inset: 0 }}>
          {pos.map(([x, y], i) => (
            <line key={i} x1={412} y1={150} x2={412 + x * (1 - join * 0.45)} y2={150 + y * (1 - join * 0.45)} stroke={ORANGE} strokeWidth={4} strokeDasharray="10 10" opacity={hub} />
          ))}
        </svg>
        {chips.map((t, i) => {
          const k = sp(f, fps, at[i], { damping: 11, stiffness: 230 });
          const [x, y] = pos[i];
          return (
            <div key={i} style={{ position: "absolute", left: 412 + x * (1 - join * 0.45), top: 150 + y * (1 - join * 0.45), transform: `translate(-50%, -50%) scale(${k})`, padding: "12px 24px", borderRadius: 999, background: BROWN, boxShadow: "0 8px 16px rgba(74,46,28,0.25)" }}>
              <span style={ink(32, 800, "white")}>{N(t)}</span>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 412, top: 150, transform: `translate(-50%, -50%) scale(${hub})`, width: 150, height: 150, borderRadius: 75, background: ORANGE, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 0 12px rgba(242,107,29,0.18)" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 52, color: "white", letterSpacing: 2 }}>TIZIM</span>
        </div>
      </div>
    </Step>
  );
};

/* "12 ta asosiy bo'limga ajratilgan maxsus qo'llanma" — a guide; 12 chapter tiles fill in, counter ticks to 12. */
export const Guide: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = Math.round(interpolate(f, [10, 52], [0, 12], { ...clamp, easing: Easing.out(Easing.quad) }));
  const book = sp(f, fps, 0, { damping: 12, stiffness: 150 });
  return (
    <Rise dur={dur} top={LOW - 50}>
      <Paper w={900} style={{ display: "flex", gap: 30, alignItems: "center" }}>
        <div style={{ width: 230, height: 300, borderRadius: "10px 20px 20px 10px", background: `linear-gradient(135deg, ${BROWN}, ${INK})`, boxShadow: "inset 14px 0 0 rgba(0,0,0,0.25), 0 18px 30px rgba(0,0,0,0.35)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `rotate(${(1 - book) * -14 - 3}deg) scale(${book})` }}>
          <span style={{ fontFamily: BEBAS, fontSize: 150, lineHeight: 0.85, color: ORANGE }}>{n}</span>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 24, color: CREAM, letterSpacing: 3 }}>{N("BO‘LIM")}</span>
          <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 18, color: "rgba(245,236,225,0.7)", marginTop: 8 }}>{N("Sotuv qo‘llanmasi")}</span>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ ...ink(40, 900), marginBottom: 14 }}>{N("Maxsus qo‘llanma")}</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{ height: 52, borderRadius: 10, background: i < n ? (i === n - 1 ? ORANGE : BROWN) : "#EFE4D6", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${i < n ? 1 : 0.9})` }}>
                <span style={ink(24, 800, i < n ? "white" : MUTED)}>{String(i + 1).padStart(2, "0")}</span>
              </div>
            ))}
          </div>
        </div>
      </Paper>
    </Rise>
  );
};

/* CTA — a comment box: "12" gets typed and sent, a "BEPUL" sticker lands. */
export const Cta: React.FC<{ dur: number; typeAt: number; freeAt: number }> = ({ dur, typeAt, freeAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const typed = f < typeAt ? "" : f < typeAt + 5 ? "1" : "12";
  const sendAt = typeAt + 14;
  const sent = f >= sendAt;
  const press = interpolate(f, [sendAt - 3, sendAt, sendAt + 6], [1, 0.88, 1], clamp);
  const bubble = sp(f, fps, sendAt + 2, { damping: 12, stiffness: 220 });
  const free = sp(f, fps, freeAt, { damping: 8, stiffness: 260 });
  const caret = Math.floor(f / 8) % 2 === 0 && !sent;
  return (
    <Rise dur={dur + 12} top={LOW - 40}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 150 }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 46, color: "white", textShadow: SH }}>{N("Izohlarda yozing:")}</div>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 16, width: 760, padding: "18px 18px 18px 34px", borderRadius: 999, background: PAPER, boxShadow: "0 18px 40px rgba(0,0,0,0.4)" }}>
          <span style={{ ...ink(30, 600, MUTED), display: typed || sent ? "none" : "inline" }}>{N("Izoh qo‘shing…")}</span>
          <span style={{ fontFamily: BEBAS, fontSize: 70, lineHeight: 1, color: INK, display: sent ? "none" : "inline" }}>{typed}{caret ? "|" : ""}</span>
          <div style={{ flex: 1 }} />
          <div style={{ width: 80, height: 80, borderRadius: 40, background: typed ? ORANGE : "#E6D6C4", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${press})` }}>
            <svg width={38} height={38} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4z" /></svg>
          </div>
          <div style={{ position: "absolute", left: 30, top: -120, transform: `scale(${bubble})`, transformOrigin: "0% 100%", display: "flex", alignItems: "center", gap: 14, padding: "14px 30px", borderRadius: "28px 28px 28px 6px", background: BROWN, boxShadow: "0 12px 24px rgba(0,0,0,0.35)" }}>
            <span style={{ fontFamily: BEBAS, fontSize: 64, lineHeight: 1, color: "white" }}>12</span>
            <span style={ink(26, 700, "rgba(255,255,255,0.75)")}>{N("hozirgina")}</span>
          </div>
          <div style={{ position: "absolute", right: -30, top: -110, transform: `rotate(10deg) scale(${f < freeAt ? 0 : 2 - free})`, opacity: Math.min(1, free * 2), padding: "10px 26px", borderRadius: 14, background: ORANGE, boxShadow: "0 10px 20px rgba(0,0,0,0.35)" }}>
            <span style={{ fontFamily: BEBAS, fontSize: 70, color: "white", letterSpacing: 3 }}>BEPUL</span>
          </div>
        </div>
      </div>
    </Rise>
  );
};
