import React from "react";
import { AbsoluteFill, Easing, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { at, FULL, LOW, M, MEBEL, SHART, STEPS, WIPES } from "./timeline";

/* A.D.C palette kinetic style: near-black glass, gold accent (as the A.D.C logo), giant outlined step numbers,
   words that slide up one by one, gold wipes that hide every cut. No red. */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EO = Easing.bezier(0.16, 1, 0.3, 1);
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: EO });
const sp = (f: number, d = 0, damping = 15, stiffness = 180) => spring({ frame: f - d, fps: 30, config: { damping, stiffness, mass: 0.7 } });
const F = (p: string) => staticFile(`v22/${p}`);

export const LIME = "#E2BE7A"; // A.D.C gold (name kept for the accent role)
const GOLD2 = "#B8893C";
const GOLDG = `linear-gradient(135deg, #F6DFA6 0%, ${LIME} 45%, ${GOLD2} 100%)`;
const INK = "#111113";
const MUTED = "#A3A894";
const AMBER = "#FFB547";

const glass: React.CSSProperties = {
  position: "relative",
  background: "linear-gradient(150deg, rgba(28,27,24,0.92), rgba(14,14,15,0.9))",
  backdropFilter: "blur(16px)",
  border: "1.5px solid rgba(226,190,122,0.4)",
  borderRadius: 28,
  boxShadow: "0 28px 70px rgba(0,0,0,0.55)",
  overflow: "hidden",
};
const T: React.FC<{ s: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, w = 800, c = "white", children, style }) => (
  <span style={{ fontFamily: INTER, fontWeight: w, fontSize: s, color: c, letterSpacing: -s * 0.035, lineHeight: 1.02, ...style }}>{children}</span>
);
/** words slide up one by one out of a mask */
const Words: React.FC<{ text: string; f: number; d?: number; s: number; w?: number; c?: string; gap?: number }> = ({ text, f, d = 0, s, w = 900, c = "white", gap = 4 }) => (
  <span style={{ display: "inline-flex", flexWrap: "wrap", gap: `0 ${s * 0.25}px` }}>
    {N(text).split(" ").map((word, i) => {
      const p = k(f, d + i * gap, d + i * gap + 14);
      return (
        <span key={i} style={{ display: "inline-block", overflow: "hidden", paddingBottom: s * 0.08 }}>
          <span style={{ display: "inline-block", transform: `translateY(${(1 - p) * 110}%)` }}>
            <T s={s} w={w} c={c}>{word}</T>
          </span>
        </span>
      );
    })}
  </span>
);
const Icon: React.FC<{ size: number; c?: string; w?: number; children: React.ReactNode }> = ({ size, c = LIME, w = 2, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const Low: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);

/* ───────── Lime wipe: a diagonal lime panel sweeps across and fully covers the frame in its middle third ───────── */
export const Wipes: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {WIPES.map(([a, b], i) => {
        if (f < a || f > b) return null;
        const p = (f - a) / (b - a);
        // one continuous sweep from right to left; the frame is fully covered only for an instant at the cut
        const x = interpolate(p, [0, 1], [135, -135], { easing: Easing.inOut(Easing.sin) });
        return (
          <AbsoluteFill key={i} style={{ pointerEvents: "none" }}>
            <div style={{ position: "absolute", top: -400, bottom: -400, left: `${x - 20}%`, width: "140%", background: GOLDG, transform: "skewX(-12deg)" }} />
            <div style={{ position: "absolute", top: -400, bottom: -400, left: `${x - 34}%`, width: "16%", background: INK, opacity: 0.9, transform: "skewX(-12deg)" }} />
            <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", opacity: p > 0.42 && p < 0.58 ? 1 : 0 }}>
              <span style={{ fontFamily: "Bebas Neue", fontSize: 220, letterSpacing: 8, color: INK, lineHeight: 1 }}>A.D.C</span>
            </AbsoluteFill>
          </AbsoluteFill>
        );
      })}
    </>
  );
};

/* ───────── Hook (below the chin): two-line headline in a gold frame — "REMONTDAN SO‘NG / NIMAGA EGA BO‘LASIZ?" ───────── */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const dur = M.hook.to - M.hook.from;
  const out = 1 - k(f, dur - 6, dur);
  const box = sp(f, 0, 16, 160);
  const line = k(f, 4, 22);
  const q = sp(f, at(2.6), 10, 220);
  const shine = interpolate(f, [at(2.2), at(2.2) + 24], [-30, 130], cl);
  const corner = (pos: React.CSSProperties, b1: string, b2: string) => (
    <div style={{ position: "absolute", width: 44 * line, height: 44 * line, ...pos, [b1]: `4px solid ${LIME}`, [b2]: `4px solid ${LIME}` }} />
  );
  return (
    <Low style={{ opacity: out }}>
      <div style={{ position: "relative", width: 960, padding: "34px 30px 38px", borderRadius: 30, background: "linear-gradient(150deg, rgba(28,27,24,0.88), rgba(12,12,13,0.86))", backdropFilter: "blur(14px)", boxShadow: "0 30px 80px rgba(0,0,0,0.6)", transform: `translateY(${(1 - box) * 90}px) scale(${0.9 + 0.1 * box})`, opacity: Math.min(1, box * 1.5), overflow: "hidden" }}>
        {/* double gold frame */}
        <div style={{ position: "absolute", inset: 0, borderRadius: 30, border: "2px solid rgba(226,190,122,0.75)", clipPath: `inset(0 ${(1 - line) * 50}% 0 ${(1 - line) * 50}%)` }} />
        <div style={{ position: "absolute", inset: 12, borderRadius: 22, border: "1px solid rgba(226,190,122,0.35)" }} />
        {corner({ left: 22, top: 22 }, "borderLeft", "borderTop")}
        {corner({ right: 22, top: 22 }, "borderRight", "borderTop")}
        {corner({ left: 22, bottom: 22 }, "borderLeft", "borderBottom")}
        {corner({ right: 22, bottom: 22 }, "borderRight", "borderBottom")}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          <Words text="REMONTDAN SO‘NG" f={f} d={6} s={80} gap={6} />
          <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 14 }}>
            <span style={{ display: "inline-block", overflow: "hidden", paddingBottom: 8 }}>
              <span style={{ display: "inline-block", transform: `translateY(${(1 - k(f, at(1.75), at(1.75) + 16)) * 110}%)`, fontFamily: INTER, fontWeight: 900, fontSize: 70, letterSpacing: -2.5, lineHeight: 1.04, whiteSpace: "nowrap", background: GOLDG, WebkitBackgroundClip: "text", color: "transparent" }}>
                {N("NIMAGA EGA BO‘LASIZ")}
              </span>
            </span>
            <div style={{ flexShrink: 0, width: 70, height: 70, borderRadius: 35, background: GOLDG, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q}) rotate(${(1 - q) * -90}deg)` }}>
              <T s={60} w={900} c={INK}>?</T>
            </div>
          </div>
        </div>
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "16%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.16), transparent)", transform: "skewX(-20deg)" }} />
      </div>
    </Low>
  );
};

/* ───────── "Not just wallpaper or laminate" (below the chin) ───────── */
export const Emas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const R = M.emas;
  const s = sp(f, 0, 15);
  const rows: [number, string, React.ReactNode][] = [
    [5.28, "Devorga oboy yopishtirish", <><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M4 8h16M9 3v18" /></>],
    [6.54, "Polga laminat yotqizish", <><path d="M3 17l9-5 9 5-9 5z" /><path d="M7.5 14.5l9 5M12 12l9 5" /></>],
  ];
  const stamp = sp(f, at(7.9) - R.from, 10, 220);
  const out = 1 - k(f, dur - 6, dur);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ ...glass, width: 880, padding: "26px 34px 30px", transform: `translateY(${(1 - s) * 80}px)` }}>
        <T s={30} w={600} c={MUTED}>{N("Remont pod klyuch — bu shunchaki…")}</T>
        {rows.map(([t, l, ic], i) => {
          const p = sp(f, at(t) - R.from, 14);
          const strike = k(f, at(t) - R.from + 12, at(t) - R.from + 24);
          return (
            <div key={i} style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 60}px)` }}>
              <div style={{ width: 62, height: 62, borderRadius: 18, background: "rgba(226,190,122,0.14)", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon size={36}>{ic}</Icon></div>
              <div style={{ position: "relative" }}>
                <T s={42} w={800} c={strike > 0.5 ? MUTED : "white"}>{N(l)}</T>
                <div style={{ position: "absolute", left: -6, top: "52%", height: 6, width: `calc(${strike * 100}% + 12px)`, background: GOLDG, borderRadius: 3 }} />
              </div>
            </div>
          );
        })}
        <div style={{ position: "absolute", right: 26, bottom: 26, padding: "10px 26px", border: `5px solid ${LIME}`, borderRadius: 16, transform: `rotate(-10deg) scale(${2.2 - 1.2 * stamp})`, opacity: stamp }}>
          <T s={64} w={900} c={LIME}>{N("EMAS")}</T>
        </div>
      </div>
    </Low>
  );
};

/* ───────── Voice-over block: 5 steps + furniture note + contract ───────── */
const Clip: React.FC<{ src: string; dur: number; zoom?: [number, number] }> = ({ src, dur, zoom = [1.04, 1.12] }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], zoom, cl);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})` }}>
      <OffthreadVideo src={F(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};
const XF = 8;
const Dissolve: React.FC<{ first?: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{ opacity: first ? 1 : interpolate(f, [0, XF], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) }) }}>{children}</AbsoluteFill>;
};
/** B-roll pieces that dissolve into each other inside one step */
const Rolls: React.FC<{ items: [string, number][] }> = ({ items }) => {
  let t = 0;
  return (
    <>
      {items.map(([src, len], i) => {
        const a = t;
        t += len;
        return (
          <Sequence key={i} from={a} durationInFrames={len + (i < items.length - 1 ? XF : 0)} layout="none">
            <Dissolve first={i === 0}><Clip src={src} dur={len + XF} /></Dissolve>
          </Sequence>
        );
      })}
    </>
  );
};
const Shade: React.FC = () => <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(17,17,19,0.55) 0%, rgba(17,17,19,0) 22%, rgba(17,17,19,0) 45%, rgba(17,17,19,0.92) 100%)" }} />;

/** progress rail at the top: QADAM n/5 + 5 segments */
const Rail: React.FC<{ n: number; f: number }> = ({ n, f }) => (
  <div style={{ position: "absolute", top: 150, left: 70, right: 70, display: "flex", alignItems: "center", gap: 22 }}>
    <T s={30} w={800} c={LIME} style={{ letterSpacing: 4 }}>{N("QADAM")} {n}/5</T>
    <div style={{ flex: 1, display: "flex", gap: 10 }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.22)", overflow: "hidden" }}>
          <div style={{ width: `${i < n ? 100 : i === n ? k(f, 0, 20) * 100 : 0}%`, height: "100%", background: GOLDG }} />
        </div>
      ))}
    </div>
  </div>
);
/** giant outlined step number + title + sub + optional chips timed to the words */
const StepTitle: React.FC<{ n: number; title: string; sub: string; f: number; chips?: [number, string][] }> = ({ n, title, sub, f, chips = [] }) => {
  const num = sp(f, 0, 16, 150);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, bottom: 230 }}>
      <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 360, lineHeight: 0.8, letterSpacing: -20, color: "transparent", WebkitTextStroke: `4px ${LIME}`, transform: `translateX(${(1 - num) * -200}px)`, opacity: num }}>
        {String(n).padStart(2, "0")}
      </div>
      <div style={{ marginTop: 18 }}><Words text={title.toUpperCase()} f={f} d={4} s={104} /></div>
      <div style={{ marginTop: 10, opacity: k(f, 12, 24) }}><T s={40} w={600} c={MUTED}>{N(sub)}</T></div>
      {chips.length > 0 && (
        <div style={{ marginTop: 24, display: "flex", flexWrap: "wrap", gap: 12 }}>
          {chips.map(([d, c], i) => {
            const p = sp(f, d, 12, 220);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 22px", borderRadius: 40, background: "rgba(226,190,122,0.14)", border: `2px solid ${LIME}`, transform: `scale(${p})`, opacity: Math.min(1, p * 1.5) }}>
                <div style={{ width: 12, height: 12, borderRadius: 6, background: LIME }} />
                <T s={34} w={800}>{N(c)}</T>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/** step 2 has no footage: an animated wiring / pipe diagram */
const Wiring: React.FC<{ f: number }> = ({ f }) => {
  const p = (a: number) => k(f, a, a + 26);
  const L = 900;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, #22201B 0%, ${INK} 70%)` }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(226,190,122,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(226,190,122,0.06) 1px, transparent 1px)", backgroundSize: "54px 54px" }} />
      <svg width="1080" height="1920" viewBox="0 0 1080 1920" style={{ position: "absolute" }}>
        {/* room outline */}
        <path d="M140 330 H940 V1000 H140 Z" stroke="rgba(255,255,255,0.35)" strokeWidth={4} fill="none" strokeDasharray={L * 3} strokeDashoffset={L * 3 * (1 - p(0))} />
        {/* electric line */}
        <path d="M140 450 H560 V560 M560 450 H860 V620" stroke={LIME} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p(12))} />
        {/* water pipe */}
        <path d="M140 860 H420 V760 M420 860 H780 V720" stroke="#F4EBD8" strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={L} strokeDashoffset={L * (1 - p(32))} />
        {/* comms */}
        <path d="M940 380 H700 V700" stroke={GOLD2} strokeWidth={6} fill="none" strokeDasharray="14 12" strokeDashoffset={-f * 2} opacity={p(62)} />
        {[[560, 560], [860, 620]].map(([x, y], i) => (
          <g key={i} opacity={p(26 + i * 4)}><rect x={x - 26} y={y} width={52} height={52} rx={10} fill={INK} stroke={LIME} strokeWidth={4} /><circle cx={x - 8} cy={y + 26} r={4} fill={LIME} /><circle cx={x + 8} cy={y + 26} r={4} fill={LIME} /></g>
        ))}
        {[[420, 760], [780, 720]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={18} fill={INK} stroke="#F4EBD8" strokeWidth={6} opacity={p(48 + i * 4)} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** furniture & appliances: not always included */
const Mebel: React.FC<{ f: number }> = ({ f }) => {
  const items: [number, string][] = [[at(28.74) - MEBEL.from, "Mebel"], [at(29.54) - MEBEL.from, "Maishiy texnika"]];
  const q = sp(f, at(30.2) - MEBEL.from, 12, 200);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, bottom: 260 }}>
      <Words text="LEKIN…" f={f} s={110} c={LIME} />
      <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 16 }}>
        {items.map(([d, l], i) => {
          const p = sp(f, d, 13);
          return (
            <div key={i} style={{ ...glass, padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 80}px)` }}>
              <T s={50} w={900}>{N(l)}</T>
              <div style={{ width: 58, height: 58, borderRadius: 29, border: `4px solid ${AMBER}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}>
                <T s={40} w={900} c={AMBER}>?</T>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ marginTop: 22, opacity: q, transform: `translateY(${(1 - q) * 20}px)` }}>
        <T s={42} w={700} c={AMBER}>{N("har doim ham xizmatga kirmaydi")}</T>
      </div>
    </div>
  );
};

/** contract: an elegant dark document with gold frame, ticked items, highlighted line, gold signature and A.D.C seal */
const Shartnoma: React.FC<{ f: number }> = ({ f }) => {
  const s = sp(f, 0, 16, 140);
  const r = (sec: number) => at(sec) - SHART.from;
  const items = ["Demontaj va qora ishlar", "Kommunikatsiyalar", "Pardozlash", "Jihozlarni o‘rnatish"];
  const hl = k(f, r(32.6), r(33.1));
  const sign = k(f, r(33.0), r(33.9));
  const seal = sp(f, r(33.6), 10, 200);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, #2A251B 0%, ${INK} 72%)` }}>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <Words text="SHARTNOMADA" f={f} s={96} c={LIME} />
      </div>
      <div style={{ position: "absolute", top: 370, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k(f, 8, 20) }}>
        <T s={40} w={600} c={MUTED}>{N("hammasini aniq yozib oling")}</T>
      </div>
      <div style={{ position: "absolute", top: 500, left: 110, right: 110, transform: `translateY(${(1 - s) * 360}px) rotateX(${(1 - s) * 30}deg) rotate(${(1 - s) * -3}deg)`, opacity: Math.min(1, s * 1.4), transformOrigin: "50% 100%" }}>
        <div style={{ position: "relative", background: "linear-gradient(160deg, #1E1D1A, #141414)", borderRadius: 22, padding: "46px 48px 52px", boxShadow: "0 50px 100px rgba(0,0,0,0.7)", border: "1.5px solid rgba(226,190,122,0.55)" }}>
          <div style={{ position: "absolute", inset: 14, border: "1px solid rgba(226,190,122,0.3)", borderRadius: 14, pointerEvents: "none" }} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontFamily: "Bebas Neue", fontSize: 84, letterSpacing: 6, lineHeight: 1, background: GOLDG, WebkitBackgroundClip: "text", color: "transparent" }}>A.D.C</span>
            <div style={{ textAlign: "right" }}>
              <div><T s={38} w={900} c="white" style={{ letterSpacing: 4 }}>{N("SHARTNOMA")}</T></div>
              <div><T s={24} w={600} c={MUTED}>{N("Remont pod klyuch")}</T></div>
            </div>
          </div>
          <div style={{ marginTop: 22, height: 2, background: `linear-gradient(90deg, transparent, ${LIME}, transparent)` }} />
          {items.map((it, i) => {
            const p = sp(f, 10 + i * 5, 14);
            return (
              <div key={i} style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 18, opacity: p, transform: `translateX(${(1 - p) * 40}px)` }}>
                <div style={{ width: 40, height: 40, borderRadius: 20, background: GOLDG, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp(f, 14 + i * 5, 12, 220)})` }}>
                  <Icon size={24} c={INK} w={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>
                </div>
                <T s={36} w={700} c="white">{N(it)}</T>
              </div>
            );
          })}
          <div style={{ position: "relative", marginTop: 30, padding: "18px 22px", borderRadius: 14, border: "2px dashed rgba(226,190,122,0.6)" }}>
            <div style={{ position: "absolute", inset: 0, width: `${hl * 100}%`, background: "rgba(226,190,122,0.22)", borderRadius: 12 }} />
            <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <T s={36} w={800} c={LIME}>{N("Mebel va maishiy texnika")}</T>
              <T s={44} w={900} c={LIME}>?</T>
            </div>
          </div>
          <div style={{ marginTop: 40, display: "flex", alignItems: "flex-end", justifyContent: "space-between" }}>
            <div>
              <svg width="330" height="100" viewBox="0 0 330 100">
                <path d="M8 70 C 50 8, 80 96, 125 50 S 205 15, 235 60 S 300 76, 322 30" stroke={LIME} strokeWidth={5} fill="none" strokeLinecap="round" strokeDasharray={430} strokeDashoffset={430 * (1 - sign)} />
              </svg>
              <div style={{ width: 330, height: 2, background: "rgba(255,255,255,0.3)" }} />
              <T s={22} w={600} c={MUTED}>{N("imzo")}</T>
            </div>
            <div style={{ width: 170, height: 170, borderRadius: 85, border: `5px solid ${LIME}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${2.4 - 1.4 * seal}) rotate(${-14 + (1 - seal) * 30}deg)`, opacity: seal, boxShadow: "inset 0 0 0 8px rgba(226,190,122,0.25)" }}>
              <span style={{ fontFamily: "Bebas Neue", fontSize: 56, letterSpacing: 3, color: LIME, lineHeight: 1 }}>A.D.C</span>
              <T s={16} w={700} c={LIME} style={{ letterSpacing: 3 }}>{N("TASDIQLANDI")}</T>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const VoiceOver: React.FC = () => {
  const f = useCurrentFrame();
  const B = FULL.from;
  const rel = (fr: number) => fr - B;
  const step = (i: number) => STEPS[i];
  const seq = (from: number, to: number) => ({ from: rel(from), durationInFrames: to - from });
  const chipT = (sec: number, from: number) => at(sec) - from;
  return (
    <AbsoluteFill style={{ backgroundColor: INK }}>
      {/* 1 Demontaj */}
      <Sequence {...seq(step(0).from, step(0).to)} layout="none">
        <Rolls items={[["b_demo.mp4", step(0).to - step(0).from]]} />
        <Shade />
        <StepTitle n={1} title={step(0).title} sub={step(0).sub} f={f - rel(step(0).from)} />
      </Sequence>
      {/* 2 Kommunikatsiya */}
      <Sequence {...seq(step(1).from, step(1).to)} layout="none">
        <Wiring f={f - rel(step(1).from)} />
        <StepTitle n={2} title={step(1).title} sub={step(1).sub} f={f - rel(step(1).from)} chips={[[chipT(11.68, step(1).from), "Elektr"], [chipT(12.34, step(1).from), "Santexnika"], [chipT(13.56, step(1).from), "Kommunikatsiya"]]} />
      </Sequence>
      {/* 3 Pardozlash */}
      <Sequence {...seq(step(2).from, step(2).to)} layout="none">
        <Rolls items={[["b_tile2.mp4", 40], ["b_putty1.mp4", 40], ["b_putty2.mp4", step(2).to - step(2).from - 80]]} />
        <Shade />
        <StepTitle n={3} title={step(2).title} sub={step(2).sub} f={f - rel(step(2).from)} chips={[[chipT(15.62, step(2).from), "Pol"], [chipT(16.32, step(2).from), "Devor"], [chipT(17.02, step(2).from), "Shift"]]} />
      </Sequence>
      {/* 4 O'rnatish */}
      <Sequence {...seq(step(3).from, step(3).to)} layout="none">
        <Rolls items={[["b_door.mp4", 50], ["b_bath.mp4", 52], ["b_faucet.mp4", step(3).to - step(3).from - 102]]} />
        <Shade />
        <StepTitle n={4} title={step(3).title} sub={step(3).sub} f={f - rel(step(3).from)} chips={[[chipT(20.08, step(3).from), "Eshiklar"], [chipT(20.82, step(3).from), "Yoritish"], [chipT(21.56, step(3).from), "Santexnika jihozlari"]]} />
      </Sequence>
      {/* 5 Topshirish */}
      <Sequence {...seq(step(4).from, step(4).to)} layout="none">
        <Rolls items={[["b_room2.mp4", step(4).to - step(4).from]]} />
        <Shade />
        <StepTitle n={5} title={step(4).title} sub={step(4).sub} f={f - rel(step(4).from)} chips={[[chipT(26.28, step(4).from), "Tekshirildi"], [chipT(27.48, step(4).from), "Kalit topshirildi"]]} />
      </Sequence>
      {/* rail over the 5 steps */}
      {STEPS.map((s) => (
        <Sequence key={s.n} {...seq(s.from, s.to)} layout="none"><Rail n={s.n} f={f - rel(s.from)} /></Sequence>
      ))}
      {/* furniture note */}
      <Sequence {...seq(MEBEL.from, MEBEL.to)} layout="none">
        <Rolls items={[["b_sofa.mp4", 58], ["b_kitchen.mp4", MEBEL.to - MEBEL.from - 58]]} />
        <Shade />
        <Mebel f={f - rel(MEBEL.from)} />
      </Sequence>
      {/* contract */}
      <Sequence {...seq(SHART.from, SHART.to)} layout="none">
        <Shartnoma f={f - rel(SHART.from)} />
      </Sequence>
    </AbsoluteFill>
  );
};

/* ───────── CTA (below the chin): a comment with "+" gets typed and sent ───────── */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = sp(f, 0, 14);
  const typed = f > 12;
  const send = at(37.6) - M.cta.from;
  const sent = sp(f, send, 12, 220);
  const out = 1 - k(f, dur - 4, dur);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ marginBottom: 18, opacity: k(f, 0, 10) }}><Words text="KOMMENTARIYAGA" f={f} s={64} c="white" /></div>
      <div style={{ ...glass, width: 860, padding: "20px 22px", display: "flex", alignItems: "center", gap: 18, transform: `translateY(${(1 - s) * 80}px)` }}>
        <div style={{ width: 66, height: 66, borderRadius: 33, background: "#2A2E20", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon size={36} c={MUTED}><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" /></Icon>
        </div>
        <div style={{ flex: 1, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.08)", display: "flex", alignItems: "center", padding: "0 26px" }}>
          {typed ? <T s={54} w={900} c={LIME} style={{ transform: `scale(${sp(f, 12, 10, 240)})` }}>+</T> : <T s={30} w={500} c={MUTED}>{N("Izoh qoldiring…")}</T>}
        </div>
        <div style={{ width: 70, height: 70, borderRadius: 35, background: GOLDG, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${f >= send && f < send + 5 ? 0.85 : 1})` }}>
          <Icon size={34} c={INK} w={2.6}><path d="M5 12h14M13 6l6 6-6 6" /></Icon>
        </div>
      </div>
      <div style={{ marginTop: 18, alignSelf: "center", opacity: sent, transform: `translateY(${(1 - sent) * 30}px) scale(${0.8 + 0.2 * sent})` }}>
        <div style={{ padding: "14px 30px", borderRadius: 40, background: GOLDG, display: "flex", alignItems: "center", gap: 12 }}>
          <T s={44} w={900} c={INK}>{N("“+” qoldiring")}</T>
        </div>
      </div>
    </Low>
  );
};
