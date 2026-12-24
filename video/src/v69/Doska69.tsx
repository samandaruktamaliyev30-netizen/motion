import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { D, N, clamp, EASE, sec, Paper, Ink, pop, DoskaHeader, DoskaHook, DoskaSub, Chip, Note, CAVEAT, FPS } from "../shared/Doska";

/**
 * v69 — kadrlar/62 "Mendeleyev–Klapeyron tenglamasi qachon ishlatiladi? (n.sh. va normal bo'lmagan sharoit)".
 * DOSKA format + punch-ins, section light sweeps, progress bar. No watermark. Chin ≤ 931.
 * Source jump-cut at 99.3 s covered by a punch-in.
 */
const F = (p: string) => staticFile(`v69/${p}`);
export const DOSKA69_DURATION = 3126;
const CT = 1060;
const CAP_TOP = 990;

const B: React.FC<{ s: string; c?: string }> = ({ s, c = D.blue }) => <span style={{ color: c }}>{s}</span>;
const Sb: React.FC<{ s: string; i: string }> = ({ s, i }) => (
  <span>
    {s}
    <sub style={{ fontSize: "0.5em" }}>{i}</sub>
  </span>
);
const Col: React.FC<{ t: number; at: number; head: string; sub: string; col: string }> = ({ t, at, head, sub, col }) => {
  const p = pop(t, at);
  return (
    <div style={{ flex: 1, borderRadius: 20, border: `3px solid ${col}`, background: "white", padding: "22px 20px", textAlign: "center", transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 36, color: col }}>{N(head)}</div>
      <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 40, color: D.mute, marginTop: 6 }}>{sub}</div>
    </div>
  );
};

// ── 1. two conditions ────────────────────────────────────────────────────────
const Ikki = () => {
  const A = sec(8.86);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(17.3)} top={CT} h={440} tab="Kimyoda 2 xil sharoit">
      {(t) => (
        <div style={{ position: "absolute", left: 60, right: 60, top: 70, display: "flex", gap: 24 }}>
          <Col t={t} at={r(11.4)} head="Normal sharoit" sub="normal condition" col={D.ok} />
          <Col t={t} at={r(12.5)} head="Normal bo'lmagan" sub="abnormal condition" col={D.no} />
        </div>
      )}
    </Paper>
  );
};

// ── 2. normal conditions ─────────────────────────────────────────────────────
const NSh = () => {
  const A = sec(17.42);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(38.9)} top={CT} h={620} tab="Normal sharoit (n.sh.)">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 80, top: 46, display: "flex", flexDirection: "column", gap: 10 }}>
            <Ink t={t} at={r(22.2)} size={62} dur={16}><Sb s="T" i="0" /> = 273 K = 0 °C</Ink>
            <Ink t={t} at={r(27.2)} size={62} dur={16}><Sb s="P" i="0" /> = 101,325 kPa = 1 atm</Ink>
          </div>
          <div style={{ position: "absolute", left: 80, right: 50, top: 250 }}>
            <Chip t={t} at={r(31.2)} dark size={32}>1 mol gaz = 22,4 l</Chip>
          </div>
          <div style={{ position: "absolute", left: 80, top: 340, display: "flex", flexDirection: "column", gap: 8 }}>
            <Ink t={t} at={r(33.0)} size={56} dur={14}>V = n · <B s="22,4" /></Ink>
            <Ink t={t} at={r(35.8)} size={56} dur={14}>m = n · M</Ink>
          </div>
          <div style={{ position: "absolute", left: 80, right: 50, top: 530 }}>
            <Note t={t} at={r(36.6)} size={26} color={D.mute}>{N("Shu sharoitda hajm va massani bemalol hisoblaysiz")}</Note>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 3. not normal → Mendeleyev–Klapeyron ─────────────────────────────────────
const MK = () => {
  const A = sec(38.94);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(63.2)} top={CT} h={640} tab="Mendeleyev–Klapeyron tenglamasi">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 0, right: 0, top: 50, display: "flex", justifyContent: "center", alignItems: "center", gap: 20 }}>
            <Ink t={t} at={r(42.8)} size={84} dur={10}>PV =</Ink>
            <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
              <Ink t={t} at={r(43.2)} size={74} dur={8}>m</Ink>
              <div style={{ alignSelf: "stretch", height: 5, background: D.ink, borderRadius: 3, transform: `scaleX(${interpolate(t, [r(43.3), r(43.6)], [0, 1], clamp)})` }} />
              <Ink t={t} at={r(43.5)} size={74} dur={8}>M</Ink>
            </div>
            <Ink t={t} at={r(43.9)} size={84} dur={10}>RT</Ink>
          </div>
          <div style={{ position: "absolute", left: 80, right: 50, top: 290, display: "flex", flexDirection: "column", gap: 12 }}>
            <Note t={t} at={r(45.2)} size={30}>{N("T, P, V — normal sharoitdan farq qiladi")}</Note>
            <div style={{ display: "flex", gap: 12 }}>
              <Chip t={t} at={r(51.9)} dark size={30}>R = 8,314</Chip>
              <Note t={t} at={r(52.3)} size={26} color={D.mute}>{N("— universal gaz doimiysi")}</Note>
            </div>
            <Note t={t} at={r(57.3)} size={28} color={D.mute}>{N("Noma'lumni bir tomonga ajratib topasiz")}</Note>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 4. m/M = n → PV = nRT ────────────────────────────────────────────────────
const NRT = () => {
  const A = sec(63.34);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(80.2)} top={CT} h={540} tab="Soddaroq ko'rinish">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 80, top: 50, display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
              <Ink t={t} at={r(65.3)} size={70} dur={8}>m</Ink>
              <div style={{ alignSelf: "stretch", height: 5, background: D.ink, borderRadius: 3, transform: `scaleX(${interpolate(t, [r(65.6), r(65.9)], [0, 1], clamp)})` }} />
              <Ink t={t} at={r(65.8)} size={70} dur={8}>M</Ink>
            </div>
            <Ink t={t} at={r(69.4)} size={76} dur={10}>= <B s="n" /></Ink>
          </div>
          <div style={{ position: "absolute", left: 560, top: 70, display: "flex", flexDirection: "column", gap: 8 }}>
            <Note t={t} at={r(66.4)} size={26} color={D.mute}>{N("m — gaz massasi")}</Note>
            <Note t={t} at={r(68.7)} size={26} color={D.mute}>{N("M — molyar massa")}</Note>
            <Note t={t} at={r(69.7)} size={26} color={D.mute}>{N("n — mol miqdori")}</Note>
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 300, display: "flex", justifyContent: "center", transform: `scale(${pop(t, r(73.7))})` }}>
            <div style={{ background: D.navy, color: "white", borderRadius: 22, padding: "14px 44px", fontFamily: CAVEAT, fontWeight: 700, fontSize: 90 }}>
              PV = <span style={{ color: D.sky }}>n</span>RT
            </div>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 5. the rule ──────────────────────────────────────────────────────────────
const Qoida = () => {
  const A = sec(80.28);
  const r = (x: number) => sec(x) - A;
  const row = (t: number, at: number, cond: string, use: React.ReactNode, col: string) => {
    const p = pop(t, at);
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "16px 20px", borderRadius: 18, border: `3px solid ${col}`, background: "white", transform: `translateX(${(1 - Math.min(p, 1)) * 60}px)`, opacity: Math.min(1, p * 2) }}>
        <div style={{ flex: "none", width: 300, fontFamily: INTER, fontWeight: 900, fontSize: 30, color: col }}>{N(cond)}</div>
        <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 54, color: D.ink }}>→ {use}</div>
      </div>
    );
  };
  return (
    <Paper a={A} b={sec(99.25)} top={CT} h={560} tab="Qachon ishlatamiz?">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 50, right: 50, top: 60, display: "flex", flexDirection: "column", gap: 20 }}>
            {row(t, r(80.6), "n.sh. berilgan", <span>22,4 l/mol</span>, D.ok)}
            {row(t, r(83.5), "n.sh. berilmagan", <span>PV = nRT</span>, D.no)}
          </div>
          <div style={{ position: "absolute", left: 80, right: 50, top: 340, display: "flex", flexDirection: "column", gap: 12 }}>
            <Note t={t} at={r(88.5)} size={28} color={D.mute}>{N("Ruschada: «н.у.» berilmagan bo'lsa")}</Note>
            <Chip t={t} at={r(96.3)} dark size={30}>{N("Formulaga qo'ymasangiz, masala chiqmaydi")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

const CH: [number, number, string][] = [
  [99.2, 101.66, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang"],
  [101.66, 104.2, "va keyingi darsda nimani tushuntirishimizni yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const SECTIONS = [8.86, 17.42, 38.94, 63.34, 80.28];
const STEPS = SECTIONS.map(sec);
const PUNCH: [number, number][] = [[0, 1.0], [7.84, 1.1], [17.42, 1.0], [27.24, 1.08], [38.94, 1.0], [50.5, 1.1], [63.34, 1.0], [73.14, 1.1], [80.28, 1.0], [91.78, 1.1], [99.3, 1.0]];

const Plate = () => {
  const f = useCurrentFrame();
  let k = 1;
  PUNCH.forEach(([t0, v], i) => {
    const prev = i ? PUNCH[i - 1][1] : 1;
    if (f >= sec(t0)) k = interpolate(f, [sec(t0), sec(t0) + 5], [prev, v], { ...clamp, easing: EASE });
  });
  const z = k * interpolate(f, [0, DOSKA69_DURATION], [1.0, 1.03], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 520px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};
const Sweep = () => {
  const f = useCurrentFrame();
  let o = 0, x = 0;
  SECTIONS.forEach((t0) => {
    const d = f - sec(t0);
    if (d >= -2 && d < 12) {
      o = Math.max(o, interpolate(d, [-2, 1, 12], [0, 0.5, 0], clamp));
      x = interpolate(d, [-2, 12], [-40, 140], clamp);
    }
  });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: `linear-gradient(105deg, rgba(255,255,255,0) ${x - 40}%, rgba(210,228,255,0.95) ${x}%, rgba(255,255,255,0) ${x + 40}%)`, opacity: o, mixBlendMode: "screen" }} />;
};
const Progress = () => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${(f / DOSKA69_DURATION) * 100}%`, background: `linear-gradient(90deg, ${D.blue}, ${D.sky})` }} />;
};

export const Doska69: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <Sweep />
    <DoskaHeader topic="Mendeleyev–Klapeyron" steps={STEPS} end={DOSKA69_DURATION - 5 * FPS} />
    <DoskaHook kicker="Kimyo" title="PV = nRT qachon ishlatiladi?" sub="— ko'pchilik shu yerda adashadi" end={sec(7.8)} top={CT} />
    <Ikki />
    <NSh />
    <MK />
    <NRT />
    <Qoida />
    <DoskaSub dur={DOSKA69_DURATION} top={1380} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
    <Progress />
  </AbsoluteFill>
);
