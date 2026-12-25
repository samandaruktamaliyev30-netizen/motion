import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";

/**
 * v75 — kadrlar/68 "Moy va yog'": motion blocks on the key ideas, house captions in between.
 * All graphics sit on a solid navy card under the chin (y 1120–1480, right inset for Instagram).
 * Footage colour untouched. Molecule drawings are schematic.
 */
const FPS = 30;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const MOY75_DURATION = 2195;
const SKY = "#62b0ff", BLUE = "#2f6dff", ICE = "#eaf2ff", RED = "#ff4a5c", GREEN = "#2fd08a", INK = "#0b1736";
export const sp = (t: number, at: number, d = 13, st = 180) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: d, stiffness: st } }));
export const ez = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: EASE });
export const txt = { fontFamily: INTER, fontWeight: 900 } as const;

type R = (x: number) => number;
export const Card: React.FC<{ a: number; b: number; h?: number; w?: number; top?: number; children: (t: number, r: R) => React.ReactNode }> = ({ a, b, h = 360, w = 890, top = 1120, children }) => {
  const f = useCurrentFrame();
  if (f < s(a) || f >= s(b)) return null;
  const t = f - s(a);
  const p = a === 0 ? 1 : sp(t, 0, 17, 150);
  const out = interpolate(f, [s(b) - 8, s(b)], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  return (
    <div style={{ position: "absolute", left: 36, top, width: w, height: h, borderRadius: 38, overflow: "hidden", background: "linear-gradient(165deg,#17306f 0%,#0c1a42 55%,#081230 100%)", border: "2px solid rgba(98,176,255,.35)", boxSizing: "border-box", boxShadow: "0 18px 44px rgba(5,10,30,.45)", opacity: Math.min(1, p * 1.6) * (1 - out), transform: `translateY(${(1 - p) * 120 + out * 60}px) scale(${0.94 + 0.06 * p})`, transformOrigin: "50% 100%" }}>
      <svg width={w} height={h} style={{ position: "absolute", left: 0, top: 0 }}>{children(t, (x) => s(x) - s(a))}</svg>
    </div>
  );
};
export const T: React.FC<{ x: number; y: number; size: number; fill?: string; anchor?: "start" | "middle" | "end"; o?: number; children: string }> = ({ x, y, size, fill = "white", anchor = "start", o = 1, children }) => (
  <text x={x} y={y} style={txt} fontSize={size} fill={fill} textAnchor={anchor} opacity={o} letterSpacing={-0.02 * size}>{N(children)}</text>
);

const Drop: React.FC<{ x: number; y: number; k: number; fill?: string }> = ({ x, y, k, fill = SKY }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M0 -60 C24 -22 42 -2 42 22 A42 42 0 0 1 -42 22 C-42 -2 -24 -22 0 -60 Z" fill={fill} />
    <path d="M-22 22 A22 22 0 0 0 -4 44" stroke="white" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.75} />
  </g>
);
const Lump: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M-52 -14 L0 -42 L52 -14 L0 14 Z" fill="white" /><path d="M-52 -14 L0 14 V58 L-52 30 Z" fill="#cfdcf5" /><path d="M52 -14 L0 14 V58 L52 30 Z" fill="#a9bde4" />
  </g>
);

// ── 1. hook: narrow card, the bottle on the right stays visible ──────────────
const Hook = () => (
  <Card a={0} b={3.32} w={420} h={360}>
    {(t, r) => {
      const n = Math.round(interpolate(t, [0, 16], [0, 90], { ...clamp, easing: EASE }));
      const flip = t >= r(2.2) ? 1 : 0;
      return (
        <>
          <T x={28} y={126} size={128}>{`${n}%`}</T>
          <T x={28} y={184} size={40} o={ez(t, 6, 14)}>odam buni</T>
          <T x={28} y={232} size={40} fill={RED} o={ez(t, r(0.9), r(1.2))}>noto'g'ri nomlaydi</T>
          {[["MOY", "?", 28], ["YOG'", "?", 218]].map(([w, q, x], i) => {
            const p = sp(t, r(1.5) + i * 5, 11, 220);
            const wob = flip ? Math.sin((t + i * 9) / 3.2) * 2.4 : 0;
            return (
              <g key={i} transform={`translate(${(x as number) + 87} 300) rotate(${wob}) scale(${p})`}>
                <rect x={-85} y={-38} width={170} height={76} rx={22} fill={i ? "white" : SKY} />
                <text y={16} textAnchor="middle" style={txt} fontSize={44} fill={INK}>{N(w as string)}{q}</text>
              </g>
            );
          })}
        </>
      );
    }}
  </Card>
);

// ── 2. solid vs liquid ───────────────────────────────────────────────────────
const Holat = () => (
  <Card a={9.65} b={21.3}>
    {(t, r) => {
      const two = ez(t, r(15.5), r(16.0));
      const liq = sp(t, r(18.5));
      const item = (at: number, l: string, y: number) => {
        const p = sp(t, r(at));
        return (
          <g transform={`translate(${430 + (1 - Math.min(p, 1)) * 60} ${y})`} opacity={Math.min(1, p * 2) * (1 - two)}>
            <circle cx={20} cy={-14} r={10} fill={SKY} /><T x={48} y={2} size={46}>{l}</T>
          </g>
        );
      };
      return (
        <>
          {/* fat side */}
          <T x={36} y={78} size={62}>YOG'</T>
          <T x={222} y={76} size={38} fill={SKY} o={ez(t, r(10.2), r(10.6))}>qattiq</T>
          <g transform="translate(205 215)" opacity={1 - two}><Lump x={0} y={0} k={1.9 * sp(t, 4)} /></g>
          {item(11.1, "qo'yning yog'i", 165)}
          {item(12.0, "dumba yog'i", 235)}
          {item(13.0, "molning yog'i", 305)}
          <g opacity={two}>
            {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={62 + (i % 8) * 42 + Math.sin(t / 2 + i * 2) * 1.6} cy={150 + Math.floor(i / 8) * 42 + Math.cos(t / 2.3 + i) * 1.6} r={19} fill={ICE} />)}
            <T x={36} y={316} size={32} fill="rgba(255,255,255,.8)">zarralar zich turadi</T>
            <line x1={443} x2={443} y1={30} y2={330} stroke="rgba(98,176,255,.4)" strokeWidth={3} />
          </g>
          {/* oil side */}
          <g opacity={Math.min(1, liq * 1.5)} transform={`translate(${(1 - Math.min(liq, 1)) * 60} 0)`}>
            <T x={480} y={78} size={62}>MOY</T>
            <T x={648} y={76} size={38} fill={SKY} o={ez(t, r(20.1), r(20.5))}>suyuq</T>
            <clipPath id="liq75"><rect x={480} y={112} width={370} height={160} rx={22} /></clipPath>
            <rect x={480} y={112} width={370} height={160} rx={22} fill="rgba(98,176,255,.14)" />
            <g clipPath="url(#liq75)">
              <path d={`M470 ${150} ${Array.from({ length: 21 }, (_, i) => `L${470 + i * 20} ${146 + Math.sin(i / 1.8 + t / 7) * 8}`).join(" ")} V290 H470 Z`} fill={BLUE} />
              {Array.from({ length: 13 }, (_, i) => <circle key={i} cx={480 + ((i * 31 + t * 1.3) % 400)} cy={186 + ((i * 37) % 70) + Math.sin(t / 9 + i) * 9} r={13} fill="#bfe0ff" />)}
            </g>
            <T x={480} y={316} size={32} fill="rgba(255,255,255,.8)">zarralar siljib yuradi</T>
          </g>
        </>
      );
    }}
  </Card>
);

// ── 3. unsaturated chain: C=C, then it breaks ────────────────────────────────
const Zanjir = () => (
  <Card a={23.95} b={34.85}>
    {(t, r) => {
      const br = ez(t, r(31.7), r(32.3));
      const parts = ez(t, r(33.8), r(34.4));
      const glow = ez(t, r(30.2), r(30.6));
      const P = Array.from({ length: 11 }, (_, i) => [70 + i * 68, i % 2 ? 176 : 230] as const);
      const dx = (i: number) => (i <= 4 ? -26 : 26) * br + (i <= 4 ? -8 : 8) * parts;
      const pt = (i: number) => [P[i][0] + dx(i), P[i][1] + (i <= 4 ? -1 : 1) * parts * 8] as const;
      return (
        <>
          <T x={36} y={66} size={44} o={1 - br}>MOY — to'yinmagan yog' kislota</T>
          <T x={36} y={66} size={44} o={br}>Qo'shbog' tez uziladi</T>
          {P.slice(0, -1).map((_, i) => {
            const k = ez(t, 6 + i * 3, 14 + i * 3);
            const [x1, y1] = pt(i), [x2, y2] = pt(i + 1);
            if (i === 4) {
              const o = 1 - br;
              return (
                <g key={i} opacity={o * k}>
                  <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r={58 + Math.sin(t / 5) * 4} fill={RED} opacity={0.28 * glow} />
                  {[-9, 9].map((d) => <line key={d} x1={x1 + d * 0.62} y1={y1 + d * 0.78} x2={x2 + d * 0.62} y2={y2 + d * 0.78} stroke={RED} strokeWidth={9} strokeLinecap="round" />)}
                </g>
              );
            }
            return <line key={i} x1={x1} y1={y1} x2={x1 + (x2 - x1) * k} y2={y1 + (y2 - y1) * k} stroke={SKY} strokeWidth={9} strokeLinecap="round" />;
          })}
          {P.map((_, i) => {
            const [x, y] = pt(i);
            const hot = i === 4 || i === 5;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${sp(t, 5 + i * 3, 12, 220)})`}>
                <circle r={24} fill={hot ? RED : "white"} /><text y={11} textAnchor="middle" style={txt} fontSize={30} fill={hot ? "white" : INK}>C</text>
              </g>
            );
          })}
          <T x={788} y={178} size={36} fill={SKY} o={ez(t, 38, 46) * (1 - parts * 0.4)}>...</T>
          {/* oxygen comes in */}
          {[-1, 1].map((d) => {
            const k = ez(t, r(31.9) + (d > 0 ? 4 : 0), r(32.7) + (d > 0 ? 4 : 0));
            return <g key={d} opacity={k} transform={`translate(${376 + d * 30} ${120 + k * (d < 0 ? 28 : 128)})`}><circle r={25} fill={GREEN} /><text y={12} textAnchor="middle" style={txt} fontSize={32} fill={INK}>O</text></g>;
          })}
          <g transform={`translate(376 318) scale(${sp(t, r(30.2)) * (1 - br)})`}><rect x={-130} y={-36} width={260} height={58} rx={29} fill={RED} /><text y={7} textAnchor="middle" style={txt} fontSize={36} fill="white">{N("qo'shbog'")}</text></g>
          <g transform={`translate(36 318)`} opacity={br}>
            <T x={0} y={8} size={38} fill={GREEN}>oksidlanadi</T>
            <T x={248} y={8} size={38} fill={SKY} o={parts}>→ parchalanadi</T>
          </g>
        </>
      );
    }}
  </Card>
);

// ── 4. digestion speed ───────────────────────────────────────────────────────
const Hazm = () => (
  <Card a={36.2} b={44.6} h={330}>
    {(t, r) => {
      const a = ez(t, r(36.9), r(37.8));
      const b = interpolate(t, [r(38.9), r(44.2)], [0, 0.62], clamp);
      const row = (y: number, l: string, k: number, c: string, note: string, no: number, oil: boolean) => (
        <g transform={`translate(0 ${y})`}>
          {oil ? <Drop x={64} y={4} k={0.62} /> : <Lump x={64} y={0} k={0.72} />}
          <T x={120} y={-6} size={44}>{l}</T>
          <T x={850} y={-8} size={36} fill={c} anchor="end" o={no}>{note}</T>
          <rect x={120} y={14} width={730} height={30} rx={15} fill="rgba(255,255,255,.13)" />
          <rect x={120} y={14} width={Math.max(0, 730 * k)} height={30} rx={15} fill={c} />
        </g>
      );
      return (
        <>
          <T x={36} y={62} size={40} fill={SKY}>Qaysi biri tez hazm bo'ladi?</T>
          {row(150, "Moy", a, GREEN, "tez ✓", ez(t, r(37.3), r(37.7)), true)}
          <g opacity={ez(t, r(38.1), r(38.5))}>{row(256, "Yog'", b, RED, "og'ir, uzoq vaqt", ez(t, r(39.3), r(39.7)), false)}</g>
        </>
      );
    }}
  </Card>
);

// ── 5. the rule ──────────────────────────────────────────────────────────────
const Qoida = () => (
  <Card a={51.0} b={64.05}>
    {(t, r) => {
      const row = (y: number, ts: [number, number, number], yes: boolean) => {
        const [p1, p2, p3] = ts.map((x) => sp(t, r(x)));
        const col = yes ? SKY : "white";
        return (
          <g transform={`translate(0 ${y})`}>
            <g fill="rgba(98,176,255,.07)" stroke="rgba(98,176,255,.28)" strokeWidth={3} strokeDasharray="10 9">
              <rect x={36} y={-52} width={248} height={104} rx={26} /><rect x={378} y={-52} width={212} height={104} rx={26} opacity={p2 > 0 ? 0 : 1} /><rect x={626} y={-52} width={228} height={104} rx={26} opacity={p3 > 0 ? 0 : 1} />
            </g>
            <g transform={`translate(160 0) scale(${p1})`}>
              <rect x={-124} y={-52} width={248} height={104} rx={26} fill="#0e1f4f" stroke={yes ? GREEN : RED} strokeWidth={5} />
              <text y={-4} textAnchor="middle" style={txt} fontSize={46} fill="white">{yes ? "C=C" : "C–C"}</text>
              <text y={34} textAnchor="middle" style={txt} fontSize={28} fill={yes ? GREEN : RED}>{N(yes ? "qo'shbog' bor" : "qo'shbog' yo'q")}</text>
            </g>
            <path d="M306 0 H356 M340 -16 L358 0 L340 16" stroke={col} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={Math.min(1, p2)} />
            <g transform={`translate(484 0) scale(${p2})`}>
              <rect x={-106} y={-52} width={212} height={104} rx={26} fill={col} /><text y={22} textAnchor="middle" style={txt} fontSize={62} fill={INK}>{N(yes ? "MOY" : "YOG'")}</text>
            </g>
            <g transform={`translate(${612 + (1 - Math.min(1, p3)) * 40} 0)`} opacity={Math.min(1, p3)}>
              {yes ? <Drop x={40} y={6} k={0.72} /> : <Lump x={44} y={-6} k={0.78} />}
              <T x={100} y={17} size={48}>{yes ? "suyuq" : "qattiq"}</T>
            </g>
          </g>
        );
      };
      return (
        <>
          {row(98, [52.3, 53.95, 55.5], true)}
          <line x1={36} x2={36 + 814 * ez(t, r(56.4), r(57.0))} y1={180} y2={180} stroke="rgba(98,176,255,.4)" strokeWidth={3} />
          {row(262, [57.3, 61.5, 62.85], false)}
        </>
      );
    }}
  </Card>
);

// ── 6. question for the comments ─────────────────────────────────────────────
const Savol = () => (
  <Card a={65.95} b={71.75} h={245}>
    {(t, r) => {
      const row = (y: number, at: number, a: string, b: string, oil: boolean) => {
        const p = sp(t, r(at));
        const st = ez(t, r(at + 0.9), r(at + 1.3));
        return (
          <g transform={`translate(${(1 - Math.min(1, p)) * 60} ${y})`} opacity={Math.min(1, p * 2)}>
            <T x={36} y={0} size={40}>{`Aslida ${a},`}</T>
            <g opacity={st}><T x={352} y={0} size={40} fill={SKY}>{`lekin ${b} deymiz`}</T></g>
            {oil ? <Lump x={812} y={-16} k={0.55} /> : <Drop x={812} y={-12} k={0.5} />}
          </g>
        );
      };
      return (
        <>
          <T x={36} y={62} size={40} fill={GREEN}>Misol topa olasizmi?</T>
          {row(136, 68.0, "YOG'", "MOY", true)}
          {row(206, 69.95, "MOY", "YOG'", false)}
        </>
      );
    }}
  </Card>
);

const CH: [number, number, string][] = [
  [3.36, 5.95, "Demak, aslida bunaqa shakldagi moddalar,"],
  [6.0, 7.4, "ya'ni bular moylar deyiladi."],
  [7.44, 9.55, "Aslida bu kungaboqar moyi deyiladi."],
  [21.4, 23.9, "Demak, endi nima farqi bor? Farqi shundaki,"],
  [34.88, 36.15, "va energiya ajratib chiqaradi."],
  [44.72, 48.4, "Endi ularning tez hazm bo'lmasligi,"],
  [48.45, 50.95, "oksidlanmasligiga sabab — ularda qo'shbog'ning yo'qligi."],
  [64.18, 65.9, "Endi kommentariyada yozib qoldiring:"],
  [71.8, 73.1, "Kommentariyada yozib qoldiring!"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

// bottom-anchored punch-ins: the chin never moves down toward the card
const PUNCH: [number, number][] = [[0, 1], [3.34, 1.05], [9.65, 1], [15.5, 1.06], [21.4, 1], [30.2, 1.06], [34.9, 1], [38.0, 1.06], [44.7, 1], [51.0, 1.06], [56.4, 1], [64.2, 1.06], [71.8, 1]];
const Plate = () => {
  const f = useCurrentFrame();
  let k = 1;
  PUNCH.forEach(([t0, v], i) => {
    if (f >= s(t0)) k = interpolate(f, [s(t0), s(t0) + 7], [i ? PUNCH[i - 1][1] : 1, v], { ...clamp, easing: EASE });
  });
  return (
    <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: "540px 1110px" }}>
      <Video src={staticFile("v75/plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Moy75: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <Hook />
    <Holat />
    <Zanjir />
    <Hazm />
    <Qoida />
    <Savol />
    <DoskaSub dur={MOY75_DURATION} top={1385} />
    <StyleCaptions phrases={PHRASES} top={1150} size={44} />
  </AbsoluteFill>
);
