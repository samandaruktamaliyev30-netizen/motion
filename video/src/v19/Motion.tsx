import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BEBAS } from "../med/ui";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import type { Round } from "./data";

// v19 style: "match" look — Repetitor (green) vs Maktab (red), rounds with a running score.
// Everything sits below the speaker's chin (LOW), the face is never covered.
export const LOW = 1010;
export const GREEN = "#22c55e";
export const RED = "#ef4444";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SHADOW = "0 6px 24px rgba(0,0,0,0.55)";
const glass: React.CSSProperties = {
  background: "linear-gradient(145deg, rgba(16,20,30,0.82), rgba(16,20,30,0.62))",
  backdropFilter: "blur(18px) saturate(1.3)",
  border: "1.5px solid rgba(255,255,255,0.14)",
  boxShadow: "0 20px 50px rgba(0,0,0,0.45)",
};

const useSp = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (at: number, damping = 12) => spring({ frame: f - at, fps, config: { damping, stiffness: 170, mass: 0.7 } });
};
const fadeOut = (f: number, dur: number) => interpolate(f, [dur - 7, dur], [1, 0], clamp);

export const Shade: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.22) 62%, rgba(0,0,0,0.42) 100%)" }} />
);

/* ---------- HOOK: REPETITOR vs MAKTAB ---------- */
export const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const l = sp(0, 14);
  const r = sp(4, 14);
  const vs = sp(10, 9);
  const ring = interpolate(f, [10, 30], [0, 1], clamp);
  const sub = interpolate(f, [22, 34], [0, 1], { ...clamp, easing: EASE });
  const shake = f > 10 && f < 18 ? Math.sin(f * 9) * 6 : 0;
  return (
    <div style={{ position: "absolute", top: LOW + 20, left: 0, right: 0, height: 560, opacity: fadeOut(f, dur), transform: `translateX(${shake}px)` }}>
      <div style={{ position: "absolute", left: 40, top: 40, width: 460, height: 230, borderRadius: 34, background: `linear-gradient(135deg, ${GREEN}, #15803d)`, transform: `translateX(${(1 - l) * -600}px) rotate(-3deg)`, boxShadow: SHADOW, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: BEBAS, fontSize: 104, color: "white", letterSpacing: 2 }}>REPETITOR</span>
      </div>
      <div style={{ position: "absolute", right: 40, top: 40, width: 460, height: 230, borderRadius: 34, background: `linear-gradient(135deg, ${RED}, #b91c1c)`, transform: `translateX(${(1 - r) * 600}px) rotate(3deg)`, boxShadow: SHADOW, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: BEBAS, fontSize: 112, color: "white", letterSpacing: 2 }}>MAKTAB</span>
      </div>
      <div style={{ position: "absolute", left: 540 - 85, top: 155 - 85, width: 170, height: 170 }}>
        <div style={{ position: "absolute", inset: -40 * ring, borderRadius: "50%", border: `${6 * (1 - ring)}px solid white`, opacity: 1 - ring }} />
        <div style={{ width: 170, height: 170, borderRadius: "50%", background: "white", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${vs}) rotate(${(1 - vs) * 90}deg)`, boxShadow: SHADOW }}>
          <span style={{ fontFamily: BEBAS, fontSize: 96, color: "#111", marginTop: 8 }}>VS</span>
        </div>
      </div>
      <div style={{ position: "absolute", top: 330, left: 0, right: 0, textAlign: "center", opacity: sub, transform: `translateY(${(1 - sub) * 30}px)` }}>
        <span style={{ ...glass, display: "inline-block", borderRadius: 26, padding: "18px 36px", fontFamily: INTER, fontWeight: 800, fontSize: 50, color: "white" }}>
          {N("Qaysi biri o‘qishga kiritadi?")}
        </span>
      </div>
    </div>
  );
};

/* ---------- Round chip: "1-RAUND · MAQSAD" ---------- */
export const Chip: React.FC<{ r: Round; dur: number }> = ({ r, dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const s = sp(0, 10);
  const sweep = interpolate(f, [4, 22], [-30, 130], clamp);
  return (
    <div style={{ position: "absolute", top: LOW + 40, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: fadeOut(f, dur) }}>
      <div style={{ position: "relative", overflow: "hidden", display: "flex", alignItems: "center", gap: 8, borderRadius: 999, padding: "16px 40px 16px 18px", background: "white", transform: `scale(${s})`, boxShadow: SHADOW }}>
        <div style={{ width: 92, height: 92, borderRadius: "50%", background: "#111", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 76, color: "white", marginTop: 6 }}>{r.n}</span>
        </div>
        <span style={{ fontFamily: BEBAS, fontSize: 82, color: "#111", letterSpacing: 1.5, marginTop: 6 }}>
          {N(`-RAUND · ${r.topic}`)}
        </span>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${sweep}%`, width: "18%", background: "linear-gradient(90deg, transparent, rgba(0,0,0,0.08), transparent)", transform: "skewX(-20deg)" }} />
      </div>
    </div>
  );
};

const Panel: React.FC<{ side: "rep" | "sch"; text: string; at: number; verdictAt: number }> = ({ side, text, at, verdictAt }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const s = sp(at, 13);
  const good = side === "rep";
  const c = good ? GREEN : RED;
  const v = sp(verdictAt + (good ? 0 : 5), 9);
  const dimmed = interpolate(f, [verdictAt + 5, verdictAt + 14], [1, good ? 1 : 0.55], clamp);
  return (
    <div style={{ position: "relative", width: 476, height: 330, borderRadius: 30, overflow: "visible", transform: `translateY(${(1 - s) * 120}px) scale(${0.85 + 0.15 * s})`, opacity: Math.min(1, s * 1.4) }}>
      <div style={{ ...glass, position: "absolute", inset: 0, borderRadius: 30, borderColor: `${c}88`, opacity: dimmed }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 86, borderRadius: "30px 30px 0 0", background: c, display: "flex", alignItems: "center", justifyContent: "center", opacity: dimmed }}>
        <span style={{ fontFamily: BEBAS, fontSize: 66, color: "white", letterSpacing: 2, marginTop: 6 }}>{good ? "REPETITOR" : "MAKTAB"}</span>
      </div>
      <div style={{ position: "absolute", left: 26, right: 26, top: 106, bottom: 20, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", opacity: dimmed }}>
        <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 46, lineHeight: 1.15, color: "white" }}>{N(text)}</span>
      </div>
      <div style={{ position: "absolute", right: -18, top: -26, width: 96, height: 96, borderRadius: "50%", background: c, border: "5px solid white", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${v}) rotate(${(1 - v) * -60}deg)`, boxShadow: SHADOW }}>
        <svg width={52} height={52} viewBox="0 0 24 24">
          {good ? (
            <path d="M4 12.5l5 5L20 6.5" fill="none" stroke="white" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="white" strokeWidth={3.6} strokeLinecap="round" />
          )}
        </svg>
      </div>
    </div>
  );
};

export const Score: React.FC<{ rep: number; at: number; big?: boolean }> = ({ rep, at, big }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const s = sp(at - 4, 12);
  const flip = interpolate(f, [at, at + 8], [0, 1], { ...clamp, easing: EASE });
  const shown = rep - 1 + (flip > 0.5 ? 1 : 0);
  const k = big ? 1.6 : 1;
  return (
    <div style={{ display: "flex", justifyContent: "center", transform: `scale(${s * k})` }}>
      <div style={{ ...glass, display: "flex", alignItems: "center", gap: 22, borderRadius: 999, padding: "10px 34px" }}>
        <span style={{ fontFamily: BEBAS, fontSize: 52, color: GREEN, marginTop: 4 }}>REPETITOR</span>
        <span style={{ display: "inline-block", fontFamily: BEBAS, fontSize: 76, color: "white", marginTop: 6, transform: `scaleY(${Math.abs(1 - 2 * flip) * 0.7 + 0.3})` }}>{shown}</span>
        <span style={{ fontFamily: BEBAS, fontSize: 76, color: "rgba(255,255,255,0.6)", marginTop: 6 }}>:</span>
        <span style={{ fontFamily: BEBAS, fontSize: 76, color: "white", marginTop: 6 }}>0</span>
        <span style={{ fontFamily: BEBAS, fontSize: 52, color: RED, marginTop: 4 }}>MAKTAB</span>
      </div>
    </div>
  );
};

/* ---------- Round card: two panels + verdict + score ---------- */
export const RoundCard: React.FC<{ r: Round; dur: number }> = ({ r, dur }) => {
  const f = useCurrentFrame();
  const verdict = Math.round(dur * 0.55);
  return (
    <div style={{ position: "absolute", top: LOW + 30, left: 0, right: 0, opacity: fadeOut(f, dur) }}>
      <div style={{ display: "flex", justifyContent: "center", gap: 36 }}>
        <Panel side="rep" text={r.rep} at={0} verdictAt={verdict} />
        <Panel side="sch" text={r.sch} at={7} verdictAt={verdict} />
      </div>
      <div style={{ marginTop: 40 }}>
        <Score rep={r.n} at={verdict + 10} />
      </div>
    </div>
  );
};

/* ---------- Lens cards ---------- */
export const LensCard: React.FC<{ kind: "in" | "out"; dur: number }> = ({ kind, dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const s = sp(0, 13);
  const c = kind === "in" ? GREEN : RED;
  const draw = interpolate(f, [6, 30], [0, 1], { ...clamp, easing: EASE });
  const flow = -f * 4;
  const cx = 440;
  const ys = [70, 115, 160, 205, 250];
  const lens =
    kind === "in"
      ? `M${cx} 30 Q${cx + 70} 160 ${cx} 290 Q${cx - 70} 160 ${cx} 30 Z`
      : `M${cx - 40} 30 L${cx + 40} 30 Q${cx + 8} 160 ${cx + 40} 290 L${cx - 40} 290 Q${cx - 8} 160 ${cx - 40} 30 Z`;
  return (
    <div style={{ position: "absolute", top: LOW + 30, left: 40, right: 40, height: 520, opacity: fadeOut(f, dur), transform: `translateY(${(1 - s) * 140}px)` }}>
      <div style={{ ...glass, position: "absolute", inset: 0, borderRadius: 36 }} />
      <div style={{ position: "absolute", top: 26, left: 0, right: 0, textAlign: "center" }}>
        <span style={{ fontFamily: BEBAS, fontSize: 78, color: c, letterSpacing: 1.5 }}>{N(kind === "in" ? "YIG‘MA LINZA" : "SOCHMA LINZA")}</span>
        <span style={{ fontFamily: BEBAS, fontSize: 78, color: "white", letterSpacing: 1.5 }}>{" = "}{kind === "in" ? "REPETITOR" : "MAKTAB"}</span>
      </div>
      <svg style={{ position: "absolute", left: 60, top: 140 }} width={880} height={330} viewBox="0 0 880 330">
        {ys.map((y, i) => {
          const tx = kind === "in" ? cx + 300 : cx + 400;
          const ty = kind === "in" ? 160 : 160 + (y - 160) * 2.6;
          const d = `M10 ${y} L${cx} ${y} L${tx} ${ty}`;
          return (
            <g key={i}>
              <path d={d} fill="none" stroke={c} strokeOpacity={0.3} strokeWidth={6} strokeDasharray={1000} strokeDashoffset={(1 - draw) * 1000} />
              <path d={d} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeDasharray="18 26" strokeDashoffset={flow} opacity={draw} />
            </g>
          );
        })}
        <path d={lens} fill="rgba(180,220,255,0.25)" stroke="white" strokeWidth={5} />
        {kind === "in" && (
          <g opacity={draw}>
            <circle cx={cx + 300} cy={160} r={22 + Math.sin(f * 0.4) * 5} fill={c} opacity={0.35} />
            <circle cx={cx + 300} cy={160} r={14} fill="white" />
            <text x={cx + 300} y={232} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={34} fill="white">{N("o‘qishga kirish")}</text>
          </g>
        )}
      </svg>
    </div>
  );
};

/* ---------- Final score 5:0 ---------- */
export const Final: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  return (
    <div style={{ position: "absolute", top: LOW + 60, left: 0, right: 0, opacity: fadeOut(f, dur) }}>
      <div style={{ textAlign: "center", transform: `scale(${sp(0, 12)})` }}>
        <span style={{ fontFamily: BEBAS, fontSize: 70, color: "white", letterSpacing: 3, textShadow: SHADOW }}>{N("YAKUNIY HISOB")}</span>
      </div>
      <div style={{ marginTop: 70 }}>
        <Score rep={5} at={-20} big />
      </div>
      <div style={{ textAlign: "center", marginTop: 90, transform: `scale(${sp(14, 12)})` }}>
        <span style={{ ...glass, display: "inline-block", borderRadius: 26, padding: "16px 34px", fontFamily: INTER, fontWeight: 700, fontSize: 44, color: "white" }}>
          {N("Bitta maqsad — kuchli natija")}
        </span>
      </div>
    </div>
  );
};

/* ---------- Share + subscribe ---------- */
export const Share: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const s = sp(0, 11);
  const wig = Math.sin(f * 0.5) * 6;
  return (
    <div style={{ position: "absolute", top: LOW + 60, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: fadeOut(f, dur) }}>
      <div style={{ ...glass, display: "flex", alignItems: "center", gap: 26, borderRadius: 999, padding: "22px 46px 22px 26px", transform: `scale(${s})` }}>
        <div style={{ width: 96, height: 96, borderRadius: "50%", background: "white", display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${wig}deg)` }}>
          <svg width={54} height={54} viewBox="0 0 24 24">
            <path d="M3 11.5L21 4l-6.5 17-3-7.5z" fill="#111" />
          </svg>
        </div>
        <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 52, color: "white" }}>{N("Ota-onalarga ulashing")}</span>
      </div>
    </div>
  );
};

export const Cta: React.FC<{ dur: number; clickAt: number }> = ({ dur, clickAt }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const clicked = f >= clickAt;
  const press = interpolate(f, [clickAt - 2, clickAt + 1, clickAt + 7], [1, 0.9, 1], clamp);
  const cur = interpolate(f, [16, clickAt - 2], [220, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: LOW + 60, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 34, opacity: fadeOut(f, dur) }}>
      <div style={{ fontFamily: BEBAS, fontSize: 64, color: "white", letterSpacing: 2, textShadow: SHADOW, transform: `scale(${sp(0, 12)})`, textAlign: "center" }}>
        {N("KEYINGI VIDEO: O‘QITUVCHILAR SOLISHTIRUVI")}
      </div>
      <div style={{ position: "relative", transform: `scale(${sp(8, 12)})` }}>
        <div style={{ transform: `scale(${press})`, background: clicked ? "rgba(20,24,34,0.6)" : "white", border: "2px solid white", backdropFilter: "blur(12px)", color: clicked ? "white" : "#111", borderRadius: 999, padding: "22px 56px", fontFamily: INTER, fontWeight: 800, fontSize: 50, whiteSpace: "nowrap", boxShadow: "0 14px 36px rgba(0,0,0,0.4)" }}>
          {clicked ? N("✓ Obuna bo‘ldingiz") : N("Obuna bo‘ling")}
        </div>
        <svg width={70} height={70} viewBox="0 0 24 24" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: 50 + cur, marginTop: 8, opacity: f > 12 && f < clickAt + 18 ? 1 : 0, transform: `scale(${press})` }}>
          <path d="M4 2l16 9-7 1.5L9.5 20z" fill="white" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};
