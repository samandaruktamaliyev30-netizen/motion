import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { D, N, clamp, EASE, sec, Paper, Ink, Mark, pop, DoskaHeader, DoskaHook, DoskaSub, Chip, Note, CAVEAT, FPS } from "../shared/Doska";

/**
 * v62 — kadrlar/51 "Avogadro qonuni: qonun va xulosa". DOSKA format, no watermark (per user).
 * Cards below the chin (chin ≤ 1004 at 5 s). No cuts.
 */
const F = (p: string) => staticFile(`v62/${p}`);
export const DOSKA62_DURATION = 2414;
const CT = 1090;
const CAP_TOP = 1020;

const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y }}>{children}</div>
);
const B: React.FC<{ s: string }> = ({ s }) => <span style={{ color: D.blue }}>{s}</span>;
const Sub: React.FC<{ s: string; i: string }> = ({ s, i }) => (
  <span>
    {s}
    <sub style={{ fontSize: "0.5em" }}>{i}</sub>
  </span>
);
const Pw: React.FC<{ m: string; e: string }> = ({ m, e }) => (
  <span>
    {m}·10<sup style={{ fontSize: "0.5em" }}>{e}</sup>
  </span>
);

/** gas cylinder with N moving molecules */
const Jar: React.FC<{ t: number; at: number; label: string; vol: string; n: number; col: string; seed: number }> = ({ t, at, label, vol, n, col, seed }) => {
  const p = pop(t, at);
  const W = 230, H = 250;
  const fill = interpolate(t, [at + 6, at + 26], [0, 1], clamp);
  return (
    <div style={{ position: "relative", width: W, transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        <rect x={10} y={20} width={W - 20} height={H - 30} rx={26} fill="rgba(111,140,255,0.08)" stroke={D.ink} strokeWidth={5} />
        <rect x={W / 2 - 34} y={6} width={68} height={20} rx={6} fill={D.ink} />
        {Array.from({ length: n }, (_, i) => {
          const r1 = Math.sin(i * 12.9898 + seed) * 43758.5453;
          const r2 = Math.sin(i * 78.233 + seed) * 12543.123;
          const fx = r1 - Math.floor(r1), fy = r2 - Math.floor(r2);
          const x = 30 + fx * (W - 60) + Math.sin(t / 7 + i) * 8;
          const y = 45 + fy * (H - 80) + Math.cos(t / 6 + i * 1.3) * 8;
          return <circle key={i} cx={x} cy={y} r={9} fill={col} opacity={fill > i / n ? 1 : 0} />;
        })}
      </svg>
      <div style={{ textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 30, color: D.ink }}>{N(label)}</div>
      <div style={{ textAlign: "center", fontFamily: CAVEAT, fontWeight: 700, fontSize: 40, color: D.blue }}>{vol}</div>
    </div>
  );
};

// ── 1. myth ───────────────────────────────────────────────────────────────────
const Myth = () => {
  const A = sec(3.82);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(9.9)} top={CT} h={480} tab="Ko'pchilik o'ylaydi">
      {(t) => {
        const strike = interpolate(t, [r(6.9), r(7.4)], [0, 1], { ...clamp, easing: EASE });
        return (
          <>
            <Abs x={96} y={40}>
              <Note t={t} at={2} size={34}>{N("«Avogadro qonuni» deb ko'pincha shuni aytishadi:")}</Note>
            </Abs>
            <div style={{ position: "absolute", left: 96, top: 120 }}>
              <div style={{ position: "relative", display: "inline-block" }}>
                <Ink t={t} at={r(4.0)} size={96} dur={22}>1 mol gaz = 22,4 l</Ink>
                <div style={{ position: "absolute", left: -10, right: -10, top: "52%", height: 8, borderRadius: 4, background: D.no, transform: `scaleX(${strike}) rotate(-4deg)`, transformOrigin: "left" }} />
              </div>
            </div>
            <div style={{ position: "absolute", left: 96, top: 300, display: "flex", alignItems: "center", gap: 20 }}>
              <Mark t={t} at={r(6.9)} ok={false} s={64} />
              <Note t={t} at={r(6.9)} size={38} color={D.no}>{N("Bu qonun emas")}</Note>
              <Chip t={t} at={r(8.0)} dark>{N("→ bu XULOSA")}</Chip>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 2. the law: equal volumes → equal number of particles ────────────────────
const Law = () => {
  const A = sec(9.92);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(33.5)} top={CT} h={640} tab="Avogadro qonuni">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 96, right: 60, top: 36 }}>
            <Ink t={t} at={r(10.4)} size={52} dur={30}>{N("Teng hajmli gazlarda —")}</Ink>
            <Ink t={t} at={r(12.2)} size={52} dur={22}><B s={N("zarrachalar soni ham teng")} /></Ink>
          </div>
          <div style={{ position: "absolute", left: 60, top: 190, display: "flex", alignItems: "flex-start", gap: 26 }}>
            <Jar t={t} at={r(16.4)} label="1-gaz" vol={N("11,2 l")} n={12} col={D.blue} seed={1} />
            <div style={{ marginTop: 90, fontFamily: CAVEAT, fontWeight: 700, fontSize: 70, color: D.ink, opacity: interpolate(t, [r(21.1), r(21.4)], [0, 1], clamp) }}>=</div>
            <Jar t={t} at={r(19.6)} label="2-gaz" vol={N("11,2 l")} n={12} col={D.ok} seed={7} />
          </div>
          <div style={{ position: "absolute", left: 620, top: 200, display: "flex", flexDirection: "column", gap: 18 }}>
            <Ink t={t} at={r(14.1)} size={64} dur={14}><Sub s="V" i="1" /> = <Sub s="V" i="2" /></Ink>
            <Ink t={t} at={r(15.7)} size={56} dur={6}>⇓</Ink>
            <Ink t={t} at={r(22.2)} size={64} dur={14}><Sub s="N" i="1" /> = <Sub s="N" i="2" /></Ink>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 540, display: "flex", justifyContent: "center", transform: `scale(${pop(t, r(30.0))})` }}>
            <div style={{ background: D.navy, color: "white", borderRadius: 18, padding: "10px 26px", fontFamily: CAVEAT, fontWeight: 700, fontSize: 52 }}>
              <Sub s="N" i="1" /> = <Sub s="N" i="2" /> = <span style={{ color: D.sky }}><Pw m="3,01" e="23" /></span> {N("ta")}
            </div>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 3. law vs conclusion ─────────────────────────────────────────────────────
const Versus = () => {
  const A = sec(33.54);
  const r = (x: number) => sec(x) - A;
  const col = (t: number, x: number, at: number, head: string, colr: string, children: React.ReactNode) => {
    const p = pop(t, at);
    return (
      <div style={{ position: "absolute", left: x, top: 50, width: 400, transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
        <div style={{ background: colr, color: "white", borderRadius: 16, padding: "12px 0", textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 36, letterSpacing: 2 }}>{N(head)}</div>
        <div style={{ marginTop: 18 }}>{children}</div>
      </div>
    );
  };
  return (
    <Paper a={A} b={sec(46.25)} top={CT} h={560} tab="Qonun va xulosa">
      {(t) => (
        <>
          {col(t, 60, r(33.6), "QONUN", D.blue, (
            <>
              <Ink t={t} at={r(34.2)} size={50} dur={12}><Sub s="V" i="1" /> = <Sub s="V" i="2" /> → <Sub s="N" i="1" /> = <Sub s="N" i="2" /></Ink>
              <Note t={t} at={r(34.6)} size={26} color={D.mute}>{N("istalgan sharoitda")}</Note>
            </>
          ))}
          {col(t, 490, r(36.4), "XULOSA", D.navy, (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Note t={t} at={r(38.7)} size={26} color={D.mute}>{N("normal sharoitda:")}</Note>
              <Ink t={t} at={r(39.7)} size={50} dur={14}>1 mol = 22,4 l</Ink>
              <Ink t={t} at={r(43.7)} size={50} dur={14}><Sub s="N" i="A" /> {N("ta zarracha")}</Ink>
            </div>
          ))}
          <div style={{ position: "absolute", left: 0, right: 0, top: 410, textAlign: "center", opacity: interpolate(t, [r(37.4), r(37.9)], [0, 1], clamp) }}>
            <Note t={t} at={r(37.4)} size={32}>{N("Xulosa qonundan kelib chiqadi")}</Note>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 4. normal conditions ─────────────────────────────────────────────────────
const Normal = () => {
  const A = sec(46.3);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(66.6)} top={CT} h={640} tab="Normal sharoit (n.sh.)">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 96, top: 40, display: "flex", flexDirection: "column", gap: 10 }}>
            <Ink t={t} at={r(50.4)} size={66} dur={16}>P = 1 atm = <B s={N("101,325 kPa")} /></Ink>
            <Ink t={t} at={r(53.4)} size={66} dur={16}>T = 0 °C = <B s="273 K" /></Ink>
          </div>
          <div style={{ position: "absolute", left: 96, right: 60, top: 260 }}>
            <Note t={t} at={r(59.2)} size={32} color={D.mute}>{N("Ayni shu sharoitda istalgan gazning:")}</Note>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 330, display: "flex", gap: 20 }}>
            {[
              [r(62.2), "1 mol", "22,4 l", N("hajmni egallaydi")],
              [r(65.3), "1 mol", <Pw key="p" m="6,02" e="23" />, N("zarracha (Nₐ)")],
            ].map(([at, a, b, c], i) => {
              const p = pop(t, at as number);
              return (
                <div key={i} style={{ flex: 1, borderRadius: 20, background: i ? "#eef4ff" : "#eef8f3", border: `2px solid ${i ? D.blue : D.ok}`, padding: "20px 24px", transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
                  <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 28, color: D.mute }}>{a as string}</div>
                  <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 76, color: D.ink, lineHeight: 1.1 }}>{b as React.ReactNode}</div>
                  <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 26, color: D.ink }}>{c as string}</div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 5. summary ───────────────────────────────────────────────────────────────
const Summary = () => {
  const A = sec(66.6);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(74.7)} top={CT} h={460} tab="Esda tuting">
      {(t) => (
        <div style={{ position: "absolute", left: 60, right: 60, top: 70, display: "flex", flexDirection: "column", gap: 18 }}>
          {[
            [r(67.0), true, "Qonun", "teng hajmli gazlarda zarrachalar soni teng"],
            [r(73.0), false, "Xulosa", "n.sh.da 1 mol gaz = 22,4 l"],
          ].map(([at, q, h, d], i) => {
            const p = pop(t, at as number);
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "18px 22px", borderRadius: 20, background: q ? "#eef4ff" : "#f2f3f7", border: `2px solid ${q ? D.blue : "rgba(13,21,48,0.2)"}`, transform: `translateX(${(1 - Math.min(p, 1)) * 60}px)`, opacity: Math.min(1, p * 2) }}>
                <div style={{ flex: "none", width: 160, textAlign: "center", borderRadius: 12, padding: "8px 0", background: q ? D.blue : D.navy, color: "white", fontFamily: INTER, fontWeight: 900, fontSize: 28 }}>{N(h as string)}</div>
                <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 32, color: D.ink, lineHeight: 1.2 }}>{N(d as string)}</div>
              </div>
            );
          })}
        </div>
      )}
    </Paper>
  );
};

const CH: [number, number, string][] = [
  [74.7, 77.7, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang."],
  [77.7, 80.4, "Keyingi darsda Mendeleyev–Klapeyron tenglamasini ko'rib chiqamiz."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const STEPS = [3.82, 9.92, 33.54, 46.3, 66.6].map(sec);

const Plate = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, DOSKA62_DURATION], [1.0, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 600px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Doska62: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <DoskaHeader topic="Avogadro qonuni" steps={STEPS} end={DOSKA62_DURATION - 5 * FPS} />
    <DoskaHook kicker="Kimyo" title="Avogadro qonuni nima?" sub="— 22,4 l bu qonun emas!" end={sec(3.8)} top={CT} />
    <Myth />
    <Law />
    <Versus />
    <Normal />
    <Summary />
    <DoskaSub dur={DOSKA62_DURATION} top={1420} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);

void Easing;
