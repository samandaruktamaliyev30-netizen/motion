import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { D, N, clamp, EASE, sec, Paper, Ink, Nuc, Underline, pop, DoskaHeader, DoskaHook, DoskaSub, Chip, Note, CAVEAT, FPS } from "../shared/Doska";
import { Watermark } from "../shared/Watermark";

/**
 * v61 — kadrlar/50 "Izotoplar: mol ulushini topish — tenglamalar sistemasi va Pirson usuli" (Cl-35 / Cl-37, Ar = 35,5).
 * DOSKA format: MAVZU header, KIMYO hook, notebook cards below the chin (chin ≤ 918). No cuts.
 */
const F = (p: string) => staticFile(`v61/${p}`);
export const DOSKA61_DURATION = 2644;
const CT = 1060;
const CAP_TOP = 990;

const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y }}>{children}</div>
);
const B: React.FC<{ s: string }> = ({ s }) => <span style={{ color: D.blue }}>{s}</span>;
const Ans: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  const p = pop(t, at);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 12, background: D.ok, color: "white", borderRadius: 18, padding: "10px 24px", fontFamily: INTER, fontWeight: 900, fontSize: 40, transform: `scale(${p}) rotate(-2deg)`, opacity: Math.min(1, p * 2), boxShadow: "0 10px 24px rgba(47,158,106,0.35)" }}>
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
const Cl: React.FC<{ m: number; size?: number; color?: string }> = ({ m, size = 70, color }) => <Nuc m={m} s="Cl" size={size} color={color} />;

// ── 1. masala ─────────────────────────────────────────────────────────────────
const Masala = () => {
  const A = sec(4.32);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(16.1)} top={CT} h={540} tab="Masala">
      {(t) => (
        <>
          <Abs x={96} y={40}>
            <Note t={t} at={2} size={34}>{N("Xlor ikkita izotopdan iborat:")}</Note>
          </Abs>
          <div style={{ position: "absolute", left: 96, top: 100, display: "flex", alignItems: "center", gap: 40 }}>
            <Ink t={t} at={r(6.3)} size={90} color={D.blue} dur={10}><Cl m={37} size={96} /></Ink>
            <Ink t={t} at={r(7.0)} size={70} dur={6}>+</Ink>
            <Ink t={t} at={r(7.2)} size={90} color={D.blue} dur={10}><Cl m={35} size={96} /></Ink>
          </div>
          <div style={{ position: "absolute", left: 96, top: 270, display: "flex", alignItems: "baseline", gap: 20 }}>
            <Ink t={t} at={r(11.7)} size={80}>Ar(Cl) = <B s="35,5" /></Ink>
            <Underline t={t} at={r(12.9)} w={0} />
          </div>
          <div style={{ position: "absolute", left: 96, top: 420, display: "flex", alignItems: "center", gap: 20 }}>
            <Chip t={t} at={r(14.5)} dark size={34}>{N("Har bir izotopning mol ulushi — ?")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 2. usul 1: tenglamalar sistemasi ─────────────────────────────────────────
const Brace: React.FC<{ t: number; at: number; h: number }> = ({ t, at, h }) => {
  const p = interpolate(t, [at, at + 10], [0, 1], { ...clamp, easing: EASE });
  return (
    <svg width={40} height={h} style={{ overflow: "visible" }}>
      <path d={`M34 4 Q14 4 14 ${h * 0.25} Q14 ${h / 2 - 6} 2 ${h / 2} Q14 ${h / 2 + 6} 14 ${h * 0.75} Q14 ${h - 4} 34 ${h - 4}`} fill="none" stroke={D.ink} strokeWidth={5} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
    </svg>
  );
};
const Sistema = () => {
  const A = sec(16.14);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(27.3)} top={CT} h={560} tab="1-usul · tenglamalar sistemasi">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 80, top: 60, display: "flex", alignItems: "center", gap: 10 }}>
            <Brace t={t} at={r(18.4)} h={230} />
            <div style={{ display: "flex", flexDirection: "column", gap: 34 }}>
              <Ink t={t} at={r(18.6)} size={84} dur={26}>37<B s="x" /> + 35<B s="y" /> = 35,5</Ink>
              <Ink t={t} at={r(24.5)} size={84} dur={16}><B s="x" /> + <B s="y" /> = 1</Ink>
            </div>
          </div>
          <div style={{ position: "absolute", left: 96, top: 340, display: "flex", flexDirection: "column", gap: 10 }}>
            <Note t={t} at={r(21.8)} size={32}>
              <span style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 44, color: D.blue, marginRight: 10 }}>x, y</span>— {N("izotoplarning mol ulushlari")}
            </Note>
            <Note t={t} at={r(25.9)} size={32}>
              <span style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 44, color: D.blue, marginRight: 10 }}>1</span>— {N("ya'ni 100%")}
            </Note>
          </div>
        </>
      )}
    </Paper>
  );
};
const Yechim = () => {
  const A = sec(27.34);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(50.1)} top={CT} h={640} tab="1-usul · yechamiz">
      {(t) => {
        const cross = interpolate(t, [r(34.6), r(35.6)], [0, 1], { ...clamp, easing: EASE });
        return (
          <>
            <div style={{ position: "absolute", left: 96, top: 40, display: "flex", alignItems: "baseline", gap: 24 }}>
              <Ink t={t} at={r(28.3)} size={60}><B s="x" /> + <B s="y" /> = 1</Ink>
              <Chip t={t} at={r(30.6)}>× 35</Chip>
            </div>
            <div style={{ position: "absolute", left: 96, top: 140, display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ position: "relative" }}>
                <Ink t={t} at={r(36.96)} size={66} dur={16}>37<B s="x" /> + <Sk on={1}>35y</Sk> = 35,5</Ink>
              </div>
              <div style={{ position: "relative" }}>
                <Ink t={t} at={r(31.8)} size={66} dur={18}>35<B s="x" /> + <Sk on={cross}>35y</Sk> = 35</Ink>
              </div>
              <div style={{ width: 560 * interpolate(t, [r(38.4), r(38.9)], [0, 1], clamp), height: 5, background: D.ink, borderRadius: 3, margin: "4px 0" }} />
              <Ink t={t} at={r(39.44)} size={72} dur={14}>2<B s="x" /> = 0,5</Ink>
              <Ink t={t} at={r(41.5)} size={72} dur={14}><B s="x" /> = 0,5 : 2 = <span style={{ color: D.blue }}>0,25</span></Ink>
            </div>
            <div style={{ position: "absolute", left: 96, top: 520, display: "flex", gap: 20 }}>
              <Ans t={t} at={r(45.7)}><Cl m={37} size={44} color="white" /> = 25%</Ans>
              <Ans t={t} at={r(49.1)}><Cl m={35} size={44} color="white" /> = 75%</Ans>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 3. usul 2: Pirson (diagonal) usuli ───────────────────────────────────────
const Pirson = () => {
  const A = sec(50.12);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(72.2)} top={CT} h={640} tab="2-usul · Pirson usuli">
      {(t) => {
        const d1 = interpolate(t, [r(62.3), r(63.0)], [0, 1], { ...clamp, easing: EASE });
        const d2 = interpolate(t, [r(64.9), r(65.6)], [0, 1], { ...clamp, easing: EASE });
        const ratio = pop(t, r(69.5));
        // geometry
        const L = 150, M = 470, R = 790, T = 120, Bm = 430, C = (T + Bm) / 2;
        return (
          <>
            <svg width={940} height={640} style={{ position: "absolute", left: 0, top: 0 }}>
              <line x1={L + 70} y1={T + 10} x2={L + 70 + (R - L - 140) * d1} y2={T + 10 + (Bm - T - 20) * d1} stroke={D.sky} strokeWidth={6} strokeLinecap="round" />
              <line x1={L + 70} y1={Bm - 10} x2={L + 70 + (R - L - 140) * d2} y2={Bm - 10 - (Bm - T - 20) * d2} stroke={D.sky} strokeWidth={6} strokeLinecap="round" />
            </svg>
            <div style={{ position: "absolute", left: L - 60, top: T - 50 }}>
              <Ink t={t} at={r(60.1)} size={80} color={D.blue}><Cl m={37} size={86} /></Ink>
            </div>
            <div style={{ position: "absolute", left: L - 60, top: Bm - 50 }}>
              <Ink t={t} at={r(60.7)} size={80} color={D.blue}><Cl m={35} size={86} /></Ink>
            </div>
            <div style={{ position: "absolute", left: M - 90, top: C - 50, padding: "4px 18px", borderRadius: 18, background: "rgba(255,255,255,0.95)", border: `3px solid ${D.ink}`, transform: `scale(${pop(t, r(58.1))})` }}>
              <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 76, color: D.ink, lineHeight: 1.1 }}>35,5</div>
            </div>
            {/* right: 37 row gets |35 − 35,5| = 0,5 ; 35 row gets |37 − 35,5| = 1,5 */}
            <div style={{ position: "absolute", left: R - 40, top: T - 46 }}>
              <Ink t={t} at={r(66.3)} size={80}>0,5</Ink>
            </div>
            <div style={{ position: "absolute", left: R - 40, top: Bm - 46 }}>
              <Ink t={t} at={r(64.6)} size={80}>1,5</Ink>
            </div>
            <div style={{ position: "absolute", left: R - 70, top: Bm + 46 }}>
              <Note t={t} at={r(64.0)} size={24} color={D.mute}>37 − 35,5</Note>
            </div>
            <div style={{ position: "absolute", left: R - 70, top: T + 46 }}>
              <Note t={t} at={r(66.0)} size={24} color={D.mute}>35,5 − 35</Note>
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 530, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, transform: `scale(${ratio})`, opacity: Math.min(1, ratio * 2) }}>
              <div style={{ background: D.navy, color: "white", borderRadius: 18, padding: "10px 28px", display: "flex", alignItems: "center", gap: 16, fontFamily: INTER, fontWeight: 800, fontSize: 32 }}>
                <Cl m={37} size={40} color="white" /> : <Cl m={35} size={40} color="white" />
                <span style={{ fontFamily: CAVEAT, fontSize: 56, color: D.sky }}>= 0,5 : 1,5 = 1 : 3</span>
              </div>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 4. natija: 1 + 3 = 4 qism → 25% / 75% ────────────────────────────────────
const Pie: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const p = interpolate(t, [at, at + 24], [0, 1], { ...clamp, easing: EASE });
  const R = 120, C = 2 * Math.PI * R;
  return (
    <svg width={300} height={300} viewBox="-150 -150 300 300">
      <circle r={R} fill="none" stroke="#dfe6f7" strokeWidth={60} />
      <circle r={R} fill="none" stroke={D.blue} strokeWidth={60} strokeDasharray={`${C * 0.25 * p} ${C}`} transform="rotate(-90)" />
      <circle r={R} fill="none" stroke={D.sky} strokeWidth={60} strokeDasharray={`${C * 0.75 * Math.max(0, p * 1.2 - 0.2)} ${C}`} strokeDashoffset={-C * 0.25} transform="rotate(-90)" opacity={0.9} />
    </svg>
  );
};
const Natija = () => {
  const A = sec(72.22);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(83.7)} top={CT} h={600} tab="Natija">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 96, top: 50, display: "flex", flexDirection: "column", gap: 8 }}>
            <Ink t={t} at={r(72.4)} size={70} dur={14}>1 + 3 = 4 {N("qism")}</Ink>
            <Ink t={t} at={r(74.4)} size={60} dur={12} color={D.mute}>4 {N("qism")} = 100%</Ink>
            <Ink t={t} at={r(76.0)} size={70} dur={14}>1 : 4 = <B s="0,25" /></Ink>
          </div>
          <div style={{ position: "absolute", right: 60, top: 40 }}>
            <Pie t={t} at={r(77.4)} />
          </div>
          <div style={{ position: "absolute", left: 96, top: 420, display: "flex", gap: 20 }}>
            <Ans t={t} at={r(78.4)}><Cl m={37} size={44} color="white" /> = 25%</Ans>
            <Ans t={t} at={r(80.4)}><Cl m={35} size={44} color="white" /> = 75%</Ans>
          </div>
        </>
      )}
    </Paper>
  );
};

const CH: [number, number, string][] = [
  [83.84, 85.9, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang"],
  [86.0, 88.1, "va keyingi dars qanday bo'lishini yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const STEPS = [4.32, 16.14, 27.34, 50.12, 72.22].map(sec);

const Plate = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, DOSKA61_DURATION], [1.0, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 600px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Doska61: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <DoskaHeader topic="Izotoplar: Pirson usuli" steps={STEPS} end={DOSKA61_DURATION - 5 * FPS} />
    <DoskaHook kicker="Kimyo" title="Izotop ulushini 2 usulda topamiz" sub="— tenglama va Pirson usuli" end={sec(4.1)} top={CT} />
    <Masala />
    <Sistema />
    <Yechim />
    <Pirson />
    <Natija />
    <DoskaSub dur={DOSKA61_DURATION} top={1400} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
    <Watermark />
  </AbsoluteFill>
);

void Easing;
