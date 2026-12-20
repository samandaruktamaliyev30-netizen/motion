import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { Plane, Heart, Hand } from "../v40/Kanal40";
import { D, N, FPS, clamp, EASE, sec, Paper, Ink, Underline, Mark, pop, DoskaHeader, DoskaHook, Frac, Sym, CAVEAT } from "../shared/Doska";

/**
 * v55 — kadrlar/46 "Konsentratsiya" — DOSKA style (shared/Doska.tsx) with the new 3-second hook.
 * No cuts. Every formula from the board is re-written as a clean notebook card below the chin.
 */
const F = (p: string) => staticFile(`v55/${p}`);
export const DOSKA55_DURATION = 3086;
const CT = 1070; // card top (chin ≤ ~913)
const CAP_TOP = 990;

const Abs: React.FC<{ x: number; y: number; children: React.ReactNode; o?: number; s?: number }> = ({ x, y, children, o = 1, s = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, opacity: o, transform: `scale(${s})`, transformOrigin: "left center" }}>{children}</div>
);
const Note: React.FC<{ t: number; at: number; children: React.ReactNode; size?: number; color?: string }> = ({ t, at, children, size = 34, color = D.ink }) => {
  const p = interpolate(t, [at, at + 10], [0, 1], { ...clamp, easing: EASE });
  return <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: size, color, opacity: p, transform: `translateX(${(1 - p) * 20}px)`, lineHeight: 1.25 }}>{children}</div>;
};
const Chip: React.FC<{ t: number; at: number; children: React.ReactNode; dark?: boolean }> = ({ t, at, children, dark }) => {
  const p = pop(t, at);
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 10, padding: "10px 20px", borderRadius: 14, background: dark ? D.navy : D.pale, color: dark ? "white" : D.ink, border: `2px solid ${dark ? D.navy : "rgba(63,91,216,0.35)"}`, fontFamily: INTER, fontWeight: 800, fontSize: 30, transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      {children}
    </div>
  );
};
const Unit: React.FC<{ t: number; at: number; u: string }> = ({ t, at, u }) => {
  const p = pop(t, at);
  return <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 30, color: "white", background: D.blue, borderRadius: 12, padding: "8px 18px", transform: `scale(${p}) rotate(-3deg)`, opacity: Math.min(1, p * 2) }}>{u}</div>;
};

// ── 2. eritma ─────────────────────────────────────────────────────────────────
const Beaker: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const fill = interpolate(t, [at, at + 20], [0, 1], { ...clamp, easing: EASE });
  return (
    <svg width="220" height="260" viewBox="0 0 220 260">
      <path d={`M40 ${250 - 170 * fill} H180 V230 Q180 250 160 250 H60 Q40 250 40 230 Z`} fill="rgba(111,140,255,0.35)" />
      {Array.from({ length: 14 }, (_, i) => {
        const p = interpolate(t, [at + 26 + i * 2, at + 46 + i * 2], [0, 1], clamp);
        const x = 60 + ((i * 37) % 100), y0 = 40, y1 = 130 + ((i * 53) % 100);
        return <circle key={i} cx={x + Math.sin(t / 8 + i) * 4} cy={y0 + (y1 - y0) * p} r={6} fill={D.blue} opacity={p > 0 ? 0.85 : 0} />;
      })}
      <path d="M30 20 H40 V230 Q40 250 60 250 H160 Q180 250 180 230 V20 H190" fill="none" stroke={D.ink} strokeWidth="5" strokeLinejoin="round" />
    </svg>
  );
};
const Eritma = () => {
  const A = sec(3.2);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(11.56)} top={CT} h={540} tab="Eritma nima?">
      {(t) => (
        <>
          <Abs x={96} y={40}>
            <Ink t={t} at={4} size={66}>{N("Eritma —")}</Ink>
          </Abs>
          <div style={{ position: "absolute", left: 96, top: 140, display: "flex", flexDirection: "column", gap: 14 }}>
            <Chip t={t} at={r(3.84)}>{N("2 va undan ortiq komponent")}</Chip>
            <Chip t={t} at={r(6.88)}>{N("o'zgaruvchan tarkib")}</Chip>
            <Chip t={t} at={r(7.82)} dark>{N("gomogen sistema")}</Chip>
          </div>
          <Abs x={640} y={150}>
            <Beaker t={t} at={r(9.3)} />
          </Abs>
          <div style={{ position: "absolute", left: 96, top: 420, display: "flex", gap: 30, alignItems: "baseline" }}>
            <Ink t={t} at={r(9.48)} size={50} color={D.blue}>{N("erituvchi")}</Ink>
            <Ink t={t} at={r(9.92)} size={50} dur={6}>+</Ink>
            <Ink t={t} at={r(10.06)} size={50} color={D.blue}>{N("erigan modda")}</Ink>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 3. two ways ───────────────────────────────────────────────────────────────
const Usullar = () => {
  const A = sec(11.68);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(22.24)} top={CT} h={560} tab="Ifodalash usullari">
      {(t) => {
        const br = interpolate(t, [r(14.0), r(14.8)], [0, 1], { ...clamp, easing: EASE });
        const col = (x: number, at: number, title: string, sym: string, note: string, noteAt: number) => {
          const p = pop(t, at);
          return (
            <div style={{ position: "absolute", left: x, top: 250, width: 360, textAlign: "center", transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
              <div style={{ background: D.navy, color: "white", borderRadius: 18, padding: "16px 0", fontFamily: INTER, fontWeight: 900, fontSize: 38 }}>
                {N(title)} <span style={{ fontFamily: CAVEAT, fontSize: 46, color: D.sky }}>({sym})</span>
              </div>
              <div style={{ marginTop: 18 }}>
                <Note t={t} at={noteAt} size={32}>{N(note)}</Note>
              </div>
            </div>
          );
        };
        return (
          <>
            <div style={{ position: "absolute", left: 0, right: 0, top: 50, textAlign: "center" }}>
              <div style={{ display: "inline-block", fontFamily: INTER, fontWeight: 900, fontSize: 52, color: D.ink, transform: `scale(${pop(t, 4)})` }}>{N("KONSENTRATSIYA")}</div>
            </div>
            <svg width={940} height={140} style={{ position: "absolute", left: 0, top: 120 }}>
              <path d="M470 0 V30 H250 V130 M470 30 H690 V130" fill="none" stroke={D.blue} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - br} />
            </svg>
            <div style={{ position: "absolute", left: 0, right: 0, top: 178, textAlign: "center", fontFamily: CAVEAT, fontWeight: 700, fontSize: 44, color: D.blue, opacity: interpolate(t, [r(13.88), r(14.2)], [0, 1], clamp) }}>{N("2 xil usul")}</div>
            {col(70, r(15.08), "Hajmiy", "V", "eritmaning hajmi hisobga olinadi", r(18.36))}
            {col(510, r(16.16), "Massaviy", "m", "eritmaning massasi hisobga olinadi", r(21.12))}
          </>
        );
      }}
    </Paper>
  );
};

// ── formula card (molyar / normal / titr / molyal / foiz) ─────────────────────
type FProps = {
  a: number;
  b: number;
  tab: string;
  name: string;
  sym: React.ReactNode;
  num: React.ReactNode;
  den: React.ReactNode;
  atNum: number;
  atDen: number;
  unit: string;
  atUnit: number;
  legend: [number, React.ReactNode, string][];
  extra?: (t: number, r: (x: number) => number) => React.ReactNode;
  kind: "Hajmiy" | "Massaviy";
  h?: number;
  times100?: number;
};
const Formula: React.FC<FProps> = ({ a, b, tab, name, sym, num, den, atNum, atDen, unit, atUnit, legend, extra, kind, h = 560, times100 }) => {
  const A = sec(a);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(b)} top={CT} h={h} tab={tab}>
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 96, top: 36, display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 44, color: D.ink, opacity: interpolate(t, [3, 12], [0, 1], clamp) }}>{N(name)}</div>
            <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 22, letterSpacing: 2, color: D.blue, border: `2px solid ${D.blue}`, borderRadius: 10, padding: "4px 12px", transform: `scale(${pop(t, 8)})` }}>{N(kind.toUpperCase())}</div>
          </div>
          <div style={{ position: "absolute", left: 96, top: 120, display: "flex", alignItems: "center", gap: 22 }}>
            <Ink t={t} at={6} size={92} dur={10} color={D.blue}>{sym}</Ink>
            <Ink t={t} at={10} size={92} dur={6}>=</Ink>
            <Frac t={t} num={num} den={den} atNum={atNum} atDen={atDen} size={80} w={230} />
            {times100 !== undefined && <Ink t={t} at={times100} size={80} dur={12}>· 100%</Ink>}
            <div style={{ marginLeft: 10 }}>
              <Unit t={t} at={atUnit} u={unit} />
            </div>
          </div>
          <div style={{ position: "absolute", left: 96, top: 360, display: "flex", flexDirection: "column", gap: 10 }}>
            {legend.map(([at, s, txt], i) => (
              <Note key={i} t={t} at={r(at)} size={32}>
                <span style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 42, color: D.blue, marginRight: 12 }}>{s}</span>— {N(txt)}
              </Note>
            ))}
          </div>
          {extra?.(t, r)}
        </>
      )}
    </Paper>
  );
};

const Molyar = () => (
  <Formula a={22.36} b={33.4} tab="1 · Molyar konsentratsiya" name="Molyar konsentratsiya" kind="Hajmiy" sym={<Sym s="C" sub="M" size={92} />} num="n" den="V" atNum={sec(29.08) - sec(22.36)} atDen={sec(31.42) - sec(22.36)} unit="mol/l" atUnit={sec(32.2) - sec(22.36)}
    legend={[[24.18, "n", "erigan moddaning mol miqdori"], [31.2, "V", "eritmaning umumiy hajmi (l)"]]} />
);
const Normal = () => (
  <Formula a={33.46} b={40.2} tab="2 · Normal konsentratsiya" name="Normal konsentratsiya" kind="Hajmiy" sym={<Sym s="C" sub="N" size={92} />} num={<span>n<sub style={{ fontSize: 40 }}>ekv</sub></span>} den="V" atNum={sec(35.82) - sec(33.46)} atDen={sec(37.94) - sec(33.46)} unit="ekv/l" atUnit={sec(38.6) - sec(33.46)}
    legend={[[35.82, "n(ekv)", "ekvivalentlar soni"], [37.5, "V", "eritma hajmi (l)"]]} />
);
const Titr = () => (
  <Formula a={40.26} b={47.44} tab="3 · Titr" name="Titr" kind="Hajmiy" sym="T" num="m" den="V" atNum={sec(43.0) - sec(40.26)} atDen={sec(45.28) - sec(40.26)} unit="g/ml" atUnit={sec(46.3) - sec(40.26)}
    legend={[[43.0, "m", "erigan modda massasi (g)"], [45.28, "V", "eritma hajmi (ml)"]]} />
);

// ── summary: three volume concentrations ──────────────────────────────────────
const HajmiySum = () => {
  const A = sec(47.5);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(51.6)} top={CT} h={360} tab="Hajmiy ifoda">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 96, top: 40 }}>
            <Ink t={t} at={4} size={56}>{N("Uchalasi ham — hajmga nisbatan:")}</Ink>
          </div>
          <div style={{ position: "absolute", left: 96, top: 150, display: "flex", gap: 18 }}>
            <Chip t={t} at={r(47.72)} dark><Sym s="C" sub="M" size={46} /> mol/l</Chip>
            <Chip t={t} at={r(48.0) + 4} dark><Sym s="C" sub="N" size={46} /> ekv/l</Chip>
            <Chip t={t} at={r(48.0) + 8} dark><Sym s="T" size={46} /> g/ml</Chip>
          </div>
          <div style={{ position: "absolute", left: 96, top: 270 }}>
            <Underline t={t} at={r(49.84)} w={700} />
          </div>
        </>
      )}
    </Paper>
  );
};

const Molyal = () => (
  <Formula a={52.32} b={67.28} tab="4 · Molyal konsentratsiya" name="Molyal konsentratsiya" kind="Massaviy" h={640} sym={<Sym s="C" sub="m" size={92} />} num="n" den={<span>m<sub style={{ fontSize: 34 }}>erituvchi</sub></span>} atNum={sec(56.56) - sec(52.32)} atDen={sec(58.0) - sec(52.32)} unit="mol/kg" atUnit={sec(57.76) - sec(52.32)}
    legend={[[56.56, "n", "erigan modda mollar soni"], [58.0, "m", "erituvchi massasi (kg)"]]}
    extra={(t, r) => (
      <div style={{ position: "absolute", left: 96, right: 60, top: 500, display: "flex", alignItems: "center", gap: 16, opacity: interpolate(t, [r(63.66), r(64.2)], [0, 1], clamp) }}>
        <Chip t={t} at={r(63.92)}>{N("1 kg erituvchi")}</Chip>
        <Ink t={t} at={r(64.76)} size={44} dur={6}>+</Ink>
        <Chip t={t} at={r(65.04)}>{N("1 mol modda")}</Chip>
        <Ink t={t} at={r(65.72)} size={44} dur={6}>→</Ink>
        <Chip t={t} at={r(66.1)} dark>{N("1 molyal")}</Chip>
      </div>
    )} />
);

const Foiz = () => (
  <Formula a={67.34} b={78.8} tab="5 · Foiz konsentratsiya" name="Foiz konsentratsiya" kind="Massaviy" h={640} sym="C%" num={<span>m<sub style={{ fontSize: 34 }}>modda</sub></span>} den={<span>m<sub style={{ fontSize: 34 }}>eritma</sub></span>} atNum={sec(71.1) - sec(67.34)} atDen={sec(72.78) - sec(67.34)} times100={sec(73.62) - sec(67.34)} unit="%" atUnit={sec(73.9) - sec(67.34)}
    legend={[[71.1, "m", "erigan modda massasi"], [72.46, "m", "eritmaning umumiy massasi"]]}
    extra={(t, r) => {
      const p = pop(t, r(74.64));
      return (
        <div style={{ position: "absolute", left: 96, right: 60, top: 520, display: "flex", alignItems: "center", gap: 16, transform: `scale(${Math.min(p, 1.05)})`, opacity: Math.min(1, p * 2), transformOrigin: "left center" }}>
          <Mark t={t} at={r(74.8)} ok={false} s={56} />
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 32, color: D.no }}>{N("Massa ulush (ω) bilan adashtirmang!")}</div>
        </div>
      );
    }} />
);

// ── ω vs C% ───────────────────────────────────────────────────────────────────
const Scale: React.FC<{ t: number; at: number; label: React.ReactNode; max: string; fillAt: number }> = ({ t, at, label, max, fillAt }) => {
  const o = interpolate(t, [at, at + 8], [0, 1], clamp);
  const f = interpolate(t, [fillAt, fillAt + 24], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: o }}>
      <div style={{ width: 120, fontFamily: CAVEAT, fontWeight: 700, fontSize: 64, color: D.blue }}>{label}</div>
      <div style={{ position: "relative", width: 560 }}>
        <div style={{ height: 22, borderRadius: 11, border: `3px solid ${D.ink}`, background: "white", overflow: "hidden" }}>
          <div style={{ width: `${f * 100}%`, height: "100%", background: `linear-gradient(90deg, ${D.sky}, ${D.blue})` }} />
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: INTER, fontWeight: 800, fontSize: 30, color: D.ink, marginTop: 8 }}>
          <span>0</span>
          <span>{max}</span>
        </div>
      </div>
    </div>
  );
};
const Ulush = () => {
  const A = sec(78.82);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(90.3)} top={CT} h={560} tab="Massa ulush va foiz">
      {(t) => {
        const eq = pop(t, r(87.48));
        return (
          <>
            <div style={{ position: "absolute", left: 96, top: 50, display: "flex", flexDirection: "column", gap: 34 }}>
              <Scale t={t} at={r(79.12)} label="ω" max="1" fillAt={r(81.08)} />
              <Scale t={t} at={r(83.14)} label="C%" max="100" fillAt={r(83.84)} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 360, display: "flex", justifyContent: "center", alignItems: "center", gap: 22, transform: `scale(${eq})`, opacity: Math.min(1, eq * 2) }}>
              <div style={{ background: D.navy, color: "white", borderRadius: 20, padding: "16px 34px", display: "flex", alignItems: "center", gap: 18, fontFamily: CAVEAT, fontWeight: 700, fontSize: 76 }}>
                ω <span style={{ color: D.sky }}>× 100</span> = C%
              </div>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── final recap ───────────────────────────────────────────────────────────────
const Recap = () => {
  const A = sec(90.38);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(98.6)} top={CT} h={560} tab="Bir qarashda">
      {(t) => {
        const col = (x: number, at: number, title: string, sym: string, items: [number, React.ReactNode][]) => (
          <div style={{ position: "absolute", left: x, top: 50, width: 380 }}>
            <div style={{ background: D.navy, color: "white", borderRadius: 16, padding: "12px 0", textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 34, transform: `scale(${pop(t, at)})` }}>
              {N(title)} <span style={{ fontFamily: CAVEAT, color: D.sky, fontSize: 42 }}>({sym})</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 20, alignItems: "center" }}>
              {items.map(([a2, c], i) => (
                <Chip key={i} t={t} at={a2}>{c}</Chip>
              ))}
            </div>
          </div>
        );
        return (
          <>
            {col(70, r(90.38), "Massaviy", "m", [[r(90.7), <>C% {N("— foiz")}</>], [r(91.48), <><Sym s="C" sub="m" size={42} /> {N("— molyal")}</>]])}
            {col(490, r(94.22), "Hajmiy", "V", [[r(94.74), <><Sym s="C" sub="M" size={42} /> {N("— molyar")}</>], [r(95.56), <><Sym s="C" sub="N" size={42} /> {N("— normal")}</>], [r(96.5), <>T {N("— titr")}</>]])}
          </>
        );
      }}
    </Paper>
  );
};

// ── subscribe icon (last 5 s, no CTA text) ────────────────────────────────────
const SubIcon = () => {
  const f = useCurrentFrame();
  const A = DOSKA55_DURATION - 5 * FPS + 6;
  if (f < A) return null;
  const t = f - A;
  const inP = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const PX = [-110, 0, 140], TAP = [14, 24, 36];
  const cx = interpolate(t, [1, TAP[0], TAP[0] + 2, TAP[1], TAP[1] + 2, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [1, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 6 ? 1 - Math.sin((d / 6) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: 1380, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), fontFamily: INTER }}>
      <div style={{ position: "relative", background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={52} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={56} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 30, color: "white", padding: "13px 24px", borderRadius: 14, minWidth: 240, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 3, TAP[2] + 6, TAP[2] + 10], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// captions only where no card is on screen
const CH: [number, number, string][] = [
  [98.68, 100.95, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang,"],
  [101.0, 102.85, "keyingi dars nima bo'lishini yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const STEPS = [3.2, 11.68, 22.36, 33.46, 40.26, 52.32, 67.34, 78.82, 90.38].map(sec);

const Plate = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, DOSKA55_DURATION], [1.0, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 600px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Doska55: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <DoskaHeader topic="Konsentratsiya" steps={STEPS} end={DOSKA55_DURATION - 5 * FPS} />
    <DoskaHook kicker="Kimyo · doska" title="Konsentratsiya: 5 turi" sub="— bitta videoda, formulalari bilan" end={sec(3.1)} top={CT} />
    <Eritma />
    <Usullar />
    <Molyar />
    <Normal />
    <Titr />
    <HajmiySum />
    <Molyal />
    <Foiz />
    <Ulush />
    <Recap />
    <SubIcon />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);
