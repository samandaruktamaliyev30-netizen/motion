import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { MONT, CAVEAT } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { LOW } from "./timeline";

/* "Tadbirkorlarning eng ojiz tarafi" — palette: warm sand paper, navy ink, coral (problem), emerald (solution). */
const SAND = "#FFF8EE";
const WHITE = "#FFFFFF";
const NAVY = "#111827";
const CORAL = "#FF5A4E";
const EMERALD = "#12A37F";
const GREY = "#9AA1AD";
const LINE = "#ECE6DC";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SH = "0 2px 4px rgba(0,0,0,0.6), 0 6px 22px rgba(0,0,0,0.45)";
const sp = (f: number, fps: number, d = 0, cfg = { damping: 14, stiffness: 190 }) => (f < d ? 0 : spring({ frame: f - d, fps, config: cfg }));
const mont = (size: number, weight = 900, color = NAVY): React.CSSProperties => ({ fontFamily: MONT, fontSize: size, fontWeight: weight, color, letterSpacing: -1, whiteSpace: "nowrap", lineHeight: 1 });
const inter = (size: number, weight = 700, color = NAVY): React.CSSProperties => ({ fontFamily: INTER, fontSize: size, fontWeight: weight, color, whiteSpace: "nowrap" });

/** Card that swings in like a hanging tag (rotate from -8° around top centre) and drops out. */
const Swing: React.FC<{ dur: number; children: React.ReactNode; top?: number }> = ({ dur, children, top = LOW }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = sp(f, fps, 0, { damping: 11, stiffness: 160 });
  const out = interpolate(f, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, inn * 2) * (1 - out), transform: `translateY(${(1 - inn) * 90 + out * 90}px) rotate(${(1 - inn) * -8 + out * 4}deg)`, transformOrigin: "50% 0%", filter: `blur(${out * 7}px)` }}>
      {children}
    </div>
  );
};
const Paper: React.FC<{ w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => (
  <div style={{ width: w, borderRadius: 26, background: SAND, boxShadow: "0 26px 60px rgba(0,0,0,0.42)", padding: "28px 34px", ...style }}>{children}</div>
);
const Label: React.FC<{ children: React.ReactNode; color?: string }> = ({ children, color = GREY }) => (
  <div style={{ ...inter(22, 800, color), letterSpacing: 3, marginBottom: 12 }}>{children}</div>
);

/* ===== TITLE — new style: a white photo-frame "poster" taped to the screen, tilted; ink words stamp in,
   "ENG OJIZ" gets circled with a hand-drawn coral marker; exits by tilting away. ===== */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = sp(f, fps, 0, { damping: 12, stiffness: 150 });
  const tape = sp(f, fps, 8, { damping: 10, stiffness: 260 });
  const circle = interpolate(f, [24, 44], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const out = interpolate(f, [dur - 9, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const lines: [string, number, number, string][] = [
    ["TADBIRKORLARNING", 6, 66, NAVY],
    ["ENG OJIZ", 12, 150, CORAL],
    ["TARAFI", 18, 120, NAVY],
  ];
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 45%, rgba(0,0,0,0.45) 65%, rgba(0,0,0,0.55))", opacity: Math.min(card, 1 - out) }} />
      <div style={{ position: "absolute", top: LOW - 80, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ position: "relative", width: 900, padding: 22, background: WHITE, borderRadius: 10, boxShadow: "0 30px 70px rgba(0,0,0,0.5)", transform: `translateY(${(1 - card) * 260 + out * 200}px) rotate(${-3 + (1 - card) * 10 + out * 12}deg) scale(${0.9 + 0.1 * card})`, opacity: Math.min(1, card * 2) * (1 - out) }}>
          {[{ left: -30, rot: -35 }, { right: -30, rot: 35 }].map((t, i) => (
            <div key={i} style={{ position: "absolute", top: -18, ...("left" in t ? { left: t.left } : { right: t.right }), width: 150, height: 46, background: "rgba(255,240,200,0.85)", boxShadow: "0 2px 6px rgba(0,0,0,0.15)", transform: `rotate(${t.rot}deg) scale(${tape})` }} />
          ))}
          <div style={{ background: SAND, border: `3px solid ${NAVY}`, borderRadius: 6, padding: "36px 20px 40px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            {lines.map(([t, d, s, c], i) => {
              const k = sp(f, fps, d, { damping: 9, stiffness: 260 });
              return (
                <div key={i} style={{ position: "relative", ...mont(s, 900, c), transform: `scale(${f < d ? 0 : 1.5 - 0.5 * k})`, opacity: Math.min(1, k * 2) }}>
                  {N(t)}
                  {i === 1 && (
                    <svg width={720} height={220} viewBox="0 0 720 220" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", overflow: "visible" }}>
                      <path d="M70 120 C 60 40, 300 10, 420 20 S 700 60, 680 120 S 470 210, 330 205 S 40 190, 60 110 S 200 30, 330 32" fill="none" stroke={CORAL} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - circle} opacity={0.9} />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
};

/* "yangi xodim olishdan qo'rqadi … oylikni qanday beraman?" — a job offer card with a trembling question. */
export const Fear: React.FC<{ dur: number; askAt: number }> = ({ dur, askAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const q = sp(f, fps, askAt, { damping: 8, stiffness: 240 });
  const wob = Math.sin(f * 0.9) * 3 * (f > askAt ? 1 : 0);
  return (
    <Swing dur={dur}>
      <Paper w={880} style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, border: `4px dashed ${GREY}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={90} height={90} viewBox="0 0 24 24" fill="none" stroke={NAVY} strokeWidth={1.8} strokeLinecap="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.3-4 4.3-6 8-6s6.7 2 8 6" /><path d="M19 4v4M17 6h4" stroke={EMERALD} strokeWidth={2.4} /></svg>
        </div>
        <div style={{ flex: 1 }}>
          <Label>{N("YANGI XODIM")}</Label>
          <div style={{ ...mont(46, 900), marginBottom: 14 }}>{N("Ishga olamizmi?")}</div>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "10px 22px", borderRadius: 14, background: CORAL, transform: `scale(${q}) rotate(${wob}deg)`, transformOrigin: "0% 50%" }}>
            <span style={inter(34, 800, WHITE)}>{N("Oylikni qanday beraman?")}</span>
          </div>
        </div>
      </Paper>
    </Swing>
  );
};

/* "vazifasi va kutilayotgan natija aniq belgilanmagan" — a job card with blank fields that blink "?". */
export const Blank: React.FC<{ dur: number; title?: string; rows: [string, number][] }> = ({ dur, title = "Xodim kartasi", rows }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Swing dur={dur}>
      <Paper w={880}>
        <Label>{N(title.toUpperCase())}</Label>
        {rows.map(([t, d], i) => {
          const k = sp(f, fps, d, { damping: 12, stiffness: 220 });
          const blink = Math.floor((f - d) / 9) % 2 === 0;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "16px 0", borderTop: i ? `2px solid ${LINE}` : "none", opacity: Math.min(1, k * 2), transform: `translateX(${(1 - k) * 40}px)` }}>
              <span style={{ ...inter(38, 800), width: 300 }}>{N(t)}</span>
              <div style={{ flex: 1, height: 50, borderRadius: 10, border: `3px dashed ${CORAL}`, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(255,90,78,0.06)" }}>
                <span style={{ ...mont(40, 900, CORAL), opacity: blink ? 1 : 0.35 }}>?</span>
              </div>
            </div>
          );
        })}
      </Paper>
    </Swing>
  );
};

/* "har oy oylik to'laysiz, lekin foyda keltirayotganini bilmaysiz" — salary goes out every month, profit unknown. */
export const Payroll: React.FC<{ dur: number; unknownAt: number }> = ({ dur, unknownAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const months = ["Yan", "Fev", "Mar", "Apr", "May", "Iyn"];
  const u = sp(f, fps, unknownAt, { damping: 10, stiffness: 220 });
  return (
    <Swing dur={dur}>
      <Paper w={900}>
        <div style={{ display: "flex", gap: 30 }}>
          <div style={{ flex: 1.3 }}>
            <Label color={CORAL}>{N("OYLIK — HAR OY")}</Label>
            <div style={{ display: "flex", gap: 10 }}>
              {months.map((m, i) => {
                const k = sp(f, fps, 4 + i * 5, { damping: 10, stiffness: 260 });
                return (
                  <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 58, height: 58, borderRadius: 29, background: CORAL, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - k) * -40}px) scale(${k})` }}>
                      <span style={mont(28, 900, WHITE)}>−</span>
                    </div>
                    <span style={inter(22, 700, GREY)}>{N(m)}</span>
                  </div>
                );
              })}
            </div>
          </div>
          <div style={{ width: 2, background: LINE }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", opacity: Math.min(1, u * 2) }}>
            <Label>{N("FOYDA")}</Label>
            <span style={{ ...mont(110, 900, NAVY), transform: `scale(${u})` }}>???</span>
          </div>
        </div>
      </Paper>
    </Swing>
  );
};

/* "har bir lavozimga aniq vazifa va KPI belgilang" — the blank fields get filled. */
export const Kpi: React.FC<{ dur: number; at: number[] }> = ({ dur, at }) => {
  const f = useCurrentFrame();
  const rows: [string, string][] = [
    ["Lavozim", "Sotuv menejeri"],
    ["Vazifa", "Mijozga sotish"],
    ["KPI", "Oyiga 50 mln savdo"],
  ];
  return (
    <Swing dur={dur}>
      <Paper w={880}>
        <Label color={EMERALD}>{N("ANIQ VAZIFA + KPI")}</Label>
        {rows.map(([t, v], i) => {
          const k = interpolate(f, [at[i], at[i] + 12], [0, 1], { ...clamp, easing: EASE });
          const chars = Math.round(k * N(v).length);
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "14px 0", borderTop: i ? `2px solid ${LINE}` : "none" }}>
              <span style={{ ...inter(36, 800), width: 210 }}>{N(t)}</span>
              <div style={{ flex: 1, height: 58, borderRadius: 12, border: `3px solid ${k > 0 ? EMERALD : LINE}`, display: "flex", alignItems: "center", padding: "0 20px", gap: 12, background: k > 0 ? "rgba(18,163,127,0.07)" : "transparent" }}>
                <span style={inter(34, 800, NAVY)}>{N(v).slice(0, chars)}</span>
                <div style={{ flex: 1 }} />
                {k >= 1 && <svg width={36} height={36} viewBox="0 0 24 24" fill="none" stroke={EMERALD} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>}
              </div>
            </div>
          );
        })}
      </Paper>
    </Swing>
  );
};

/* "oylikni doimiy va natijaga bog'liq qismlarga ajrating" — one salary bar splits in two. */
export const Split: React.FC<{ dur: number; splitAt: number }> = ({ dur, splitAt }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [splitAt, splitAt + 16], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lab = interpolate(f, [splitAt + 10, splitAt + 20], [0, 1], clamp);
  return (
    <Swing dur={dur}>
      <Paper w={900}>
        <Label>{N("OYLIK TUZILMASI")}</Label>
        <div style={{ display: "flex", height: 120, gap: 24 * s }}>
          <div style={{ flex: 70, borderRadius: 18, background: NAVY, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${-20 * s}px)` }}>
            <span style={{ ...mont(42, 900, WHITE), opacity: s > 0.3 ? 1 : 0 }}>{N("DOIMIY")}</span>
            <span style={{ ...mont(42, 900, WHITE), opacity: s > 0.3 ? 0 : 1, position: "absolute" }}>{N("OYLIK")}</span>
          </div>
          <div style={{ flex: 30, borderRadius: 18, background: s > 0.05 ? EMERALD : NAVY, display: "flex", alignItems: "center", justifyContent: "center", transform: `translateX(${20 * s}px) translateY(${-14 * s}px) rotate(${4 * s}deg)` }}>
            <span style={{ ...mont(38, 900, WHITE), opacity: lab }}>{N("BONUS")}</span>
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 14, opacity: lab }}>
          <span style={{ flex: 70, ...inter(28, 700, GREY) }}>{N("har oy kafolatlangan")}</span>
          <span style={{ flex: 30, ...inter(28, 800, EMERALD), textAlign: "right" }}>{N("natijaga qarab")}</span>
        </div>
      </Paper>
    </Swing>
  );
};

/* "asosiy oylik + bonus savdo rejasiga qarab" — plan progress fills, bonus grows with it. */
export const Plan: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [12, dur - 16], [0, 1.2], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const pct = Math.round(p * 100);
  const bonus = Math.round(Math.max(0, p - 0.5) * 2 * 5) ;
  return (
    <Swing dur={dur}>
      <Paper w={900}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <Label>{N("SAVDO REJASI")}</Label>
          <span style={mont(60, 900, pct >= 100 ? EMERALD : NAVY)}>{pct}%</span>
        </div>
        <div style={{ position: "relative", height: 44, borderRadius: 22, background: LINE, overflow: "visible" }}>
          <div style={{ width: `${Math.min(p, 1.2) / 1.2 * 100}%`, height: "100%", borderRadius: 22, background: `linear-gradient(90deg, ${NAVY}, ${EMERALD})` }} />
          <div style={{ position: "absolute", left: `${100 / 1.2}%`, top: -12, bottom: -12, width: 4, background: CORAL, borderRadius: 2 }} />
          <span style={{ position: "absolute", left: `${100 / 1.2}%`, top: 54, transform: "translateX(-50%)", ...inter(22, 800, CORAL) }}>{N("reja")}</span>
        </div>
        <div style={{ display: "flex", gap: 18, marginTop: 50 }}>
          <div style={{ flex: 1, padding: "16px 20px", borderRadius: 16, background: WHITE, border: `2px solid ${LINE}` }}>
            <div style={inter(24, 700, GREY)}>{N("Asosiy oylik")}</div>
            <div style={mont(44, 900)}>{N("5 mln")}</div>
          </div>
          <div style={{ fontFamily: MONT, fontSize: 60, fontWeight: 900, color: GREY, alignSelf: "center" }}>+</div>
          <div style={{ flex: 1, padding: "16px 20px", borderRadius: 16, background: bonus > 0 ? "rgba(18,163,127,0.1)" : WHITE, border: `2px solid ${bonus > 0 ? EMERALD : LINE}` }}>
            <div style={inter(24, 700, bonus > 0 ? EMERALD : GREY)}>{N("Bonus")}</div>
            <div style={mont(44, 900, bonus > 0 ? EMERALD : GREY)}>{bonus > 0 ? N(`${bonus} mln`) : "0"}</div>
          </div>
        </div>
      </Paper>
    </Swing>
  );
};

/* "xodim ko'proq natija qilishga, biznes ko'proq daromad olishga intiladi" — two lines rise together. */
export const WinWin: React.FC<{ dur: number; secondAt: number }> = ({ dur, secondAt }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [6, 40], [0, 1], { ...clamp, easing: EASE });
  const b = interpolate(f, [secondAt, secondAt + 34], [0, 1], { ...clamp, easing: EASE });
  const path = "M40 230 C 200 220, 300 170, 420 140 S 640 60, 780 30";
  return (
    <Swing dur={dur}>
      <Paper w={900} style={{ position: "relative", height: 330 }}>
        <svg width={832} height={270} style={{ position: "absolute", left: 34, top: 40 }}>
          <path d={path} fill="none" stroke={EMERALD} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - a} />
          <path d={path} transform="translate(0,40)" fill="none" stroke={NAVY} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - b} />
        </svg>
        <div style={{ position: "absolute", left: 40, top: 26, display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ ...inter(34, 800, EMERALD), opacity: a }}>▲ {N("Xodim: ko‘proq natija")}</span>
          <span style={{ ...inter(34, 800, NAVY), opacity: b }}>▲ {N("Biznes: ko‘proq daromad")}</span>
        </div>
      </Paper>
    </Swing>
  );
};

/* CTA — "saqlab qo'ying": a bookmark icon gets tapped and fills. */
export const Save: React.FC<{ dur: number; tapAt: number }> = ({ dur, tapAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const done = f >= tapAt;
  const pop = sp(f, fps, tapAt, { damping: 7, stiffness: 260 });
  const press = interpolate(f, [tapAt - 3, tapAt, tapAt + 6], [1, 0.85, 1], clamp);
  const toast = sp(f, fps, tapAt + 6, { damping: 13, stiffness: 200 });
  return (
    <Swing dur={dur + 10} top={LOW + 10}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div style={{ ...inter(40, 800, WHITE), textShadow: SH }}>{N("Foydali bo‘lsa —")}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "20px 40px 20px 24px", borderRadius: 999, background: SAND, boxShadow: "0 18px 40px rgba(0,0,0,0.45)", transform: `scale(${press})` }}>
          <div style={{ width: 96, height: 96, borderRadius: 48, background: done ? NAVY : WHITE, border: `3px solid ${NAVY}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${done ? 0.8 + 0.2 * pop : 1})` }}>
            <svg width={52} height={52} viewBox="0 0 24 24" fill={done ? SAND : "none"} stroke={done ? SAND : NAVY} strokeWidth={2.2} strokeLinejoin="round"><path d="M6 3h12v18l-6-4.5L6 21z" /></svg>
          </div>
          <span style={mont(52, 900, NAVY)}>{N("SAQLAB QO‘YING")}</span>
        </div>
        <div style={{ opacity: toast, transform: `translateY(${(1 - toast) * 20}px)`, padding: "10px 26px", borderRadius: 14, background: EMERALD }}>
          <span style={inter(30, 800, WHITE)}>✓ {N("Saqlandi")}</span>
        </div>
      </div>
    </Swing>
  );
};

/* light leak used on transitions (warm, screen-blended, never white). */
export const Leak: React.FC<{ dur?: number; flip?: boolean }> = ({ dur = 12, flip }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 3, dur], [0, 0.55, 0], clamp);
  const x = interpolate(f, [0, dur], [flip ? 80 : 20, flip ? 40 : 60], clamp);
  return <AbsoluteFill style={{ mixBlendMode: "screen", opacity: o, background: `radial-gradient(ellipse 60% 45% at ${x}% 35%, rgba(255,150,70,0.85), rgba(255,90,78,0.35) 45%, transparent 75%)` }} />;
};
export { CAVEAT };
