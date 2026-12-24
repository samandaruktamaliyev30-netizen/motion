import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { D, N, clamp, EASE, sec, Paper, Ink, Nuc, pop, DoskaHeader, DoskaHook, DoskaSub, Chip, Note, CAVEAT, FPS } from "../shared/Doska";

/**
 * v66 — kadrlar/59 "Atom turlari: izotop, izobar, izoton, izoelektron". DOSKA format, no watermark.
 * Cards below the chin (chin ≤ 896). Source jump-cut at 92.87 s hidden with a punch-in.
 */
const F = (p: string) => staticFile(`v66/${p}`);
export const DOSKA66_DURATION = 2937;
const CT = 1040;
const CAP_TOP = 970;

const B: React.FC<{ s: string; c?: string }> = ({ s, c = D.blue }) => <span style={{ color: c }}>{s}</span>;
const Def: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => {
  const k = interpolate(t, [at, at + 14], [0, 1], { ...clamp, easing: EASE });
  return <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, color: D.ink, lineHeight: 1.2, clipPath: `inset(-10% ${(1 - k) * 100}% -10% 0)` }}>{children}</div>;
};
/** nuclide tile with p / n counts */
const Tile: React.FC<{ t: number; at: number; m: number; z: number; s: string; hi?: "p" | "A" | "n" | "e"; e?: number; charge?: string; col?: string }> = ({ t, at, m, z, s, hi, e, charge, col = D.blue }) => {
  const p = pop(t, at);
  const n = m - z;
  const row = (k: string, v: number | string, on: boolean) => (
    <div style={{ display: "flex", justifyContent: "space-between", gap: 10, fontFamily: INTER, fontWeight: on ? 900 : 600, fontSize: 25, color: on ? col : D.mute, background: on ? `${col}14` : "transparent", borderRadius: 6, padding: "1px 6px" }}>
      <span>{k}</span>
      <span>{v}</span>
    </div>
  );
  return (
    <div style={{ width: 200, borderRadius: 18, background: "white", border: `3px solid ${col}`, padding: "10px 10px 8px", boxShadow: "0 6px 16px rgba(13,21,48,0.12)", transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      <div style={{ textAlign: "center", height: 78, display: "flex", justifyContent: "center", alignItems: "center", color: D.ink }}>
        <Nuc m={m} z={z} s={s} size={72} />
        {charge && <sup style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 32, marginLeft: 2 }}>{charge}</sup>}
      </div>
      {e === undefined ? (
        <>
          {row("p", z, hi === "p")}
          {row("A", m, hi === "A")}
          {row("n", n, hi === "n")}
        </>
      ) : (
        <>
          {row("p", z, false)}
          {row("e", e, hi === "e")}
        </>
      )}
    </div>
  );
};

// ── 1. atom ──────────────────────────────────────────────────────────────────
const Atom = () => {
  const A = sec(6.1);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(23.4)} top={CT} h={620} tab="Atom">
      {(t) => {
        const orb = interpolate(t, [r(11.0), r(12.4)], [0, 1], clamp);
        return (
          <>
            <svg width={330} height={330} viewBox="-165 -165 330 330" style={{ position: "absolute", left: 40, top: 70 }}>
              {[0, 60, 120].map((a, i) => (
                <ellipse key={i} rx={140} ry={52} fill="none" stroke={D.sky} strokeWidth={4} transform={`rotate(${a})`} opacity={orb} />
              ))}
              {[0, 1, 2].map((i) => {
                const ang = t / 9 + (i * 2 * Math.PI) / 3;
                const rot = (i * 60 * Math.PI) / 180;
                const x = 140 * Math.cos(ang), y = 52 * Math.sin(ang);
                return <circle key={i} cx={x * Math.cos(rot) - y * Math.sin(rot)} cy={x * Math.sin(rot) + y * Math.cos(rot)} r={10} fill={D.blue} opacity={orb} />;
              })}
              <g transform={`scale(${pop(t, r(7.7))})`}>
                {[[-12, -8, D.no], [10, -10, "#9aa6bf"], [-4, 10, "#9aa6bf"], [14, 8, D.no], [0, -2, D.no]].map(([x, y, c], i) => (
                  <circle key={i} cx={x as number} cy={y as number} r={13} fill={c as string} stroke="white" strokeWidth={2} />
                ))}
              </g>
            </svg>
            <div style={{ position: "absolute", left: 400, right: 40, top: 70, display: "flex", flexDirection: "column", gap: 12 }}>
              <Note t={t} at={r(7.7)} size={28}><B s="●" c={D.no} /> {N("yadro (+): protonlar, neytronlar")}</Note>
              <Note t={t} at={r(11.9)} size={28}><B s="●" /> {N("atrofida: elektronlar")}</Note>
            </div>
            <div style={{ position: "absolute", left: 400, top: 220, display: "flex", flexDirection: "column", gap: 8 }}>
              <Ink t={t} at={r(17.9)} size={58} dur={14}>Z = p = e</Ink>
              <Ink t={t} at={r(16.3)} size={58} dur={14}>A = p + n</Ink>
              <Ink t={t} at={r(20.4)} size={58} dur={14}><B s="n" /> = A − p</Ink>
            </div>
            <div style={{ position: "absolute", left: 60, right: 40, top: 470, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Chip t={t} at={r(16.3)} size={24}>{N("A — massa soni")}</Chip>
              <Chip t={t} at={r(17.0)} size={24}>{N("Z — yadro zaryadi")}</Chip>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 2. izotoplar ─────────────────────────────────────────────────────────────
const Izotop = () => {
  const A = sec(23.58);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(50.0)} top={CT} h={700} tab="1 · Izotoplar">
      {(t) => {
        const g2 = t >= r(33.6), g3 = t >= r(38.4);
        return (
          <>
            <div style={{ position: "absolute", left: 80, right: 50, top: 46 }}>
              <Def t={t} at={r(25.6)}><B s={N("Protonlar soni")} />{N(" bir xil, massa soni har xil")}</Def>
            </div>
            <div style={{ position: "absolute", left: 50, right: 40, top: 150, display: "flex", gap: 16, justifyContent: "center" }}>
              {!g2 && (
                <>
                  <Tile t={t} at={r(29.8)} m={1} z={1} s="H" hi="p" />
                  <Tile t={t} at={r(30.2)} m={2} z={1} s="H" hi="p" />
                  <Tile t={t} at={r(30.5)} m={3} z={1} s="H" hi="p" />
                </>
              )}
              {g2 && !g3 && (
                <>
                  <Tile t={t} at={r(33.6)} m={16} z={8} s="O" hi="p" />
                  <Tile t={t} at={r(36.8)} m={17} z={8} s="O" hi="p" />
                  <Tile t={t} at={r(37.1)} m={18} z={8} s="O" hi="p" />
                </>
              )}
              {g3 && (
                <>
                  <Tile t={t} at={r(38.9)} m={235} z={92} s="U" hi="p" />
                  <Tile t={t} at={r(39.5)} m={238} z={92} s="U" hi="p" />
                </>
              )}
            </div>
            <div style={{ position: "absolute", left: 80, right: 50, top: 500, display: "flex", flexDirection: "column", gap: 10 }}>
              <Note t={t} at={r(31.2)} size={28} color={D.mute}>{N(g3 ? "Uran izotoplari — atom elektr stansiyalarida ishlatiladi" : g2 ? "Kislorod: hammasida 8 tadan proton" : "Vodorod: hammasida 1 tadan proton")}</Note>
              {g3 && <Chip t={t} at={r(48.4)} dark size={28}>p = 92 · A: 235 va 238</Chip>}
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 3. izobarlar ─────────────────────────────────────────────────────────────
const Izobar = () => {
  const A = sec(50.12);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(72.0)} top={CT} h={720} tab="2 · Izobarlar">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 80, right: 50, top: 46 }}>
            <Def t={t} at={r(51.1)}><B s={N("Massa soni")} />{N(" bir xil, yadro zaryadi har xil")}</Def>
          </div>
          <div style={{ position: "absolute", left: 50, right: 40, top: 150, display: "flex", gap: 16, justifyContent: "center" }}>
            <Tile t={t} at={r(52.6)} m={40} z={19} s="K" hi="A" col={D.ok} />
            <Tile t={t} at={r(53.2)} m={40} z={18} s="Ar" hi="A" col={D.ok} />
            <Tile t={t} at={r(53.8)} m={40} z={20} s="Ca" hi="A" col={D.ok} />
          </div>
          <div style={{ position: "absolute", left: 80, right: 50, top: 470, display: "flex", flexDirection: "column", gap: 12 }}>
            <Note t={t} at={r(54.7)} size={28} color={D.mute}>{N("Yadro zaryadi va elektronlar soni — har xil")}</Note>
            {(() => {
              const p = pop(t, r(58.7));
              return (
                <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 18px", borderRadius: 16, background: "#eef8f3", border: `2px solid ${D.ok}`, transform: `scale(${p})`, transformOrigin: "left center", opacity: Math.min(1, p * 2) }}>
                  <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 26, color: "white", background: D.ok, borderRadius: 10, padding: "4px 12px" }}>{N("Izobar")}</div>
                  <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 28, color: D.ink }}>{N("tengdoshlar: oilasi har xil, yoshi bir xil")}</div>
                </div>
              );
            })()}
            {(() => {
              const p = pop(t, r(66.2));
              return (
                <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 18px", borderRadius: 16, background: "#eef4ff", border: `2px solid ${D.blue}`, transform: `scale(${p})`, transformOrigin: "left center", opacity: Math.min(1, p * 2) }}>
                  <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 26, color: "white", background: D.blue, borderRadius: 10, padding: "4px 12px" }}>{N("Izotop")}</div>
                  <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 28, color: D.ink }}>{N("bitta oila farzandlari, yoshi har xil")}</div>
                </div>
              );
            })()}
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 4. izotonlar ─────────────────────────────────────────────────────────────
const Izoton = () => {
  const A = sec(72.08);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(84.3)} top={CT} h={640} tab="3 · Izotonlar">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 80, right: 50, top: 46 }}>
            <Def t={t} at={r(72.7)}><B s={N("Neytronlar soni")} c={D.no} />{N(" bir xil")}</Def>
          </div>
          <div style={{ position: "absolute", left: 60, top: 140, display: "flex", gap: 20 }}>
            <Tile t={t} at={r(79.4)} m={27} z={13} s="Al" hi="n" col={D.no} />
            <Tile t={t} at={r(80.9)} m={28} z={14} s="Si" hi="n" col={D.no} />
          </div>
          <div style={{ position: "absolute", left: 470, top: 150, display: "flex", flexDirection: "column", gap: 10 }}>
            <Ink t={t} at={r(79.5)} size={54} dur={14}>27 − 13 = <B s="14" c={D.no} /></Ink>
            <Ink t={t} at={r(80.9)} size={54} dur={14}>28 − 14 = <B s="14" c={D.no} /></Ink>
          </div>
          <div style={{ position: "absolute", left: 80, right: 50, top: 470 }}>
            <Note t={t} at={r(73.4)} size={28} color={D.mute}>{N("Fe'li o'xshash, lekin yoshi ham, kelib chiqishi ham har xil odamlar kabi")}</Note>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 5. izoelektronlar ────────────────────────────────────────────────────────
const Izoelektron = () => {
  const A = sec(84.4);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(92.4)} top={CT} h={600} tab="4 · Izoelektronlar">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 80, right: 50, top: 46 }}>
            <Def t={t} at={r(86.4)}><B s={N("Elektronlar soni")} c={D.navy} />{N(" bir xil zarrachalar")}</Def>
          </div>
          <div style={{ position: "absolute", left: 50, right: 40, top: 150, display: "flex", gap: 16, justifyContent: "center" }}>
            <Tile t={t} at={r(88.2)} m={19} z={9} s="F" e={10} charge="−" hi="e" col={D.navy} />
            <Tile t={t} at={r(88.6)} m={20} z={10} s="Ne" e={10} hi="e" col={D.navy} />
            <Tile t={t} at={r(89.0)} m={23} z={11} s="Na" e={10} charge="+" hi="e" col={D.navy} />
          </div>
          <div style={{ position: "absolute", left: 80, right: 50, top: 440 }}>
            <Note t={t} at={r(89.6)} size={26} color={D.mute}>{N("Masalan: F⁻, Ne, Na⁺ — hammasida 10 tadan elektron")}</Note>
          </div>
        </>
      )}
    </Paper>
  );
};

const CH: [number, number, string][] = [
  [92.8, 95.44, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang"],
  [95.44, 97.9, "va keyingi mavzu qaysi bo'lishini izohda yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const STEPS = [6.1, 23.58, 50.12, 72.08, 84.4].map(sec);

const Plate = () => {
  const f = useCurrentFrame();
  let z = interpolate(f, [0, DOSKA66_DURATION], [1.0, 1.035], clamp);
  if (f >= sec(92.87)) z *= interpolate(f, [sec(92.87), sec(92.87) + 3], [1, 1.1], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 560px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Doska66: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <DoskaHeader topic="Atom turlari" steps={STEPS} end={DOSKA66_DURATION - 5 * FPS} />
    <DoskaHook kicker="Kimyo" title="Izotop, izobar, izoton" sub="— va izoelektronlar" end={sec(5.9)} top={CT} />
    <Atom />
    <Izotop />
    <Izobar />
    <Izoton />
    <Izoelektron />
    <DoskaSub dur={DOSKA66_DURATION} top={1360} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);
