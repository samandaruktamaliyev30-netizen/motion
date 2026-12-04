import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import type { Metric, Uni } from "./data";

// v17 look (deliberately unlike the reference's split-screen with red tags):
// the speaker stays full-frame; each university arrives as a floating "photo card" that swings in
// in 3D below his chin, with a big outlined rank number and a live scorecard. Mint accent.
export const MINT = "#46F2C2";
const GOLD = "#FFD166";
const RED = "#FF5A6A";
const AMBER = "#FFB547";
export const LOW = 960; // chin ≤ 880
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SHADOW = "0 3px 8px rgba(0,0,0,0.5), 0 10px 30px rgba(0,0,0,0.45)";
const glass: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(10,16,22,0.76), rgba(10,16,22,0.54))",
  backdropFilter: "blur(18px) saturate(1.3)",
  border: "1.5px solid rgba(255,255,255,0.18)",
  boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
};
const useSp = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (d: number, damping = 13, stiffness = 120) => spring({ frame: f - d, fps, config: { damping, stiffness } });
};
const useIO = (dur: number, inF = 8, outF = 7) => {
  const f = useCurrentFrame();
  return Math.min(
    interpolate(f, [0, inF], [0, 1], { ...clamp, easing: EASE }),
    interpolate(f, [dur - outF, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) }),
  );
};

/* icons */
export const Icon: React.FC<{ name: Metric["icon"]; size?: number; color?: string }> = ({ name, size = 40, color = "white" }) => {
  const p = { fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {name === "pin" && <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" {...p} /><circle cx={12} cy={9.5} r={2.6} {...p} /></>}
      {name === "money" && <><rect x={2.5} y={6} width={19} height={12} rx={2} {...p} /><circle cx={12} cy={12} r={2.8} {...p} /><path d="M6 9v.01M18 15v.01" {...p} /></>}
      {name === "fire" && <path d="M12 22c4 0 7-2.8 7-6.8 0-4-3-6.2-4-9.2-1.5 2-2 3.5-2 5-1.5-1-2.5-3-2.5-5.5C7 7.5 5 11 5 15.2 5 19.2 8 22 12 22z" {...p} />}
      {name === "metro" && <><path d="M3 19L8 5l4 9 4-9 5 14" {...p} /></>}
    </svg>
  );
};

/* ---------- HOOK ---------- */
export const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const words = ["6 TA", "TIBBIYOT", "OLIYGOHI"];
  const chips: [Metric["icon"], string][] = [["money", "Kontrakt"], ["pin", "Joylashuv"]];
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 44%, rgba(0,0,0,0.5) 58%, rgba(0,0,0,0.6) 100%)" }} />
      <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", textShadow: SHADOW }}>
        <div style={{ display: "flex", gap: 22 }}>
          {words.map((w, i) => {
            const s = sp(i * 5, 11, 200);
            return (
              <span key={w} style={{ fontFamily: BEBAS, fontSize: i === 0 ? 150 : 128, lineHeight: 1, color: i === 0 ? MINT : "white", transform: `translateY(${(1 - s) * 120}px) scale(${0.6 + s * 0.4})`, opacity: Math.min(1, s * 1.4), display: "inline-block" }}>
                {N(w)}
              </span>
            );
          })}
        </div>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 44, color: "white", marginTop: 4, opacity: sp(16), letterSpacing: 2 }}>{N("qaysi biri eng qulay?")}</div>
        <div style={{ display: "flex", gap: 18, marginTop: 22 }}>
          {chips.map(([ic, t], i) => (
            <div key={t} style={{ ...glass, borderRadius: 999, padding: "12px 26px", display: "flex", alignItems: "center", gap: 12, transform: `scale(${sp(24 + i * 6, 10)})` }}>
              <Icon name={ic} size={42} color={MINT} />
              <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 38, color: "white" }}>{N(t)}</span>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- criteria: NOT quality, but contract + location ---------- */
export const Criteria: React.FC<{ dur: number; at: number[] }> = ({ dur, at }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const p = useIO(dur);
  const strike = interpolate(f, [at[1] + 6, at[1] + 16], [0, 1], { ...clamp, easing: EASE });
  const row = (ic: Metric["icon"], t: string, d: number) => (
    <div style={{ ...glass, borderRadius: 24, padding: "16px 30px", display: "flex", alignItems: "center", gap: 18, borderColor: MINT, transform: `scale(${sp(d, 10)})` }}>
      <Icon name={ic} size={52} color={MINT} />
      <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 48, color: "white" }}>{N(t)}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: LOW + 40, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <div style={{ ...glass, borderRadius: 24, padding: "14px 30px", opacity: f >= at[1] + 16 ? 0.6 : 1, transform: `scale(${sp(at[0], 10)})` }}>
        <span style={{ position: "relative", fontFamily: INTER, fontWeight: 700, fontSize: 44, color: "white" }}>
          {N("Ta’lim sifati")}
          <span style={{ position: "absolute", left: -8, right: -8, top: "52%", height: 6, background: RED, borderRadius: 3, transformOrigin: "left", transform: `scaleX(${strike})` }} />
        </span>
      </div>
      <div style={{ display: "flex", gap: 18 }}>
        {row("money", "Kontrakt", at[2])}
        {row("pin", "Joylashuv", at[3])}
      </div>
    </div>
  );
};

/* ---------- university card: B-roll photo card + rank + scorecard ---------- */
const CW = 900;
const CH = Math.round((CW * 800) / 1080);
const verdictColor = (g: boolean | null) => (g === true ? MINT : g === false ? RED : AMBER);
export const UniCard: React.FC<{ u: Uni }> = ({ u }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const dur = u.to - u.from;
  const inn = sp(0, 14, 110);
  const out = interpolate(f, [dur - 8, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const ry = (1 - inn) * -55 + out * 50;
  const tx = (1 - inn) * -700 + out * 900;
  const rank = sp(6, 9, 180);
  const name = sp(10);
  const drift = interpolate(f, [0, dur], [1.04, 1.12], clamp); // slow push inside the photo
  const metrics = u.metrics;
  return (
    <div style={{ position: "absolute", top: LOW + 20, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", perspective: 1600 }}>
      <div style={{ position: "relative", width: CW, transform: `translateX(${tx}px) rotateY(${ry}deg) rotateZ(${(1 - inn) * -4}deg)` }}>
        <div style={{ width: CW, height: CH, borderRadius: 34, overflow: "hidden", border: "5px solid white", boxShadow: "0 30px 70px rgba(0,0,0,0.55)" }}>
          <div style={{ width: "100%", height: "100%", transform: `scale(${drift})` }}>
            <Video src={staticFile("v17/broll.mp4")} muted trimBefore={u.trim} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </div>
        {/* big outlined rank number hanging off the left edge */}
        <div style={{ position: "absolute", left: -46, top: -70, fontFamily: BEBAS, fontSize: 230, lineHeight: 1, color: "transparent", WebkitTextStroke: `6px ${MINT}`, transform: `scale(${rank}) rotate(${(1 - rank) * -30}deg)`, textShadow: `0 0 30px rgba(70,242,194,0.4)` }}>
          {u.rank}
        </div>
        {/* name ribbon */}
        <div style={{ position: "absolute", left: 120, top: -34, background: "white", borderRadius: 16, padding: "6px 26px", transform: `translateY(${(1 - name) * -30}px)`, opacity: name, boxShadow: "0 10px 24px rgba(0,0,0,0.35)" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 62, lineHeight: 1, color: "#0B1410", letterSpacing: 2 }}>{N(u.name)}</span>
        </div>
        {/* scorecard */}
        <div style={{ position: "absolute", left: 22, right: 22, bottom: 22, display: "flex", flexWrap: "wrap", gap: 12 }}>
          {metrics.map((m) => {
            const s = sp(m.at, 11, 180);
            const c = verdictColor(m.good);
            return (
              <div key={m.label} style={{ ...glass, borderRadius: 20, padding: "10px 18px", display: "flex", alignItems: "center", gap: 12, borderColor: c, opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px) scale(${0.8 + s * 0.2})` }}>
                <Icon name={m.icon} size={40} color={c} />
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 24, color: "rgba(255,255,255,0.75)" }}>{N(m.label)}</span>
                  <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 34, color: "white" }}>{N(m.value)}</span>
                </div>
                <div style={{ width: 16, height: 16, borderRadius: 8, background: c, boxShadow: `0 0 12px ${c}` }} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------- final comparison table ---------- */
const ROWS: [string, string, boolean | null, string, boolean | null][] = [
  ["TOSHMI", "past", true, "yaxshi", true],
  ["AKFA · CAU", "juda baland", false, "chekkada", false],
  ["Profi", "36–40 mln", false, "noqulay", false],
  ["EMU", "45 mln", false, "markazda", true],
  ["Alfraganus", "32 mln", null, "chekkada", false],
  ["KIUT", "29 mln", true, "metro yonida", true],
];
export const Table: React.FC<{ dur: number; kiutAt: number }> = ({ dur, kiutAt }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const p = useIO(dur);
  const hl = sp(kiutAt + 10, 12);
  const crown = sp(kiutAt + 18, 8);
  const cell = (t: string, g: boolean | null) => (
    <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 14, height: 14, borderRadius: 7, background: verdictColor(g), flexShrink: 0 }} />
      <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "white", whiteSpace: "nowrap" }}>{N(t)}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: LOW + 10, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p, transform: `translateY(${(1 - p) * 50}px)` }}>
      <div style={{ ...glass, borderRadius: 32, padding: "20px 26px", width: 960, display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ display: "flex", padding: "0 18px 6px", gap: 10 }}>
          <span style={{ width: 280, fontFamily: INTER, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.6)" }}>{N("Oliygoh")}</span>
          <span style={{ flex: 1, display: "flex", gap: 8, alignItems: "center", fontFamily: INTER, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.6)" }}><Icon name="money" size={30} color="rgba(255,255,255,0.6)" />{N("Kontrakt")}</span>
          <span style={{ flex: 1, display: "flex", gap: 8, alignItems: "center", fontFamily: INTER, fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.6)" }}><Icon name="pin" size={30} color="rgba(255,255,255,0.6)" />{N("Joylashuv")}</span>
        </div>
        {ROWS.map(([n, c, cg, l, lg], i) => {
          const s = sp(i * 4, 13);
          const isK = n === "KIUT";
          const dim = f > kiutAt + 10 && !isK ? 0.45 : 1;
          return (
            <div key={n} style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, padding: "12px 18px", borderRadius: 18, background: isK ? `rgba(70,242,194,${0.18 * hl})` : "rgba(255,255,255,0.05)", border: isK ? `2px solid rgba(70,242,194,${hl})` : "2px solid transparent", opacity: Math.min(s, 1) * dim, transform: `translateX(${(1 - s) * 80}px) scale(${isK ? 1 + hl * 0.04 : 1})` }}>
              <span style={{ width: 270, fontFamily: BEBAS, fontSize: 48, lineHeight: 1, color: isK ? MINT : "white", letterSpacing: 1 }}>
                <span style={{ color: "rgba(255,255,255,0.45)", marginRight: 10 }}>{i + 1}</span>
                {N(n)}
              </span>
              {cell(c, cg)}
              {cell(l, lg)}
              {isK ? (
                <svg width={60} height={50} viewBox="0 0 24 20" style={{ position: "absolute", right: -22, top: -26, transform: `scale(${crown}) rotate(${(1 - crown) * 40 + 14}deg)` }}>
                  <path d="M2 17L4 5l5 5 3-8 3 8 5-5 2 12z" fill={GOLD} stroke="#7A5200" strokeWidth={1} strokeLinejoin="round" />
                </svg>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ---------- CTA: which university? + subscribe ---------- */
export const Cta: React.FC<{ dur: number; clickAt: number }> = ({ dur, clickAt }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const names = ["TOSHMI", "CAU", "Profi", "EMU", "Alfraganus", "KIUT"];
  const clicked = f >= clickAt;
  const press = interpolate(f, [clickAt - 2, clickAt + 1, clickAt + 7], [1, 0.9, 1], clamp);
  const cur = interpolate(f, [40, clickAt - 2], [220, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: LOW + 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 20, opacity: out }}>
      <div style={{ fontFamily: BEBAS, fontSize: 84, color: "white", textShadow: SHADOW, transform: `scale(${sp(0, 10)})` }}>{N("SIZ QAYSI BIRINI TANLAYSIZ?")}</div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, width: 940 }}>
        {names.map((n, i) => (
          <div key={n} style={{ ...glass, borderRadius: 999, padding: "12px 26px", transform: `scale(${sp(6 + i * 3, 10)})`, borderColor: n === "KIUT" ? MINT : "rgba(255,255,255,0.18)" }}>
            <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, color: "white" }}>{N(n)}</span>
          </div>
        ))}
      </div>
      <div style={{ position: "relative", marginTop: 10, transform: `scale(${sp(30, 12)})` }}>
        <div style={{ transform: `scale(${press})`, background: clicked ? "rgba(20,24,34,0.55)" : "white", border: "2px solid white", backdropFilter: "blur(12px)", color: clicked ? "white" : "#111", borderRadius: 999, padding: "22px 56px", fontFamily: INTER, fontWeight: 800, fontSize: 48, whiteSpace: "nowrap", boxShadow: "0 14px 36px rgba(0,0,0,0.4)" }}>
          {clicked ? N("✓ Obuna bo‘ldingiz") : N("Obuna bo‘ling")}
        </div>
        <svg width={70} height={70} viewBox="0 0 24 24" style={{ position: "absolute", left: "50%", top: "50%", marginLeft: 50 + cur, marginTop: 8, opacity: f > 34 && f < clickAt + 18 ? 1 : 0, transform: `scale(${press})` }}>
          <path d="M4 2l16 9-7 1.5L9.5 20z" fill="white" stroke="#111" strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 46%, rgba(0,0,0,0.3) 60%, rgba(0,0,0,0.2) 100%)" }} />
);
