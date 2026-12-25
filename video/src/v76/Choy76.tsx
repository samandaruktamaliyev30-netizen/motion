import React from "react";
import { AbsoluteFill, Easing, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";
import { Card, T, ez, sp, txt } from "../v75/Moy75";

/**
 * v76 — kadrlar/69 "Limonli choy: ko'kmi, qorami?": motion on the key ideas, house captions in between.
 * Solid navy cards under the chin (y 1080–1450); the lemon and tea bags in the speaker's hands stay visible.
 * Footage colour untouched. Bars are relative, no measured values.
 */
const FPS = 30, TOP = 1080;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const CHOY76_DURATION = 2701;
const SKY = "#62b0ff", RED = "#ff4a5c", GREEN = "#2fd08a", INK = "#0b1736";
const TEA_G = "#9ccf5a", TEA_B = "#a5431f";

const Lemon: React.FC<{ x: number; y: number; k: number; rot?: number }> = ({ x, y, k, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <circle r={40} fill="#f4c81e" /><circle r={34} fill="#fff6cf" />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d="M0 -4 L-9 -28 Q0 -34 9 -28 Z" transform={`rotate(${i * 45})`} fill="#fbdc4f" />)}
  </g>
);
/** glass cup, 180 wide around its centre */
const Cup: React.FC<{ x: number; y: number; k: number; tea: string; t: number; lemon?: number; dim?: number }> = ({ x, y, k, tea, t, lemon = 1, dim = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={1 - dim * 0.65}>
    {[-26, 6, 38].map((d, i) => (
      <path key={i} d={`M${d} -62 q${10 * Math.sin(t / 9 + i)} -16 0 -30 t0 -28`} stroke="white" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.32 + 0.2 * Math.sin(t / 8 + i * 1.7)} />
    ))}
    <path d="M70 -22 h20 a26 26 0 0 1 0 54 h-28" fill="none" stroke="white" strokeWidth={12} />
    <path d="M-78 -46 H78 L66 46 Q62 66 40 66 H-40 Q-62 66 -66 46 Z" fill="white" />
    <path d="M-66 -28 H66 L57 40 Q54 54 38 54 H-38 Q-54 54 -57 40 Z" fill={tea} />
    {lemon > 0 && <Lemon x={-34} y={-46 - (1 - Math.min(1, lemon)) * 60} k={0.82 * Math.min(1, lemon * 1.4)} rot={(1 - lemon) * 120 - 14} />}
    <ellipse cx={0} cy={76} rx={92} ry={9} fill="rgba(255,255,255,.35)" />
  </g>
);
const Pill: React.FC<{ x: number; y: number; w: number; k: number; fill: string; ink?: string; size?: number; children: string }> = ({ x, y, w, k, fill, ink = INK, size = 40, children }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-w / 2} y={-34} width={w} height={68} rx={22} fill={fill} />
    <text y={size * 0.36} textAnchor="middle" style={txt} fontSize={size} fill={ink}>{N(children)}</text>
  </g>
);
const HEART = "M0 34 C-52 0 -44 -42 -16 -42 C-6 -42 0 -34 0 -26 C0 -34 6 -42 16 -42 C44 -42 52 0 0 34 Z";

// ── 1. hook ──────────────────────────────────────────────────────────────────
const Hook = () => (
  <Card a={0} b={8.45} top={TOP}>
    {(t, r) => {
      const g = sp(t, r(3.65)), b = sp(t, r(4.25)), vs = sp(t, 8);
      const q = ez(t, r(5.5), r(6.0));
      return (
        <>
          <text x={445} y={72} textAnchor="middle" style={txt} fontSize={58} fill="white" letterSpacing={-1}>{N("LIMONLI CHOY")}</text>
          <Cup x={176} y={206} k={0.86 + 0.14 * g} tea={TEA_G} t={t} lemon={sp(t, r(2.35), 12, 120)} />
          <Cup x={700} y={206} k={0.86 + 0.14 * b} tea={TEA_B} t={t + 20} lemon={sp(t, r(2.55), 12, 120)} />
          <Pill x={176} y={318} w={190} k={g} fill={GREEN}>Ko'k</Pill>
          <Pill x={700} y={318} w={190} k={b} fill="white">Qora</Pill>
          <g transform={`translate(443 200) scale(${vs * (1 + Math.sin(t / 6) * 0.04)})`}>
            <circle r={58} fill={RED} /><text y={24} textAnchor="middle" style={txt} fontSize={72} fill="white">?</text>
          </g>
          <T x={438} y={330} size={32} fill={SKY} anchor="middle" o={q}>qaysi biri ma'qul?</T>
        </>
      );
    }}
  </Card>
);

// ── 2. morning + caffeine ────────────────────────────────────────────────────
const Kofein = () => (
  <Card a={10.95} b={23.0} top={TOP}>
    {(t, r) => {
      const c = ez(t, r(18.0), r(18.5));
      const pick = sp(t, r(15.9));
      const row = (y: number, l: string, tea: string, k: number, note: string, o: number) => (
        <g transform={`translate(0 ${y})`} opacity={ez(o, 0, 1)}>
          <Cup x={92} y={-4} k={0.56} tea={tea} t={t} lemon={0} />
          <T x={176} y={-14} size={38}>{l}</T>
          <T x={852} y={-14} size={34} fill={SKY} anchor="end">{note}</T>
          <rect x={176} y={6} width={676} height={30} rx={15} fill="rgba(255,255,255,.13)" /><rect x={176} y={6} width={676 * k} height={30} rx={15} fill={tea === TEA_B ? RED : GREEN} />
        </g>
      );
      return (
        <>
          <g opacity={1 - c} transform={`translate(${-c * 80} 0)`}>
            <g transform={`translate(150 190) scale(${sp(t, 3)})`}>
              {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-6} y={-106} width={12} height={26} rx={6} fill="white" transform={`rotate(${i * 45 + t * 0.8})`} />)}
              <circle r={62} fill="white" />
            </g>
            <T x={290} y={82} size={56}>Ertalab</T>
            <T x={290} y={146} size={40} fill={SKY} o={ez(t, r(12.8), r(13.2))}>uyg'onish uchun</T>
            <T x={290} y={196} size={40} fill={SKY} o={ez(t, r(14.2), r(14.6))}>tetiklik uchun</T>
            <Pill x={450} y={284} w={330} k={pick} fill="white">Limonli qora ✓</Pill>
            <Cup x={758} y={190} k={1.05 * pick} tea={TEA_B} t={t} />
          </g>
          <g opacity={c} transform={`translate(${(1 - c) * 80} 0)`}>
            <T x={36} y={66} size={44}>Kofein miqdori</T>
            {row(168, "Qora choy", TEA_B, ez(t, r(19.2), r(20.4)) * 0.92, t > r(20.2) ? "ko'proq" : "", 1)}
            {row(290, "Ko'k choy", TEA_G, ez(t, r(21.5), r(22.4)) * 0.45, t > r(22.3) ? "kamroq" : "", 1)}
          </g>
        </>
      );
    }}
  </Card>
);

// ── 3. work: calm vs energy ──────────────────────────────────────────────────
const Ish = () => (
  <Card a={29.0} b={41.3} top={TOP}>
    {(t, r) => {
      const row = (y: number, at: [number, number, number], a: string, b: string, tea: string, name: string, col: string) => {
        const p = sp(t, r(at[0])), q = ez(t, r(at[1]), r(at[1]) + 10), c = sp(t, r(at[2]));
        return (
          <g transform={`translate(0 ${y})`}>
            <g opacity={Math.min(1, p)} transform={`translate(${(1 - Math.min(1, p)) * -50} 0)`}>
              <T x={36} y={-12} size={42}>{a}</T><T x={36} y={36} size={36} fill={SKY} o={q}>{b}</T>
            </g>
            <path d="M432 4 H486 M468 -14 L488 4 L468 22" stroke="white" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={Math.min(1, c)} />
            <Cup x={572} y={6} k={0.7 * c} tea={tea} t={t} />
            <Pill x={768} y={2} w={160} k={c} fill={col} size={42}>{name}</Pill>
          </g>
        );
      };
      return (
        <>
          {row(98, [29.4, 31.9, 33.8], "Uzoq muddatli ish", "xotirjamlik kerak", TEA_G, "Ko'k", GREEN)}
          <line x1={36} x2={36 + 816 * ez(t, r(34.5), r(35.2))} y1={184} y2={184} stroke="rgba(98,176,255,.4)" strokeWidth={3} />
          {row(272, [35.5, 36.6, 39.6], "Tetiklik kerak ish", "yuqori energiya", TEA_B, "Qora", "white")}
        </>
      );
    }}
  </Card>
);

// ── 4. stomach warning ───────────────────────────────────────────────────────
const Oshqozon = () => (
  <Card a={47.85} b={62.75} top={TOP}>
    {(t, r) => {
      const no = ez(t, r(52.3), r(52.8));
      const irr = ez(t, r(59.0), r(60.0));
      const sh = irr * Math.sin(t * 1.3) * 3;
      const L = sp(t, r(51.5), 12, 120);
      return (
        <>
          <g transform={`translate(${165 + sh} 186) scale(${sp(t, 3) * (1 + Math.sin(t / 9) * 0.02)})`}>
            <circle r={126 + Math.sin(t / 5) * 6 * irr} fill={RED} opacity={0.12 + irr * 0.22} />
            <path d="M-36 -104 V-54 C-36 -36 -78 -22 -78 26 C-78 76 -34 98 12 92 C66 84 84 44 82 -6 C80 -50 40 -66 8 -46 C-2 -40 -6 -50 -6 -60 V-104 Z" fill="#ff9aa5" stroke="white" strokeWidth={7} strokeLinejoin="round" />
            {[[-28, 30], [18, 48], [36, 6]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={(10 + 4 * Math.sin(t / 4 + i)) * ez(t, r(54.0) + i * 6, r(54.6) + i * 6)} fill={RED} />)}
          </g>
          <T x={320} y={70} size={42}>Oshqozon kasalligi bo'lsa</T>
          <g>
            <Cup x={396} y={196} k={0.7 * sp(t, r(50.3))} tea={TEA_G} t={t} lemon={0} />
            <Cup x={556} y={196} k={0.7 * sp(t, r(50.6))} tea={TEA_B} t={t} lemon={0} />
            <T x={650} y={212} size={56} o={ez(t, r(51.4), r(51.7))}>+</T>
            <Lemon x={762} y={192} k={1.35 * L} rot={t * 0.6} />
            <path d="M706 136 L818 248" stroke={RED} strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - no} opacity={no > 0 ? 1 : 0} />
          </g>
          <T x={320} y={318} size={38} fill={RED} o={no * (1 - ez(t, r(57.2), r(57.6)))}>limon qo'shmagan ma'qul</T>
          <T x={320} y={318} size={36} fill={RED} o={ez(t, r(57.7), r(58.1))}>limon muammoni qo'zg'aydi</T>
        </>
      );
    }}
  </Card>
);

// ── 5. caffeine at night: pulse speeds up ────────────────────────────────────
const Yurak = () => (
  <Card a={71.35} b={81.05} top={TOP}>
    {(t, r) => {
      const fast = interpolate(t, [r(76.9), r(78.0)], [0, 1], clamp);
      const beat = 34 - 18 * fast;
      const ph = t < r(76.9) ? (t % 34) / 34 : ((t - r(76.9)) % beat) / beat;
      const pulse = Math.exp(-ph * 7) * 0.16;
      const slp = sp(t, r(78.5));
      const shift = t * (5 + fast * 5);
      const pts = Array.from({ length: 132 }, (_, i) => {
        const x = i * 4.2, per = 190 - 90 * fast, u = ((x + shift) % per) / per;
        const y = u < 0.1 ? Math.sin((u / 0.1) * Math.PI) * -12 : u < 0.2 ? 0 : u < 0.26 ? ((u - 0.2) / 0.06) * -78 : u < 0.34 ? -78 + ((u - 0.26) / 0.08) * 118 : u < 0.4 ? 40 - ((u - 0.34) / 0.06) * 40 : 0;
        return `${i ? "L" : "M"}${300 + x} ${206 + y}`;
      }).join(" ");
      return (
        <>
          <T x={36} y={68} size={44} o={1 - ez(t, r(76.1), r(76.4))}>Ikkalasida ham kofein bor</T>
          <T x={36} y={68} size={44} o={ez(t, r(76.4), r(76.8))}>Kofein yurak urishini tezlashtiradi</T>
          <g opacity={1 - ez(t, r(76.0), r(76.4))}>
            {[[230, TEA_G, 72.4], [640, TEA_B, 72.7]].map(([x, c, at], i) => <g key={i}><Cup x={x as number} y={216} k={1.05 * sp(t, r(at as number))} tea={c as string} t={t} lemon={0} />
              <Pill x={(x as number)} y={216} w={150} k={sp(t, r(73.3) + i * 6)} fill="white" size={32}>kofein</Pill></g>)}
          </g>
          <g opacity={ez(t, r(76.2), r(76.7))}>
            <path d={HEART} transform={`translate(156 204) scale(${2 * (1 + pulse)})`} fill={RED} />
            <path d={pts} fill="none" stroke={SKY} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
          </g>
          <Pill x={575} y={308} w={360} k={slp} fill={RED} ink="white" size={42}>→ uyqusizlik</Pill>
        </>
      );
    }}
  </Card>
);

// ── 6. evening choice ────────────────────────────────────────────────────────
const Kech = () => (
  <Card a={81.1} b={85.05} top={TOP} h={330}>
    {(t, r) => (
      <>
        <g transform={`translate(806 66) scale(${sp(t, 4)})`}><path d="M10 -36 A38 38 0 1 0 34 20 A31 31 0 0 1 10 -36 Z" fill="white" /></g>
        <T x={36} y={74} size={46}>Kechqurun — tinchlanish uchun</T>
        {[[232, "Moychechak", 83.2], [642, "Yalpiz", 83.85]].map(([x, l, at], i) => {
          const p = sp(t, r(at as number) - 4);
          return (
            <g key={i} transform={`translate(${x} 176) scale(${p})`}>
              {i === 0 ? (
                <>{Array.from({ length: 10 }, (_, j) => <ellipse key={j} cx={0} cy={-36} rx={11} ry={24} fill="white" transform={`rotate(${j * 36 + t * 0.7})`} />)}<circle r={19} fill="#f4c81e" /></>
              ) : (
                <g transform={`rotate(${Math.sin(t / 10) * 5})`}>{[-42, 42].map((a) => <g key={a} transform={`rotate(${a})`}><path d="M0 40 C-40 14 -32 -40 0 -62 C32 -40 40 14 0 40 Z" fill={GREEN} /><path d="M0 34 V-44 M0 10 L-16 -6 M0 10 L16 -6 M0 -14 L-13 -28 M0 -14 L13 -28" stroke="#11623d" strokeWidth={5} strokeLinecap="round" fill="none" /></g>)}</g>
              )}
              <text y={116} textAnchor="middle" style={txt} fontSize={44} fill="white">{N(l as string)}</text>
            </g>
          );
        })}
      </>
    )}
  </Card>
);

const CH: [number, number, string][] = [
  [8.5, 10.85, "Bu yerda hamma gap — maqsadga qarash kerak."],
  [23.14, 25.45, "Demak, agar abetdan keyin bo'lsa,"],
  [25.5, 28.95, "limonli ko'k choy bilan aralashtirib ichganingiz ma'qul."],
  [41.4, 43.55, "Salomatlik uchun, yurak sog'lig'i uchun"],
  [43.6, 45.85, "ko'k, qora — farqi yo'q,"],
  [45.9, 47.8, "limon bilan ichishingiz foydali."],
  [62.82, 64.95, "Agar kechki mahal choy ichadigan bo'lsangiz,"],
  [65.0, 68.5, "unda ko'k choyni ham, qora choyni ham limon bilan ichish tavsiya etilmaydi."],
  [68.6, 71.3, "Uning o'rniga moychechak yoki yalpiz choyini ichgan ma'qul."],
  [85.1, 87.9, "Shunga o'xshagan qiziqarli ma'lumotlardan xabardor bo'lishni istasangiz,"],
  [87.94, 89.95, "menga obuna bo'lib qo'ying, tez-tez eslatib turamiz."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

const PUNCH: [number, number][] = [[0, 1], [3.66, 1.05], [8.5, 1], [15.6, 1.06], [23.1, 1], [29.0, 1.06], [35.0, 1], [41.4, 1.06], [47.85, 1], [53.5, 1.06], [62.8, 1], [71.35, 1.06], [76.2, 1], [81.1, 1.06], [85.1, 1]];
const Plate = () => {
  const f = useCurrentFrame();
  let k = 1;
  PUNCH.forEach(([t0, v], i) => {
    if (f >= s(t0)) k = interpolate(f, [s(t0), s(t0) + 7], [i ? PUNCH[i - 1][1] : 1, v], { ...clamp, easing: EASE });
  });
  return (
    <AbsoluteFill style={{ transform: `scale(${k})`, transformOrigin: `540px ${TOP - 20}px` }}>
      <Video src={staticFile("v76/plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Choy76: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <Hook />
    <Kofein />
    <Ish />
    <Oshqozon />
    <Yurak />
    <Kech />
    <DoskaSub dur={CHOY76_DURATION} top={1350} />
    <StyleCaptions phrases={PHRASES} top={1110} size={44} />
  </AbsoluteFill>
);
