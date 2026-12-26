import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER, StyleCaptions } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";

/**
 * v77 — re-edit of v65 (kadrlar/58 "Sof modda, oddiy modda, aralashma, murakkab modda") as MOTION instead of doska cards.
 * One navy stage under the chin with live particle models; the teacher and the whiteboard stay visible above it.
 * No photos (user's request). House captions between the scenes. Footage colour untouched.
 * Particle pictures are schematic, not to scale. Source jump-cut at 129.57 s is hidden by a punch-in.
 */
const FPS = 30;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const MODDA77_DURATION = 4014;
const SKY = "#5cc4ff", RED = "#ff4a5c", OK = "#37dd8f", INK = "#06122e";
const ez = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: OUT });
const pop = (t: number, at: number) => Math.max(0, spring({ frame: t - at, fps: FPS, config: { damping: 14, stiffness: 180 } }));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// ── speaker + title behind the head ──────────────────────────────────────────
const SHOTS: [number, number][] = [[0, 1], [5.92, 1], [20.55, 1.05], [27.22, 1], [42.9, 1.05], [55.2, 1], [64.4, 1.05], [76, 1], [93.46, 1.05], [104.04, 1], [116, 1.05], [125.56, 1], [129.57, 1.1]];
const Speaker: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  let i = 0;
  SHOTS.forEach(([t], j) => { if (f >= s(t)) i = j; });
  const prev = i ? SHOTS[i - 1][1] : 1;
  const k = lerp(prev, SHOTS[i][1], i === SHOTS.length - 1 ? ez(f, s(SHOTS[i][0]), s(SHOTS[i][0]) + 3) : ez(f, s(SHOTS[i][0]), s(SHOTS[i][0]) + 16));
  return <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: "540px 900px" }}>{children}</AbsoluteFill>;
};
const Title = () => {
  const f = useCurrentFrame();
  if (f >= 178) return null;
  const m = f < 90 ? "mA" : "mB", n = f < 90 ? f + 1 : f - 89;
  let k = 0;
  const line = (t: string, size: number, color: string) => (
    <div style={{ fontFamily: INTER, letterSpacing: "-0.035em", whiteSpace: "nowrap", fontWeight: 900, fontSize: size, lineHeight: 0.98, color, textShadow: "0 6px 26px rgba(0,0,0,.75), 0 0 60px rgba(0,0,0,.45)" }}>
      {[...N(t)].map((c, i) => {
        const p = ez(f, 1 + k * 0.9, 10 + k++ * 0.9);
        return <span key={i} style={{ display: "inline-block", opacity: p > 0.02 ? 1 : 0, clipPath: `inset(${(1 - p) * 100}% -20% -20% -20%)`, transform: `translateY(${(1 - p) * 60}px)` }}>{c === " " ? "\u00a0" : c}</span>;
      })}
    </div>
  );
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: 205, textAlign: "center", opacity: interpolate(f, [172, 178], [1, 0], clamp) }}>
        {line("SOF MODDA", 172, "white")}
        {line("yoki ARALASHMA?", 118, SKY)}
      </div>
      <Img src={staticFile(`v77/fg/${m}_${String(n).padStart(3, "0")}.webp`)} style={{ position: "absolute", width: 1080, height: 1920 }} />
    </>
  );
};

// ── stage ────────────────────────────────────────────────────────────────────
const W = 890, H = 510, TOP = 970;
const Stage: React.FC<{ a: number; b: number; children: (t: number, r: (x: number) => number) => React.ReactNode }> = ({ a, b, children }) => {
  const f = useCurrentFrame(), A = s(a), B = s(b);
  if (f < A || f >= B) return null;
  const t = f - A, p = ez(t, 0, 14), o = interpolate(f, [B - 7, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "absolute", left: 36, top: TOP, width: W, height: H, borderRadius: 40, overflow: "hidden", clipPath: `inset(${(1 - p) * 100}% 0 0 0 round 40px)`, transform: `translateY(${(1 - p) * 60 + o * 50}px)`, opacity: 1 - o, background: "linear-gradient(160deg, #17458c 0%, #0c2559 55%, #081a42 100%)" }}>
      <div style={{ position: "absolute", inset: -30, backgroundImage: "radial-gradient(rgba(255,255,255,.12) 1.6px, transparent 2.2px)", backgroundSize: "22px 22px", transform: `translate(${-t * 0.15}px, ${-t * 0.25}px)` }} />
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
        <defs>
          {([["o", "#ff9a9a", "#e2283c"], ["n", "#b4d1ff", "#3b7bf0"], ["h", "#ffffff", "#c3cfe0"], ["na", "#d9b8ff", "#8a45e0"], ["cl", "#a8f5c2", "#1ea85b"], ["fe", "#eef2f8", "#8795ab"], ["au", "#ffe59a", "#d79a1e"], ["cu", "#ffc3a0", "#c4622d"], ["c", "#7d8799", "#2a3140"]] as const).map(([id, x, y]) => (
            <radialGradient key={id} id={`g77${id}`} cx="35%" cy="30%" r="75%"><stop offset="0%" stopColor={x} /><stop offset="100%" stopColor={y} /></radialGradient>
          ))}
        </defs>
        {children(t, (x) => s(x) - A)}
      </svg>
    </div>
  );
};

type El = "o" | "n" | "h" | "na" | "cl" | "fe" | "au" | "cu" | "c";
const txt = { fontFamily: INTER, letterSpacing: "-0.03em" } as const;
/** SVG text with _2_ subscripts, wiped in from the left */
const T: React.FC<{ x: number; y: number; size?: number; fill?: string; w?: number; anchor?: "start" | "middle" | "end"; k?: number; children: string }> = ({ x, y, size = 40, fill = "white", w = 800, anchor = "start", k = 1, children }) => (
  <text x={x} y={y + (1 - k) * 26} opacity={Math.min(1, k * 1.5)} textAnchor={anchor} style={txt} fontWeight={w} fontSize={size} fill={fill}>
    {/* keep "CH" of CH₃COOH out of the ch→ç rule */}
    {children.split(/(CH_)/).map((x) => (x === "CH_" ? x : N(x))).join("").split("_").map((p, i) => (i % 2 ? <tspan key={i} dy={size * 0.2} fontSize={size * 0.62}>{p}</tspan> : <tspan key={i} dy={i ? -size * 0.2 : 0}>{p}</tspan>))}
  </text>
);
const Tag: React.FC<{ k: number; x: number; y: number; w: number; c?: string; ink?: string; size?: number; children: string }> = ({ k, x, y, w, c = "white", ink = INK, size = 38, children }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><rect x={-w / 2} y={-34} width={w} height={68} rx={22} fill={c} /><T x={0} y={size * 0.35} size={size} w={900} fill={ink} anchor="middle">{children}</T></g>
);
const Head: React.FC<{ t: number; children: string }> = ({ t, children }) => <T x={40} y={72} size={50} w={900} k={ez(t, 4, 15)}>{children}</T>;
const Atom: React.FC<{ x: number; y: number; r: number; e: El; t?: string }> = ({ x, y, r, e, t }) => (
  <g transform={`translate(${x} ${y})`}><circle r={r} fill={`url(#g77${e})`} />{t && <text y={r * 0.31} textAnchor="middle" style={txt} fontWeight={900} fontSize={r * 0.86} fill={["h", "fe", "au", "cu"].includes(e) ? INK : "white"}>{t}</text>}</g>
);
const G: React.FC<{ x: number; y: number; a?: number; k?: number; children: React.ReactNode }> = ({ x, y, a = 0, k = 1, children }) => <g transform={`translate(${x} ${y}) rotate(${a}) scale(${Math.max(0, k)})`}>{children}</g>;
const Duo: React.FC<{ e: El }> = ({ e }) => <><Atom x={-17} y={0} r={22} e={e} /><Atom x={17} y={0} r={22} e={e} /></>;
const Water = () => <><Atom x={-22} y={18} r={14} e="h" /><Atom x={22} y={18} r={14} e="h" /><Atom x={0} y={-2} r={25} e="o" /></>;
/** CH₃COOH, flat schematic */
const Acid = () => (
  <>
    <path d="M-42 0 H14 M14 0 L42 -40 M14 0 L46 36 H76" stroke="white" strokeWidth={7} fill="none" opacity={0.6} />
    <Atom x={-74} y={-20} r={14} e="h" /><Atom x={-74} y={20} r={14} e="h" /><Atom x={-42} y={-36} r={14} e="h" />
    <Atom x={-42} y={0} r={26} e="c" /><Atom x={14} y={0} r={26} e="c" /><Atom x={42} y={-42} r={24} e="o" /><Atom x={46} y={38} r={24} e="o" /><Atom x={80} y={38} r={14} e="h" />
  </>
);
const Box: React.FC<{ x: number; y: number; w: number; h: number; c?: string; o?: number }> = ({ x, y, w, h, c = "rgba(255,255,255,.7)", o = 1 }) => <rect x={x} y={y} width={w} height={h} rx={28} fill="rgba(255,255,255,.07)" stroke={c} strokeWidth={4} opacity={o} />;
/** i-th particle on a jittered grid inside a box, drifting */
const cell = (i: number, t: number, x: number, y: number, w: number, h: number, cols: number, rows: number) => ({
  x: x + (w / cols) * ((i % cols) + 0.5) + (random(`x${i}`) - 0.5) * 14 + Math.sin(t / 17 + i * 1.9) * 7,
  y: y + (h / rows) * (Math.floor(i / cols) + 0.5) + (random(`y${i}`) - 0.5) * 12 + Math.cos(t / 20 + i * 2.3) * 6,
  a: random(`a${i}`) * 360 + t * (random(`r${i}`) - 0.5) * 2.2,
});

// ── scene bodies (shared by the lesson and the recap) ────────────────────────
const WaterBox: React.FC<{ t: number; at?: number }> = ({ t, at = 4 }) => (
  <><Box x={40} y={110} w={390} h={330} />{Array.from({ length: 16 }, (_, i) => { const p = cell(i, t, 48, 118, 374, 314, 4, 4); return <G key={i} {...p} k={pop(t, at + i * 0.9)}><Water /></G>; })}</>
);
const Elements: React.FC<{ t: number; at: number[] }> = ({ t, at }) => (
  <>
    {(["O_2_", "N_2_", "Fe", "Au"] as const).map((l, c) => {
      const k = pop(t, at[c]), x = 40 + c * 206;
      return (
        <g key={l} transform={`translate(0 ${(1 - Math.min(1, k)) * 60})`} opacity={Math.min(1, k * 1.5)}>
          <Box x={x} y={150} w={192} h={260} />
          {c < 2
            ? [[60, 48], [130, 92], [58, 138], [132, 170]].map(([a, b], i) => <G key={i} x={x + a + Math.sin(t / 14 + i * 2) * 6} y={150 + b + Math.cos(t / 16 + i) * 6} a={i * 70 + t * (i % 2 ? 0.9 : -0.9)}><Duo e={c ? "n" : "o"} /></G>)
            : Array.from({ length: 9 }, (_, i) => <Atom key={i} x={x + 44 + (i % 3) * 52} y={150 + 46 + Math.floor(i / 3) * 52 + Math.sin(t / 4 + i) * 1.2} r={25} e={c === 2 ? "fe" : "au"} />)}
          <T x={x + 96} y={390} size={46} w={900} anchor="middle">{l}</T>
        </g>
      );
    })}
  </>
);
const isO = (i: number) => [2, 7, 12, 19].includes(i); // 4 O₂ of 20 molecules = 1 : 4
const Air: React.FC<{ t: number; tO: number; tN: number; split: number }> = ({ t, tO, tN, split }) => {
  let no = 0, nn = 0;
  return (
    <>
      <Box x={40} y={110} w={810} h={270} o={1 - split} /><Box x={40} y={110} w={230} h={270} c={RED} o={split} /><Box x={300} y={110} w={550} h={270} c="#8ab6ff" o={split} />
      {Array.from({ length: 20 }, (_, i) => {
        const o = isO(i), j = o ? no++ : nn++, p = cell(i, t, 50, 118, 790, 254, 7, 3), e = pop(t, (o ? tO : tN) + (j % 8) * 1.3);
        const tx = o ? 105 + (j % 2) * 100 : 345 + (j % 6) * 92, ty = o ? 185 + Math.floor(j / 2) * 115 : 160 + Math.floor(j / 6) * 84;
        return <G key={i} x={lerp(p.x, tx + Math.sin(t / 15 + i) * 5, split) + (1 - Math.min(1, e)) * (o ? -260 : 260)} y={lerp(p.y, ty + Math.cos(t / 17 + i) * 5, split)} a={p.a} k={e}><Duo e={o ? "o" : "n"} /></G>;
      })}
    </>
  );
};
/** NaCl lattice, 6×3; `shake` 0..1, `apart` 0..1 pulls Na left and Cl right */
const Salt: React.FC<{ t: number; at?: number; shake?: number; apart?: number }> = ({ t, at = 4, shake = 0, apart = 0 }) => {
  let a = 0, b = 0;
  return (
    <g transform={`translate(${Math.sin(t * 1.7) * 13 * shake} ${Math.cos(t * 2.1) * 5 * shake})`}>
      {Array.from({ length: 18 }, (_, i) => {
        const c = i % 6, r = Math.floor(i / 6), na = (c + r) % 2 === 0, j = na ? a++ : b++;
        const x = lerp(200 + c * 98, (na ? 110 : 560) + (j % 3) * (na ? 98 : 118), apart), y = lerp(158 + r * 92, 158 + Math.floor(j / 3) * 92, apart) + Math.sin(t / 12 + i) * 4 * apart;
        return <G key={i} x={x} y={y} k={pop(t, at + (c + r) * 1.4)}><Atom x={0} y={0} r={na ? 37 : 53} e={na ? "na" : "cl"} t={na ? "Na" : "Cl"} /></G>;
      })}
    </g>
  );
};

// ── lesson scenes ────────────────────────────────────────────────────────────
const Sof = () => (
  <Stage a={5.92} b={20.55}>{(t, r) => (
    <>
      <Head t={t}>1 · Sof modda</Head>
      <WaterBox t={t} />
      <T x={466} y={158} size={44} w={900} fill={SKY} k={ez(t, r(7.4), r(7.9))}>bitta komponent</T>
      <T x={466} y={204} size={36} w={700} k={ez(t, r(8.7), r(9.1))}>dan iborat modda</T>
      {([["O_2_", 10.5, 530], ["N_2_", 11.0, 668], ["H_2_O", 12.7, 804]] as const).map(([l, at, x]) => <Tag key={l} k={pop(t, r(at))} x={x} y={276} w={122} size={42}>{l}</Tag>)}
      <T x={466} y={366} size={36} w={800} k={ez(t, r(15.8), r(16.2))}>distillangan suv — sof</T>
      <T x={466} y={416} size={34} w={700} fill={SKY} k={ez(t, r(18.2), r(18.7))}>tarkibi esa murakkab</T>
      <T x={235} y={482} size={34} w={800} anchor="middle" k={ez(t, r(12.7), r(13.1))}>faqat H_2_O molekulasi</T>
    </>
  )}</Stage>
);
const SofMisol = () => (
  <Stage a={20.55} b={27.15}>{(t, r) => (
    <>
      <Head t={t}>Bular ham sof modda</Head>
      {([["H_2_O", "suv", 20.75], ["NaCl", "osh tuzi", 21.5], ["CH_3_COOH", "100% sirka kislota", 22.2]] as const).map(([l, n, at], c) => {
        const k = pop(t, r(at)), x = 40 + c * 276;
        return (
          <g key={l} transform={`translate(0 ${(1 - Math.min(1, k)) * 60})`} opacity={Math.min(1, k * 1.5)}>
            <Box x={x} y={110} w={258} h={280} />
            {c === 0 && <G x={x + 129} y={210} a={Math.sin(t / 14) * 9} k={2.1}><Water /></G>}
            {c === 1 && Array.from({ length: 6 }, (_, i) => { const na = (i % 3 + Math.floor(i / 3)) % 2 === 0; return <Atom key={i} x={x + 62 + (i % 3) * 67} y={178 + Math.floor(i / 3) * 67} r={na ? 26 : 38} e={na ? "na" : "cl"} />; })}
            {c === 2 && <G x={x + 128} y={212} a={Math.sin(t / 16) * 6} k={1.28}><Acid /></G>}
            <T x={x + 129} y={326} size={c === 2 ? 40 : 50} w={900} anchor="middle">{l}</T>
            <T x={x + 129} y={368} size={27} w={700} fill={SKY} anchor="middle">{n}</T>
          </g>
        );
      })}
      <Tag k={pop(t, r(25.9))} x={445} y={446} w={640} c={OK}>✓ boshqa modda aralashmagan</Tag>
    </>
  )}</Stage>
);
const Oddiy = () => (
  <Stage a={27.22} b={42.85}>{(t, r) => (
    <>
      <Head t={t}>2 · Oddiy modda</Head>
      <T x={40} y={122} size={36} w={700} fill={SKY} k={ez(t, r(29.6), r(30.1))}>faqat bitta element atomlaridan iborat</T>
      <Elements t={t} at={[r(32.6), r(33.3), r(33.8), r(34.8)]} />
      <Tag k={pop(t, r(41.4))} x={445} y={460} w={680} c={OK}>oddiy modda sof ham bo'la oladi</Tag>
    </>
  )}</Stage>
);
const Havo = () => (
  <Stage a={46.75} b={54.8}>{(t, r) => (
    <>
      <Head t={t}>3 · Aralashma: havo</Head>
      <Air t={t} tO={r(47.1)} tN={r(47.8)} split={0} />
      <Tag k={pop(t, r(49.8))} x={180} y={440} w={270} c={RED} ink="white">O_2_ — 1 qism</Tag>
      <Tag k={pop(t, r(50.0))} x={480} y={440} w={280} c="#3b7bf0" ink="white">N_2_ — 4 qism</Tag>
      <Tag k={pop(t, r(51.2))} x={742} y={440} w={200}>= havo</Tag>
    </>
  )}</Stage>
);
const Tilla = () => (
  <Stage a={55.1} b={64.35}>{(t, r) => {
    const m = ez(t, r(57.0), r(57.9));
    let a = 0, b = 0;
    return (
      <>
        <Head t={t}>{"Aralashma: tilla"}</Head>
        {Array.from({ length: 24 }, (_, i) => {
          const c = i % 8, row = Math.floor(i / 8), cu = [2, 5, 9, 15, 17, 22].includes(i), j = cu ? b++ : a++;
          const x0 = cu ? 610 + (j % 3) * 74 : 70 + (j % 6) * 74, y0 = 160 + Math.floor(j / (cu ? 3 : 6)) * 74;
          return <G key={i} x={lerp(x0, 184 + c * 74, m)} y={lerp(y0, 160 + row * 74, m) - Math.sin(m * Math.PI) * (cu ? 60 : -20)} k={pop(t, (cu ? r(55.72) : 4) + (j % 6) * 1.2)}><Atom x={0} y={0} r={35} e={cu ? "cu" : "au"} t={cu ? "Cu" : "Au"} /></G>;
        })}
        <T x={255} y={446} size={44} w={800} anchor="middle" k={ez(t, 6, 16) * (1 - m)}>oltin</T>
        <T x={684} y={446} size={44} w={800} anchor="middle" k={ez(t, r(55.72), r(56)) * (1 - m)}>mis</T>
        <Tag k={pop(t, r(57.2))} x={445} y={436} w={560}>oltin + mis = tilla</Tag>
      </>
    );
  }}</Stage>
);
const Sirka = () => (
  <Stage a={64.4} b={72.45}>{(t, r) => (
    <>
      <Head t={t}>Aralashma: uy sirkasi</Head>
      <Box x={40} y={110} w={810} h={270} />
      {Array.from({ length: 21 }, (_, i) => { const ac = i === 9 || i === 12, p = cell(i, t, 48, 116, 794, 258, 7, 3); return <G key={i} x={p.x} y={p.y} a={ac ? Math.sin(t / 20 + i) * 8 : p.a} k={ac ? pop(t, r(67.6) + i) * 0.72 : pop(t, 4 + i * 0.7) * 0.92}>{ac ? <Acid /> : <Water />}</G>; })}
      <Tag k={pop(t, r(67.7))} x={310} y={440} w={520}>CH_3_COOH + H_2_O</Tag>
      <Tag k={pop(t, r(69.0))} x={718} y={440} w={250} c={SKY}>aralashma</Tag>
    </>
  )}</Stage>
);
const Ajrat = () => (
  <Stage a={72.5} b={75.95}>{(t, r) => (
    <>
      <Head t={t}>Aralashmani ajratish</Head>
      <Air t={t + 60} tO={0} tN={0} split={ez(t, r(73.1), r(74.2))} />
      <Tag k={pop(t, r(73.4))} x={445} y={442} w={620} c={OK}>✓ fizik usulda ajraladi</Tag>
    </>
  )}</Stage>
);
const Tuz = () => (
  <Stage a={76.7} b={93.42}>{(t, r) => {
    const sh = interpolate(t, [r(85.3), r(85.5), r(86.2), r(86.5)], [0, 1, 1, 0], clamp), ap = ez(t, r(91.2), r(92.4));
    const at = t + s(76.7);
    const phase = at < s(82.5) ? 0 : at < s(85.3) ? 1 : at < s(86.6) ? 2 : 3;
    const h = ["4 · Murakkab modda", "4 · Murakkab modda", "4 · Murakkab modda", "NaCl ni ajratish"][phase];
    return (
      <>
        <Head t={phase === 3 ? t - r(86.6) : t}>{h}</Head>
        <Salt t={t} at={r(78.9)} shake={sh} apart={ap} />
        {phase === 0 && <><Tag k={pop(t, r(79.5))} x={200} y={446} w={210}>NaCl</Tag><Tag k={pop(t, r(80.5))} x={580} y={446} w={500} c={SKY}>2 xil element: Na, Cl</Tag></>}
        {phase === 1 && <Tag k={pop(t, r(83.2))} x={445} y={446} w={740} c={OK}>✓ faqat kimyoviy usulda ajraladi</Tag>}
        {phase === 2 && <Tag k={pop(t, r(85.4))} x={445} y={446} w={620} c={RED} ink="white">✕ fizik usulda ajralmaydi</Tag>}
        {phase === 3 && <Tag k={pop(t, r(89.2))} x={445} y={446} w={660} c={SKY}>kimyoviy reaksiya kerak</Tag>}
      </>
    );
  }}</Stage>
);
const Uksus = () => (
  <Stage a={93.46} b={99.0}>{(t, r) => (
    <>
      <Head t={t}>100% sirka kislota-chi?</Head>
      <Box x={40} y={110} w={380} h={330} />
      <G x={228} y={268} a={Math.sin(t / 15) * 6} k={2 * pop(t, 6)}><Acid /></G>
      <T x={460} y={176} size={58} w={900} k={ez(t, r(94.3), r(94.8))}>CH_3_COOH</T>
      <Tag k={pop(t, r(95.7))} x={655} y={268} w={390} c={OK}>✓ murakkab modda</Tag>
      <Tag k={pop(t, r(97.9))} x={655} y={362} w={390} c={RED} ink="white">✕ aralashma emas</Tag>
    </>
  )}</Stage>
);
const Farqi = () => (
  <Stage a={99.05} b={104.0}>{(t, r) => {
    const g = ez(t, r(100.2), r(101.2)), sh = interpolate(t, [r(103.0), r(103.1), r(103.6), r(103.8)], [0, 1, 1, 0], clamp);
    return (
      <>
        <T x={232} y={72} size={42} w={900} anchor="middle" k={ez(t, 4, 14)}>Aralashma</T>
        <Box x={40} y={100} w={385} h={270} c={OK} />
        {Array.from({ length: 12 }, (_, i) => { const o = i % 2 === 0, j = Math.floor(i / 2), p = cell(i, t, 50, 108, 365, 254, 4, 3); return <G key={i} x={lerp(p.x, (o ? 92 : 290) + (j % 2) * 82, g)} y={lerp(p.y, 150 + Math.floor(j / 2) * 84, g)} a={p.a} k={pop(t, 4 + i) * 0.86}><Duo e={o ? "o" : "n"} /></G>; })}
        <line x1={232} x2={232} y1={116} y2={116 + 238 * g} stroke="white" strokeWidth={4} strokeDasharray="12 10" />
        <T x={657} y={72} size={42} w={900} anchor="middle" k={ez(t, r(101.7), r(102.1))}>Murakkab modda</T>
        <g opacity={ez(t, r(101.6), r(102.0))}>
          <Box x={465} y={100} w={385} h={270} c={RED} />
          <g transform={`translate(${Math.sin(t * 1.7) * 10 * sh} 0)`}>{Array.from({ length: 12 }, (_, i) => { const c = i % 4, q = Math.floor(i / 4), na = (c + q) % 2 === 0; return <Atom key={i} x={528 + c * 86} y={156 + q * 80} r={na ? 32 : 46} e={na ? "na" : "cl"} t={na ? "Na" : "Cl"} />; })}</g>
        </g>
        <Tag k={pop(t, r(101.0))} x={232} y={436} w={385} c={OK} size={30}>✓ fizik usulda ajraladi</Tag>
        <Tag k={pop(t, r(103.2))} x={657} y={436} w={385} c={RED} ink="white" size={30}>✕ fizik usulda ajralmaydi</Tag>
      </>
    );
  }}</Stage>
);
/** recap: four tabs, the live model changes with the teacher's words */
const Xulosa = () => (
  <Stage a={108.24} b={129.35}>{(t, r) => {
    const at = [109.6, 116.0, 118.88, 125.56].map(r), names = ["Sof", "Oddiy", "Aralashma", "Murakkab"], wd = [150, 180, 260, 240];
    let cur = -1;
    at.forEach((x, i) => { if (t >= x) cur = i; });
    const l = cur >= 0 ? t - at[cur] : 0, inn = ez(l, 0, 9);
    let x = 40;
    return (
      <>
        {names.map((n, i) => { const x0 = x; x += wd[i] - 8; const on = i === cur, k = pop(t, 4 + i * 3); return <g key={n} transform={`translate(${x0 + wd[i] / 2 - 8} 56) scale(${k})`}><rect x={-wd[i] / 2 + 8} y={-29} width={wd[i] - 18} height={58} rx={20} fill={on ? "white" : "rgba(255,255,255,.13)"} /><T x={-1} y={12} size={35} w={900} anchor="middle" fill={on ? INK : "white"}>{n}</T></g>; })}
        <g opacity={Math.min(1, inn * 1.5)} transform={`translate(${(1 - inn) * 90} 0)`}>
          {cur === 0 && <>
            <WaterBox t={l} at={0} />
            <T x={466} y={190} size={42} w={900} fill={SKY} k={ez(t, r(112.3), r(112.8))}>komponentlarga</T><T x={466} y={238} size={42} w={900} k={ez(t, r(113.0), r(113.4))}>ajralmaydi</T>
            <T x={466} y={330} size={36} w={700} k={ez(t, r(114.0), r(114.5))}>murakkab yoki oddiy</T><T x={466} y={374} size={36} w={700} k={ez(t, r(114.9), r(115.4))}>bo'lishi mumkin</T>
          </>}
          {cur === 1 && <><Elements t={l} at={[0, 4, 8, 12]} /><Tag k={pop(t, r(117.2))} x={445} y={458} w={560} c={SKY}>bitta element atomlari</Tag></>}
          {cur === 2 && <>
            <Air t={l + 40} tO={34} tN={34} split={ez(t, r(122.1), r(123.1))} />
            {t < r(123.5) ? <Tag k={pop(t, r(122.4))} x={445} y={442} w={620} c={OK}>✓ fizik usulda ajraladi</Tag> : <Tag k={pop(t, r(123.6))} x={445} y={442} w={740} c={RED} ink="white">✕ kimyoviy hodisa sodir bo'lmaydi</Tag>}
          </>}
          {cur === 3 && <>
            <Salt t={l} at={0} shake={interpolate(t, [r(128.2), r(128.4), r(128.9), r(129.1)], [0, 1, 1, 0], clamp)} />
            {t < r(128.05) ? <Tag k={pop(t, r(126.7))} x={445} y={446} w={740} c={SKY}>kimyoviy reaksiyada hosil bo'ladi</Tag> : <Tag k={pop(t, r(128.1))} x={445} y={446} w={620} c={RED} ink="white">✕ fizik usulda ajralmaydi</Tag>}
          </>}
        </g>
      </>
    );
  }}</Stage>
);

const CH: [number, number, string][] = [
  [0.05, 1.46, "Kimyodan qisqa darslarimiz davom etadi."], [1.5, 3.74, "Bugungi asosiy ishimiz — sof modda, oddiy modda"], [3.76, 5.88, "va aralashma, murakkab moddalarni farqlash."],
  [42.9, 44.9, "Lekin ayni paytda oddiy moddalarning o'zi"], [44.94, 46.7, "aralashma holatida ham kelishi mumkin."],
  [76.0, 76.68, "Bu yerda esa..."],
  [104.04, 105.9, "Ko'pchilik o'quvchilar sof modda bilan oddiy moddani"], [105.94, 108.2, "va murakkab modda bilan aralashmani farqlamaydi."],
  [129.4, 131.98, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang"], [132.02, 133.78, "va izohda keyingi mavzuni yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

export const Modda77: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Speaker><Video src={staticFile("v77/plate.mp4")} muted /><Title /></Speaker>
    <Sof /><SofMisol /><Oddiy /><Havo /><Tilla /><Sirka /><Ajrat /><Tuz /><Uksus /><Farqi /><Xulosa />
    <DoskaSub dur={MODDA77_DURATION} top={1330} />
    <StyleCaptions phrases={PHRASES} top={1010} size={46} />
  </AbsoluteFill>
);
