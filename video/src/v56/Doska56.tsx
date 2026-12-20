import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { D, N, clamp, EASE, sec, Paper, Ink, pop, DoskaHeader, DoskaHook, DoskaSub, Frac, Chip, Note, CAVEAT } from "../shared/Doska";

/**
 * v56 — kadrlar/47 "Noma'lum elementni aniqlash": EO, ω(O)=40% → E = ? (Mg), solved 4 ways.
 * DOSKA format: MAVZU header on top, KIMYO hook, notebook cards below the chin. No cuts.
 */
const F = (p: string) => staticFile(`v56/${p}`);
export const DOSKA56_DURATION = 2229;
const CT = 1090; // chin max 954
const CAP_TOP = 1010;

const Abs: React.FC<{ x: number; y: number; children: React.ReactNode }> = ({ x, y, children }) => (
  <div style={{ position: "absolute", left: x, top: y }}>{children}</div>
);
const W: React.FC<{ s: string; c?: string }> = ({ s, c = D.blue }) => <span style={{ color: c }}>{s}</span>;
const Ans: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  const p = pop(t, at);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 14, background: D.ok, color: "white", borderRadius: 18, padding: "10px 26px", fontFamily: INTER, fontWeight: 900, fontSize: 40, transform: `scale(${p}) rotate(-2deg)`, opacity: Math.min(1, p * 2), boxShadow: "0 10px 24px rgba(47,158,106,0.35)" }}>
      {children}
    </div>
  );
};
const MethodTag: React.FC<{ t: number; n: string; name: string }> = ({ t, n, name }) => (
  <div style={{ position: "absolute", left: 96, top: 34, display: "flex", alignItems: "center", gap: 16, opacity: interpolate(t, [3, 12], [0, 1], clamp) }}>
    <div style={{ width: 58, height: 58, borderRadius: 29, background: D.blue, color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 900, fontSize: 30, transform: `scale(${pop(t, 4)})` }}>{n}</div>
    <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 40, color: D.ink }}>{N(name)}</div>
  </div>
);
/** proportion "a — b% / x — c%" written as two rows */
const Prop: React.FC<{ t: number; rows: [React.ReactNode, React.ReactNode, number][] }> = ({ t, rows }) => (
  <div style={{ display: "grid", gridTemplateColumns: "auto auto auto", columnGap: 24, rowGap: 4, alignItems: "center" }}>
    {rows.map(([l, r, at], i) => (
      <React.Fragment key={i}>
        <Ink t={t} at={at} size={76} dur={8}>{l}</Ink>
        <Ink t={t} at={at + 4} size={76} dur={6}>—</Ink>
        <Ink t={t} at={at + 8} size={76} dur={10}>{r}</Ink>
      </React.Fragment>
    ))}
  </div>
);

// ── masala ────────────────────────────────────────────────────────────────────
const Masala = () => {
  const A = sec(3.3);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(7.55)} top={CT} h={420} tab="Masala">
      {(t) => (
        <>
          <Abs x={96} y={40}>
            <Note t={t} at={2} size={34}>{N("Ikki valentli element oksidi:")}</Note>
          </Abs>
          <div style={{ position: "absolute", left: 96, top: 110, display: "flex", alignItems: "center", gap: 40 }}>
            <Ink t={t} at={4} size={110} color={D.blue}>EO</Ink>
            <Ink t={t} at={r(4.3)} size={84}>ω(O) = 40%</Ink>
          </div>
          <div style={{ position: "absolute", left: 96, top: 290, display: "flex", alignItems: "center", gap: 24 }}>
            <Chip t={t} at={r(5.72)} dark size={36}>E — ?</Chip>
            <Note t={t} at={r(5.9)} size={30} color={D.mute}>{N("elementni toping")}</Note>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 1-usul: 100% ──────────────────────────────────────────────────────────────
const Usul1 = () => {
  const A = sec(7.64);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(17.9)} top={CT} h={560} tab="1-usul · proporsiya">
      {(t) => (
        <>
          <MethodTag t={t} n="1" name="100% ga nisbatan" />
          <Abs x={110} y={130}>
            <Prop t={t} rows={[["16 g", "40%", r(8.74)], ["x", "100%", r(11.3)]]} />
          </Abs>
          <Abs x={560} y={150}>
            <Ink t={t} at={r(12.4)} size={70} color={D.blue}>x = 40</Ink>
          </Abs>
          <Abs x={560} y={240}>
            <Note t={t} at={r(13.3)} size={28} color={D.mute}>{N("(oksidning massasi)")}</Note>
          </Abs>
          <Abs x={110} y={350}>
            <Ink t={t} at={r(14.2)} size={80}>40 − 16 = <W s="24" /></Ink>
          </Abs>
          <Abs x={600} y={366}>
            <Ans t={t} at={r(17.08)}>E = Mg</Ans>
          </Abs>
          <Abs x={110} y={455}>
            <Note t={t} at={r(14.9)} size={28} color={D.mute}>{N("kislorod massasini ayiramiz")}</Note>
          </Abs>
        </>
      )}
    </Paper>
  );
};

// ── 2-usul: 60% ───────────────────────────────────────────────────────────────
const Usul2 = () => {
  const A = sec(17.92);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(29.75)} top={CT} h={560} tab="2-usul · qolgan qism">
      {(t) => (
        <>
          <MethodTag t={t} n="2" name="Element ulushi bilan" />
          <Abs x={110} y={130}>
            <Prop t={t} rows={[["16 g", "40%", r(20.04)], ["x", "60%", r(23.38)]]} />
          </Abs>
          <div style={{ position: "absolute", left: 560, top: 140, display: "flex", flexDirection: "column", gap: 10 }}>
            <Note t={t} at={r(22.2)} size={28} color={D.mute}>{N("40% — kislorod (shartda)")}</Note>
            <Ink t={t} at={r(25.08)} size={58} color={D.blue}>100 − 40 = 60%</Ink>
            <Note t={t} at={r(25.3)} size={28} color={D.mute}>{N("60% — element")}</Note>
          </div>
          <Abs x={110} y={370}>
            <Ink t={t} at={r(26.66)} size={84}>x = <W s="24" /></Ink>
          </Abs>
          <Abs x={420} y={384}>
            <Ans t={t} at={r(29.0)}>24 → Mg</Ans>
          </Abs>
        </>
      )}
    </Paper>
  );
};

// ── 3-usul: massa ulush tenglamasi ────────────────────────────────────────────
const Usul3 = () => {
  const A = sec(29.82);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(43.3)} top={CT} h={600} tab="3-usul · massa ulush">
      {(t) => (
        <>
          <MethodTag t={t} n="3" name="Massa ulush orqali" />
          <div style={{ position: "absolute", left: 96, top: 120, display: "flex", alignItems: "center", gap: 18 }}>
            <Ink t={t} at={r(32.8)} size={76} color={D.blue}>ω(O) =</Ink>
            <Frac t={t} num="16" den="x + 16" atNum={r(33.5)} atDen={r(35.3)} size={68} w={220} />
            <Ink t={t} at={r(37.0)} size={68}>· 100 = 40%</Ink>
          </div>
          <div style={{ position: "absolute", left: 96, top: 330, display: "flex", flexDirection: "column", gap: 4 }}>
            <Ink t={t} at={r(38.42)} size={60}>40(x + 16) = 1600</Ink>
            <Ink t={t} at={r(39.3)} size={60}>40x + 640 = 1600</Ink>
            <Ink t={t} at={r(40.1)} size={60}>40x = 960</Ink>
          </div>
          <Abs x={600} y={400}>
            <Ans t={t} at={r(40.92)}>x = 24 → Mg</Ans>
          </Abs>
        </>
      )}
    </Paper>
  );
};

// ── 4-usul: ekvivalentlar ─────────────────────────────────────────────────────
const Usul4 = () => {
  const A = sec(43.84);
  const r = (x: number) => sec(x) - A;
  const dataRow = (t: number, at: number, l: string, v: string) => (
    <Ink t={t} at={r(at)} size={50}>{l} = <W s={v} /></Ink>
  );
  return (
    <Paper a={A} b={sec(68.9)} top={CT} h={620} tab="4-usul · ekvivalentlar">
      {(t) => {
        return (
          <>
            <MethodTag t={t} n="4" name="Ekvivalentlar qonuni" />
            <div style={{ position: "absolute", left: 96, top: 120, display: "flex", alignItems: "center", gap: 18 }}>
              <Frac t={t} num="ω(O)" den="ω(E)" atNum={r(45.9)} atDen={r(46.9)} size={56} w={150} />
              <Ink t={t} at={r(47.4)} size={60} dur={6}>=</Ink>
              <Frac t={t} num="Ekv(O)" den="Ekv(E)" atNum={r(47.6)} atDen={r(48.6)} size={56} w={190} />
            </div>
            <div style={{ position: "absolute", left: 600, top: 110, display: "flex", flexDirection: "column", gap: 2 }}>
              {dataRow(t, 50.36, "ω(O)", "40")}
              {dataRow(t, 51.52, "ω(E)", "60")}
              {dataRow(t, 53.54, "Ekv(O)", "8")}
              {dataRow(t, 55.54, "Ekv(E)", "x")}
            </div>
            <div style={{ position: "absolute", left: 96, top: 360, display: "flex", alignItems: "center", gap: 18 }}>
              <Frac t={t} num="40" den="60" atNum={r(58.7)} atDen={r(59.4)} size={64} w={110} />
              <Ink t={t} at={r(59.9)} size={64} dur={6}>=</Ink>
              <Frac t={t} num="8" den="x" atNum={r(59.64)} atDen={r(60.48)} size={64} w={90} />
              <Ink t={t} at={r(61.34)} size={70} color={D.blue}>→ x = 12</Ink>
            </div>
            <div style={{ position: "absolute", left: 96, top: 520, display: "flex", alignItems: "center", gap: 20 }}>
              <Chip t={t} at={r(62.66)}>{N("12 — ekvivalent massa")}</Chip>
              <Ink t={t} at={r(63.7)} size={60}>12 · II = </Ink>
              <Ans t={t} at={r(65.5)}>24 → Mg</Ans>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

const CH: [number, number, string][] = [
  [68.98, 71.4, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang."],
  [71.42, 74.2, "Keyingi masala qaysi bo'lishini izohda yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const STEPS = [3.3, 7.64, 17.92, 29.82, 43.84].map(sec);

const Plate = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, DOSKA56_DURATION], [1.0, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 600px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Doska56: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <DoskaHeader topic="Noma'lum elementni aniqlash" steps={STEPS} end={DOSKA56_DURATION - 5 * 30} />
    <DoskaHook kicker="Kimyo" title="Elementni 4 usulda toping" sub="— EO, ω(O) = 40%" end={sec(3.25)} top={CT} />
    <Masala />
    <Usul1 />
    <Usul2 />
    <Usul3 />
    <Usul4 />
    <DoskaSub dur={DOSKA56_DURATION} top={1400} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);

void EASE;
void CAVEAT;
