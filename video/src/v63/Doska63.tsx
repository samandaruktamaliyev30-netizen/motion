import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { D, N, clamp, EASE, sec, Paper, Ink, pop, DoskaHeader, DoskaHook, DoskaSub, Chip, Note, CAVEAT, FPS } from "../shared/Doska";

/**
 * v63 — kadrlar/52 "O'rtacha molyar massa: N₂ + O₂ aralashmasi, M = 29 → hajmiy ulushlar" (3 usul).
 * DOSKA format, no watermark. Cards below the chin (chin ≤ 960). No cuts.
 */
const F = (p: string) => staticFile(`v63/${p}`);
export const DOSKA63_DURATION = 3687;
const CT = 1070;
const CAP_TOP = 1000;

const B: React.FC<{ s: string }> = ({ s }) => <span style={{ color: D.blue }}>{s}</span>;
const Sb: React.FC<{ s: string; i: string }> = ({ s, i }) => (
  <span>
    {s}
    <sub style={{ fontSize: "0.5em" }}>{i}</sub>
  </span>
);
const Ans: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  const p = pop(t, at);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, background: D.ok, color: "white", borderRadius: 18, padding: "10px 24px", fontFamily: INTER, fontWeight: 900, fontSize: 38, transform: `scale(${p}) rotate(-2deg)`, opacity: Math.min(1, p * 2), boxShadow: "0 10px 24px rgba(47,158,106,0.35)" }}>
      {children}
    </div>
  );
};
const Sk: React.FC<{ on: number; children: React.ReactNode }> = ({ on, children }) => (
  <span style={{ position: "relative", display: "inline-block", opacity: 1 - 0.45 * on }}>
    {children}
    <span style={{ position: "absolute", left: -4, right: -4, top: "52%", height: 6, borderRadius: 3, background: D.no, transform: `scaleX(${on}) rotate(-8deg)`, transformOrigin: "left center" }} />
  </span>
);
const Brace: React.FC<{ t: number; at: number; h: number }> = ({ t, at, h }) => {
  const p = interpolate(t, [at, at + 10], [0, 1], { ...clamp, easing: EASE });
  return (
    <svg width={40} height={h} style={{ overflow: "visible" }}>
      <path d={`M34 4 Q14 4 14 ${h * 0.25} Q14 ${h / 2 - 6} 2 ${h / 2} Q14 ${h / 2 + 6} 14 ${h * 0.75} Q14 ${h - 4} 34 ${h - 4}`} fill="none" stroke={D.ink} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </svg>
  );
};
const Frac2: React.FC<{ t: number; at: number; num: React.ReactNode; den: React.ReactNode; size?: number }> = ({ t, at, num, den, size = 54 }) => {
  const bar = interpolate(t, [at, at + 10], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "middle" }}>
      <div style={{ minHeight: size * 1.1 }}><Ink t={t} at={at} size={size} dur={14}>{num}</Ink></div>
      <div style={{ alignSelf: "stretch", height: 5, borderRadius: 3, background: D.ink, transform: `scaleX(${bar})`, margin: "4px 0" }} />
      <div style={{ minHeight: size * 1.1 }}><Ink t={t} at={at + 8} size={size} dur={14}>{den}</Ink></div>
    </div>
  );
};

// ── 1. definition ─────────────────────────────────────────────────────────────
const Formula = () => {
  const A = sec(2.54);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(31.9)} top={CT} h={600} tab="O'rtacha molyar massa">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 80, right: 60, top: 40 }}>
            <Note t={t} at={4} size={32}>{N("Gazlar aralashmasi uchun:")}</Note>
          </div>
          <div style={{ position: "absolute", left: 70, top: 110, display: "flex", alignItems: "center", gap: 16 }}>
            <Ink t={t} at={r(10.8)} size={72} color={D.blue} dur={10}><Sb s="M" i="o'rt" /></Ink>
            <Ink t={t} at={r(11.6)} size={64} dur={6}>=</Ink>
            <Frac2 t={t} at={r(16.1)} num={<span><Sb s="M" i="1" />·<Sb s="n" i="1" /> + <Sb s="M" i="2" />·<Sb s="n" i="2" /></span>} den={<span><Sb s="n" i="1" /> + <Sb s="n" i="2" /></span>} size={54} />
          </div>
          <div style={{ position: "absolute", left: 70, top: 350, display: "flex", alignItems: "center", gap: 16 }}>
            <Ink t={t} at={r(25.0)} size={64} dur={6}>=</Ink>
            <Ink t={t} at={r(26.2)} size={64} dur={20}><Sb s="M" i="1" />·<B s="φ" /><sub style={{ fontSize: 30, color: D.blue }}>1</sub> + <Sb s="M" i="2" />·<B s="φ" /><sub style={{ fontSize: 30, color: D.blue }}>2</sub></Ink>
          </div>
          <div style={{ position: "absolute", left: 80, top: 480, display: "flex", gap: 14, alignItems: "center" }}>
            <Note t={t} at={r(13.1)} size={28} color={D.mute}>
              <span style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 40, color: D.blue, marginRight: 8 }}>φ</span>— {N("hajmiy (mol) ulush")}
            </Note>
            <Chip t={t} at={r(30.7)}>{N("g/mol")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 2. problem ───────────────────────────────────────────────────────────────
const Masala = () => {
  const A = sec(31.9);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(43.3)} top={CT} h={460} tab="Masala">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 80, top: 50, display: "flex", alignItems: "baseline", gap: 20 }}>
            <Ink t={t} at={r(35.1)} size={86} color={D.blue} dur={10}><Sb s="N" i="2" /></Ink>
            <Ink t={t} at={r(35.5)} size={70} dur={6}>+</Ink>
            <Ink t={t} at={r(35.7)} size={86} color={D.blue} dur={10}><Sb s="O" i="2" /></Ink>
            <Note t={t} at={r(35.9)} size={30} color={D.mute}>{N("aralashmasi")}</Note>
          </div>
          <div style={{ position: "absolute", left: 80, top: 190 }}>
            <Ink t={t} at={r(37.6)} size={80} dur={14}><Sb s="M" i="o'rt" /> = <B s="29" /></Ink>
          </div>
          <div style={{ position: "absolute", left: 80, top: 330 }}>
            <Chip t={t} at={r(40.4)} dark size={32}>{N("Har bir gazning hajmiy ulushi — ?")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 3. method 1: system ──────────────────────────────────────────────────────
const Usul1 = () => {
  const A = sec(43.36);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(75.8)} top={CT} h={680} tab="1-usul · tenglamalar sistemasi">
      {(t) => {
        const cross = interpolate(t, [r(62.3), r(63.2)], [0, 1], { ...clamp, easing: EASE });
        return (
          <>
            <div style={{ position: "absolute", left: 70, top: 40, display: "flex", alignItems: "center", gap: 10 }}>
              <Brace t={t} at={r(44.3)} h={190} />
              <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                <Ink t={t} at={r(44.3)} size={68} dur={30}>28<B s="x" /> + 32<B s="y" /> = 29</Ink>
                <Ink t={t} at={r(51.8)} size={68} dur={16}><B s="x" /> + <B s="y" /> = 1</Ink>
              </div>
              <div style={{ marginLeft: 30, display: "flex", flexDirection: "column", gap: 10 }}>
                <Note t={t} at={r(45.6)} size={26} color={D.mute}><B s="x" /> — <Sb s="N" i="2" /> {N("ulushi")}</Note>
                <Note t={t} at={r(48.9)} size={26} color={D.mute}><B s="y" /> — <Sb s="O" i="2" /> {N("ulushi")}</Note>
              </div>
            </div>
            <div style={{ position: "absolute", left: 90, top: 270, display: "flex", flexDirection: "column", gap: 4 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
                <Ink t={t} at={r(58.9)} size={58} dur={16}><Sk on={cross}>28x</Sk> + 28<B s="y" /> = 28</Ink>
                <Chip t={t} at={r(57.8)}>× 28</Chip>
              </div>
              <div style={{ width: 520 * interpolate(t, [r(61.5), r(62.2)], [0, 1], clamp), height: 5, background: D.ink, borderRadius: 3, margin: "4px 0" }} />
              <Ink t={t} at={r(64.2)} size={64} dur={14}>4<B s="y" /> = 1</Ink>
              <Ink t={t} at={r(69.6)} size={64} dur={14}><B s="y" /> = 1 : 4 = <B s="0,25" /></Ink>
            </div>
            <div style={{ position: "absolute", left: 80, top: 570, display: "flex", gap: 20 }}>
              <Ans t={t} at={r(72.9)}><Sb s="O" i="2" /> = 25%</Ans>
              <Ans t={t} at={r(74.6)}><Sb s="N" i="2" /> = 75%</Ans>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 4. method 2: Pearson ─────────────────────────────────────────────────────
const Usul2 = () => {
  const A = sec(75.84);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(96.0)} top={CT} h={680} tab="2-usul · Pirson usuli">
      {(t) => {
        const d1 = interpolate(t, [r(82.1), r(82.8)], [0, 1], { ...clamp, easing: EASE });
        const d2 = interpolate(t, [r(84.3), r(85.0)], [0, 1], { ...clamp, easing: EASE });
        const L = 150, M = 470, R = 790, T = 110, Bm = 400, C = (T + Bm) / 2;
        return (
          <>
            <svg width={940} height={680} style={{ position: "absolute", left: 0, top: 0 }}>
              <line x1={L + 70} y1={T + 10} x2={L + 70 + (R - L - 140) * d1} y2={T + 10 + (Bm - T - 20) * d1} stroke={D.sky} strokeWidth={6} strokeLinecap="round" />
              <line x1={L + 70} y1={Bm - 10} x2={L + 70 + (R - L - 140) * d2} y2={Bm - 10 - (Bm - T - 20) * d2} stroke={D.sky} strokeWidth={6} strokeLinecap="round" />
            </svg>
            <div style={{ position: "absolute", left: L - 80, top: T - 46, display: "flex", alignItems: "baseline", gap: 8 }}>
              <Ink t={t} at={r(78.5)} size={72}>28</Ink>
              <Note t={t} at={r(78.6)} size={26} color={D.mute}><Sb s="N" i="2" /></Note>
            </div>
            <div style={{ position: "absolute", left: L - 80, top: Bm - 46, display: "flex", alignItems: "baseline", gap: 8 }}>
              <Ink t={t} at={r(79.4)} size={72}>32</Ink>
              <Note t={t} at={r(79.5)} size={26} color={D.mute}><Sb s="O" i="2" /></Note>
            </div>
            <div style={{ position: "absolute", left: M - 60, top: C - 50, padding: "4px 22px", borderRadius: 18, background: "white", border: `3px solid ${D.ink}`, transform: `scale(${pop(t, r(80.4))})` }}>
              <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 76, color: D.ink, lineHeight: 1.1 }}>29</div>
            </div>
            {/* N₂ row: 32 − 29 = 3 ; O₂ row: 29 − 28 = 1 */}
            <div style={{ position: "absolute", left: R - 30, top: T - 46 }}>
              <Ink t={t} at={r(85.6)} size={80}>3</Ink>
            </div>
            <div style={{ position: "absolute", left: R - 30, top: Bm - 46 }}>
              <Ink t={t} at={r(83.8)} size={80}>1</Ink>
            </div>
            <div style={{ position: "absolute", left: R - 60, top: T + 50 }}>
              <Note t={t} at={r(84.3)} size={24} color={D.mute}>32 − 29</Note>
            </div>
            <div style={{ position: "absolute", left: R - 60, top: Bm + 50 }}>
              <Note t={t} at={r(82.1)} size={24} color={D.mute}>29 − 28</Note>
            </div>
            <div style={{ position: "absolute", left: 70, right: 60, top: 520, display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
              <Ink t={t} at={r(86.1)} size={56} dur={12}>3 + 1 = 4</Ink>
              <Ans t={t} at={r(91.4)}><Sb s="N" i="2" /> = 3/4 = 0,75</Ans>
              <Ans t={t} at={r(94.7)}><Sb s="O" i="2" /> = 1/4 = 0,25</Ans>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 5. method 3: formula with n ──────────────────────────────────────────────
const Usul3 = () => {
  const A = sec(96.0);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(115.5)} top={CT} h={560} tab="3-usul · formulaga qo'yamiz">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 80, top: 50, display: "flex", flexDirection: "column", gap: 16 }}>
            <Ink t={t} at={r(100.0)} size={70} dur={30}>28<B s="n" /> + 32(1 − <B s="n" />) = 29</Ink>
            <div style={{ display: "flex", gap: 30 }}>
              <Note t={t} at={r(101.3)} size={26} color={D.mute}><B s="n" /> — <Sb s="N" i="2" /> {N("ulushi")}</Note>
              <Note t={t} at={r(102.7)} size={26} color={D.mute}>(1 − <B s="n" />) — <Sb s="O" i="2" /> {N("ulushi")}</Note>
            </div>
            <Ink t={t} at={r(107.6)} size={70} dur={14}><B s="n" /> = 0,75</Ink>
          </div>
          <div style={{ position: "absolute", left: 80, top: 400, display: "flex", gap: 20 }}>
            <Ans t={t} at={r(112.0)}><Sb s="N" i="2" /> = 75%</Ans>
            <Ans t={t} at={r(114.3)}><Sb s="O" i="2" /> = 25%</Ans>
          </div>
        </>
      )}
    </Paper>
  );
};

const CH: [number, number, string][] = [
  [115.5, 118.26, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang"],
  [118.26, 121.7, "va izohda yana qaysi usullarni ko'rishni xohlaysiz — yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const STEPS = [2.54, 31.9, 43.36, 75.84, 96.0].map(sec);

const Plate = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, DOSKA63_DURATION], [1.0, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 600px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Doska63: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <DoskaHeader topic="O'rtacha molyar massa" steps={STEPS} end={DOSKA63_DURATION - 5 * FPS} />
    <DoskaHook kicker="Kimyo" title="Bitta masala — 3 usul" sub="— o'rtacha molyar massa" end={sec(2.5)} top={CT} />
    <Formula />
    <Masala />
    <Usul1 />
    <Usul2 />
    <Usul3 />
    <DoskaSub dur={DOSKA63_DURATION} top={1420} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);
