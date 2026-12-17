import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet } from "../kiut2/alphabet";

// v46 — "Idish tagidagi belgilar, 2-qism" (kadrlar/24.mp4): continuation of the cola / plastic-codes video (v24/v28),
// built in the same visual language so the two parts read as a series: white spec cards under the chin with the
// recycling triangle drawing itself, BEBAS title, a sliding safety meter and a coloured verdict stamp; big 2–3-word
// white captions between the cards; slow push-in camera; a "SAQLAB QO'YING" cheat sheet + subscribe at the end.
// New in part 2: temperature bar card, "qizdirmang" card, a 3-step harm chain, the foil-tray card. Music: LoVibe.
const F = (p: string) => staticFile(`v46/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NAVY = "#1b3358";
const MUTED = "#7d8ea8";
const CARD_TOP = 945; // chin ≤ ~880
const CAP_TOP = 975;
type Tone = "ok" | "bad" | "warn" | "cold";
const TONE: Record<Tone, string> = { ok: "#2fa36b", bad: "#d9534f", warn: "#e0a43a", cold: "#3d8fd6" };

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 47.9;
const SIL: [number, number][] = [[7.797, 8.206], [8.554, 9.044], [16.59, 17.114]];
const KEEP: [number, number][] = (() => {
  const k: [number, number][] = [];
  let a = 0;
  for (const [s, e] of SIL) {
    k.push([a, s + 0.1]);
    a = e - 0.1;
  }
  k.push([a, END_SRC]);
  return k;
})();
const CLIPS = (() => {
  let out = 0;
  return KEEP.map(([a, b]) => {
    const len = Math.round((b - a) * FPS);
    const c = { a, b, out, len };
    out += len;
    return c;
  });
})();
export const IDISH46_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return IDISH46_DURATION;
};

// ── recycling triangle (from v28) ─────────────────────────────────────────────
const Triangle: React.FC<{ code: string; t: number; col: string }> = ({ code, t, col }) => {
  const draw = interpolate(t, [2, 22], [0, 1], { ...clamp, easing: EASE });
  const spin = interpolate(t, [2, 26], [-90, 0], { ...clamp, easing: EASE });
  const num = spring({ frame: t - 14, fps: FPS, config: { damping: 9, stiffness: 170 } });
  const P = [[100, 18], [184, 162], [16, 162]];
  const arrow = (a: number[], b: number[], i: number) => {
    const g = 0.16;
    const s = [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g];
    const e = [a[0] + (b[0] - a[0]) * (1 - g), a[1] + (b[1] - a[1]) * (1 - g)];
    const ang = Math.atan2(e[1] - s[1], e[0] - s[0]);
    const h = 18;
    const k = interpolate(draw, [i / 3, (i + 1) / 3], [0, 1], clamp);
    return (
      <g key={i} opacity={k > 0 ? 1 : 0}>
        <line x1={s[0]} y1={s[1]} x2={s[0] + (e[0] - s[0]) * k} y2={s[1] + (e[1] - s[1]) * k} stroke={NAVY} strokeWidth={11} strokeLinecap="round" />
        {k > 0.95 && (
          <path d={`M${e[0]} ${e[1]} L${e[0] - h * Math.cos(ang - 0.5)} ${e[1] - h * Math.sin(ang - 0.5)} M${e[0]} ${e[1]} L${e[0] - h * Math.cos(ang + 0.5)} ${e[1] - h * Math.sin(ang + 0.5)}`} stroke={NAVY} strokeWidth={11} strokeLinecap="round" fill="none" />
        )}
      </g>
    );
  };
  return (
    <svg width={200} height={180} viewBox="0 0 200 180" style={{ overflow: "visible" }}>
      <g transform={`rotate(${spin} 100 110)`}>{[0, 1, 2].map((i) => arrow(P[i], P[(i + 1) % 3], i))}</g>
      <g transform={`translate(100 118) scale(${num})`}>
        <circle r={36} fill={col} opacity={0.16} />
        <text textAnchor="middle" dominantBaseline="central" fontFamily={BEBAS} fontSize={76} fill={NAVY} y={3}>{code}</text>
      </g>
    </svg>
  );
};
const st = (k: number) => ({ stroke: NAVY, strokeWidth: 9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none", pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - k });
const Food: React.FC<{ t: number }> = ({ t }) => {
  const k1 = interpolate(t, [2, 20], [0, 1], { ...clamp, easing: EASE });
  const k2 = interpolate(t, [8, 26], [0, 1], { ...clamp, easing: EASE });
  return (
    <svg width={200} height={180} viewBox="-20 -10 200 180" style={{ overflow: "visible" }}>
      <path {...st(k1)} d="M30 14 L82 14 C84 46 76 66 56 70 C36 66 28 46 30 14 Z M56 70 L56 124 M36 126 L76 126" />
      <path {...st(k2)} d="M106 14 L106 46 M120 14 L120 46 M134 14 L134 46 M106 46 Q106 62 120 64 Q134 62 134 46 M120 64 L120 126" />
    </svg>
  );
};
// container flipping over to show its bottom
const Flip: React.FC<{ t: number }> = ({ t }) => {
  const r = interpolate(t, [6, 26], [0, 180], { ...clamp, easing: EASE });
  const bottom = r > 90;
  const k = interpolate(t, [24, 40], [0, 1], { ...clamp, easing: EASE });
  return (
    <svg width={200} height={180} viewBox="0 0 200 180" style={{ overflow: "visible" }}>
      <g transform={`translate(100 92) scale(1 ${Math.cos((r * Math.PI) / 180)})`}>
        <path d="M-78 -40 L78 -40 L64 42 L-64 42 Z" fill={bottom ? "#eef2f7" : "white"} stroke={NAVY} strokeWidth={8} strokeLinejoin="round" />
        {!bottom ? <path d="M-84 -40 L84 -40" stroke={NAVY} strokeWidth={10} strokeLinecap="round" /> : null}
      </g>
      {bottom ? (
        <g transform={`translate(100 92) scale(${0.55 * k})`} opacity={k}>
          <path d="M0 -56 L50 34 L-50 34 Z" fill="none" stroke={NAVY} strokeWidth={10} strokeLinejoin="round" />
          <text textAnchor="middle" fontFamily={BEBAS} fontSize={60} fill={NAVY} y={22}>?</text>
        </g>
      ) : null}
      <g transform={`translate(162 150) scale(${k})`}>
        <circle r={26} fill="none" stroke={NAVY} strokeWidth={8} />
        <path d="M18 18 L36 36" stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
      </g>
    </svg>
  );
};
const Thermo: React.FC<{ t: number }> = ({ t }) => {
  const lv = interpolate(t, [8, 40], [0.15, 0.78], { ...clamp, easing: EASE });
  const k = interpolate(t, [2, 16], [0, 1], { ...clamp, easing: EASE });
  return (
    <svg width={200} height={180} viewBox="0 0 200 180" style={{ overflow: "visible" }}>
      <rect x={84} y={6} width={32} height={128} rx={16} fill="none" stroke={NAVY} strokeWidth={8} opacity={k} />
      <circle cx={100} cy={146} r={26} fill="#e46a62" stroke={NAVY} strokeWidth={8} opacity={k} />
      <rect x={93} y={14 + 116 * (1 - lv)} width={14} height={116 * lv + 10} rx={7} fill="#e46a62" />
      {[0.2, 0.45, 0.7].map((y) => <line key={y} x1={124} x2={142} y1={14 + 116 * y} y2={14 + 116 * y} stroke={NAVY} strokeWidth={5} strokeLinecap="round" opacity={k} />)}
    </svg>
  );
};
const NoFire: React.FC<{ t: number }> = ({ t }) => {
  const k = spring({ frame: t - 2, fps: FPS, config: { damping: 10, stiffness: 160 } });
  const x = interpolate(t, [14, 26], [0, 1], { ...clamp, easing: EASE });
  const fl = 1 + Math.sin(t / 3) * 0.04;
  return (
    <svg width={200} height={180} viewBox="0 0 200 180" style={{ overflow: "visible" }}>
      <g transform={`translate(100 96) scale(${k * fl})`}>
        <path d="M0 -70 C26 -36 46 -16 46 18 A46 46 0 0 1 -46 18 C-46 -8 -30 -22 -20 -44 C-14 -24 -6 -18 0 -16 C-4 -36 -6 -52 0 -70Z" fill="#f08a5d" stroke={NAVY} strokeWidth={7} strokeLinejoin="round" />
        <path d="M0 -6 C12 10 18 18 18 30 A18 18 0 0 1 -18 30 C-18 20 -8 10 0 -6Z" fill="white" opacity={0.8} />
      </g>
      <circle cx={100} cy={96} r={82} fill="none" stroke="#d9534f" strokeWidth={12} opacity={x} />
      <path d="M42 38 L158 154" stroke="#d9534f" strokeWidth={12} strokeLinecap="round" {...{ pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - x }} />
    </svg>
  );
};
const Foil: React.FC<{ t: number }> = ({ t }) => {
  const k = interpolate(t, [2, 22], [0, 1], { ...clamp, easing: EASE });
  const sh = interpolate((t % 50) / 50, [0, 1], [-80, 280]);
  return (
    <svg width={200} height={180} viewBox="0 0 200 180" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id="foil46" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f4f6f9" /><stop offset="0.5" stopColor="#c3cad4" /><stop offset="1" stopColor="#eef1f5" /></linearGradient>
        <clipPath id="foilclip"><path d="M14 60 L186 60 L164 150 L36 150 Z" /></clipPath>
      </defs>
      <g opacity={k} transform={`translate(0 ${(1 - k) * 30})`}>
        <path d="M8 60 L192 60" stroke={NAVY} strokeWidth={9} strokeLinecap="round" />
        <path d="M14 60 L186 60 L164 150 L36 150 Z" fill="url(#foil46)" stroke={NAVY} strokeWidth={7} strokeLinejoin="round" />
        {[50, 78, 106, 134].map((x) => <path key={x} d={`M${x} 70 L${x + 6} 140`} stroke="rgba(27,51,88,0.25)" strokeWidth={4} />)}
        <rect x={sh} y={50} width={40} height={120} fill="white" opacity={0.5} transform="skewX(-20)" clipPath="url(#foilclip)" />
        {[60, 100, 140].map((x, i) => <path key={x} d={`M${x} 46 q-8 -12 0 -24 q8 -12 0 -24`} fill="none" stroke={MUTED} strokeWidth={5} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t / 6 + i)} />)}
      </g>
    </svg>
  );
};

// ── bottom rows of the card ───────────────────────────────────────────────────
const Meter: React.FC<{ v: number; t: number; col: string; labels?: [string, string]; grad?: string }> = ({ v, t, col, labels = ["XAVFLI", "XAVFSIZ"], grad = "linear-gradient(90deg,#e46a62 0%,#e8b04e 50%,#4fb985 100%)" }) => {
  const appear = interpolate(t, [10, 20], [0, 1], { ...clamp, easing: EASE });
  const s = spring({ frame: t - 18, fps: FPS, config: { damping: 8, stiffness: 70 } });
  const W = 600;
  return (
    <div style={{ marginTop: 22, opacity: appear }}>
      <div style={{ position: "relative", width: W, height: 18, borderRadius: 9, background: grad, opacity: 0.9 }}>
        <div style={{ position: "absolute", top: -11, left: Math.max(0, Math.min(1, s * v)) * W - 20, width: 40, height: 40, borderRadius: 20, background: "white", border: `6px solid ${col}`, boxShadow: "0 4px 12px rgba(0,0,0,0.25)" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", width: W, marginTop: 12, fontFamily: INTER, fontWeight: 700, fontSize: 24, color: MUTED }}>
        <span>{N(labels[0])}</span>
        <span>{N(labels[1])}</span>
      </div>
    </div>
  );
};
const Steps: React.FC<{ t: number; times: number[]; items: string[] }> = ({ t, times, items }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
    {items.map((s, i) => {
      const k = spring({ frame: t - times[i], fps: FPS, config: { damping: 13, stiffness: 190 } });
      return (
        <div key={s} style={{ display: "flex", alignItems: "center", gap: 14, opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 40}px)` }}>
          <div style={{ width: 44, height: 44, borderRadius: 22, background: "#d9534f", color: "white", fontFamily: BEBAS, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 4, flexShrink: 0 }}>{i + 1}</div>
          <div style={{ fontSize: 31, fontWeight: 700, color: NAVY, lineHeight: 1.15 }}>{N(s)}</div>
        </div>
      );
    })}
  </div>
);

// ── cards ─────────────────────────────────────────────────────────────────────
type Card = {
  a: number; b: number; icon: (t: number) => React.ReactNode; title: string; tag?: string; sub: string; verdict: string; tone: Tone;
  stampT?: number; bottom?: (t: number, col: string) => React.ReactNode;
};
const CARDS: Card[] = [
  { a: 2.76, b: 5.16, icon: (t) => <Flip t={t} />, title: "TAGIGA QARANG", sub: "Idish tagida belgi bo'ladi", verdict: "Tekshiring", tone: "cold", stampT: 34 },
  { a: 5.22, b: 7.76, icon: (t) => <Triangle code="5" t={t} col={TONE.ok} />, title: "PP", tag: "#5", sub: "Polipropilen", verdict: "Eng xavfsizi", tone: "ok", bottom: (t, c) => <Meter v={0.95} t={t} col={c} /> },
  { a: 7.8, b: 12.58, icon: (t) => <Food t={t} />, title: "OVQAT UCHUN", sub: "Qadah va vilka belgisi", verdict: "Saqlash mumkin", tone: "ok", stampT: 50, bottom: (t, c) => <Meter v={1} t={t} col={c} /> },
  { a: 12.6, b: 16.62, icon: (t) => <Thermo t={t} />, title: "HARORAT", sub: "Qizdirish chegarasi idishda yozilgan", verdict: "Ko'rib oling", tone: "warn", stampT: 46,
    bottom: (t, c) => <Meter v={0.72} t={t} col={c} labels={["❄ sovuq", "issiq 🔥"]} grad="linear-gradient(90deg,#5aa9e6 0%,#e8e2da 50%,#e46a62 100%)" /> },
  { a: 19.1, b: 22.02, icon: (t) => <NoFire t={t} />, title: "QIZDIRMANG", sub: "Issiqlikda tez eriydigan idishlar", verdict: "Xavfli", tone: "bad", stampT: 26 },
  { a: 22.1, b: 25.88, icon: (t) => <Triangle code="6" t={t} col={TONE.bad} />, title: "PS", tag: "#6", sub: "Polistirol (köpik idish), PVC #3", verdict: "Isitib bo'lmaydi", tone: "bad", bottom: (t, c) => <Meter v={0.05} t={t} col={c} /> },
  { a: 25.9, b: 33.2, icon: (t) => <NoFire t={t + 30} />, title: "NIMA BO'LADI?", sub: "", verdict: "Sog'liqqa zarar", tone: "bad", stampT: 200,
    bottom: (t) => <Steps t={t} times={[4, at(27.4) - at(25.9), at(28.4) - at(25.9)]} items={["Yuqori haroratda eriydi", "Ovqatga o'tib ketadi", "Gormonal va reproduktiv kasalliklar"]} /> },
  { a: 33.26, b: 43.3, icon: (t) => <Foil t={t} />, title: "FOLGA IDISH", sub: "Alyuminiy folgadan qilingan", verdict: "Issiq ovqat uchun", tone: "ok", stampT: at(37.6) - at(33.26),
    bottom: (t, c) => {
      const w = spring({ frame: t - (at(40.6) - at(33.26)), fps: FPS, config: { damping: 11, stiffness: 200 } });
      return (
        <>
          <Meter v={0.88} t={t} col={c} />
          <div style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 10, padding: "8px 18px", borderRadius: 18, background: "#fdf3e1", color: "#b07a1e", fontWeight: 800, fontSize: 28, transform: `scale(${w})`, transformOrigin: "0 50%" }}>
            ⚠ {N("Uzoq saqlamang")}
          </div>
        </>
      );
    } },
];
const CardView: React.FC<{ c: Card }> = ({ c }) => {
  const f = useCurrentFrame();
  const A = at(c.a), B = at(c.b);
  if (f < A || f > B) return null;
  const t = f - A;
  const col = TONE[c.tone];
  const inP = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  const txt = (d: number) => interpolate(t, [d, d + 10], [0, 1], { ...clamp, easing: EASE });
  const stamp = spring({ frame: t - (c.stampT ?? 30), fps: FPS, config: { damping: 10, stiffness: 220 } });
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: CARD_TOP, background: "white", borderRadius: 44, padding: "30px 34px 28px", boxShadow: "0 26px 70px rgba(8,20,40,0.38)", display: "flex", gap: 28, alignItems: "center", transformOrigin: "50% 0%", opacity: 1 - out, transform: `translateY(${(1 - inP) * 160 + out * 30}px) scale(${(0.9 + 0.1 * inP) * 0.8})` }}>
      <div style={{ position: "absolute", left: 0, top: 30, bottom: 30, width: 10, borderRadius: 5, background: col, transform: `scaleY(${txt(4)})` }} />
      <div style={{ flexShrink: 0 }}>{c.icon(t)}</div>
      <div style={{ flex: 1, fontFamily: INTER, color: NAVY }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18, opacity: txt(8), transform: `translateX(${(1 - txt(8)) * 40}px)` }}>
          <span style={{ fontFamily: BEBAS, fontSize: c.title.length > 4 ? 76 : 96, lineHeight: 0.92, letterSpacing: 2 }}>{N(c.title)}</span>
          {c.tag ? <span style={{ fontSize: 30, fontWeight: 700, color: MUTED }}>{c.tag}</span> : null}
        </div>
        {c.sub ? <div style={{ fontSize: 32, fontWeight: 600, marginTop: 4, opacity: txt(12), transform: `translateX(${(1 - txt(12)) * 40}px)` }}>{N(c.sub)}</div> : null}
        {c.bottom ? c.bottom(t, col) : null}
      </div>
      <div style={{ position: "absolute", right: 30, top: -30, background: col, color: "white", fontFamily: INTER, fontWeight: 800, fontSize: 34, padding: "12px 26px", borderRadius: 30, boxShadow: "0 10px 24px rgba(0,0,0,0.22)", transform: `scale(${stamp}) rotate(${(1 - stamp) * 12 - 3}deg)`, opacity: stamp > 0.01 ? 1 : 0 }}>
        {N(c.verdict)}
      </div>
    </div>
  );
};

// ── captions: 2–3-word chunks (only where no card is shown) ───────────────────
type Chunk = { from: number; to: number; text: string };
const CH: [number, number, string][] = [
  [0.0, 0.88, "Shu idishlar tufayli"],
  [0.88, 1.82, "o'lib ketishni xohlamasangiz,"],
  [1.82, 2.74, "videoni oxirigacha ko'ring!"],
  [16.76, 17.72, "Endi, nimani"],
  [17.72, 18.26, "qizdirish mumkin"],
  [18.26, 19.1, "emas desangiz,"],
  [43.42, 44.4, "Videomiz foydali"],
  [44.4, 45.6, "bo'lgan bo'lsa,"],
];
const CHUNKS: Chunk[] = CH.map(([a, b, t]) => ({ from: at(a), to: at(b), text: N(t) }));
const Captions = () => {
  const f = useCurrentFrame();
  if (CARDS.some((c) => f >= at(c.a) && f <= at(c.b))) return null;
  if (f >= at(45.6)) return null;
  const c = [...CHUNKS].reverse().find((x) => f >= x.from && f < x.to + 4);
  if (!c) return null;
  const p = spring({ frame: f - c.from, fps: FPS, config: { damping: 12, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", top: CAP_TOP, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 64, lineHeight: 1.15, color: "white", textAlign: "center", letterSpacing: -0.8, transform: `scale(${0.82 + 0.18 * p}) translateY(${(1 - p) * 14}px)`, opacity: Math.min(1, p * 1.5), textShadow: "0 3px 6px rgba(0,0,0,0.7), 0 0 28px rgba(0,0,0,0.45)" }}>
        {c.text}
      </div>
    </div>
  );
};

// ── ending: cheat sheet + subscribe ───────────────────────────────────────────
const SHEET: [string, string, string, Tone][] = [
  ["5", "PP", "Saqlash mumkin", "ok"],
  ["🍷🍴", N("ovqat"), "Ovqat uchun", "ok"],
  ["6", "PS", "Qizdirmang", "bad"],
  ["🔥", N("harorat"), "Chegarani ko'ring", "warn"],
  ["✦", N("folga"), "Issiq ovqatga", "ok"],
];
const CheatSheet = () => {
  const f = useCurrentFrame();
  const A = at(45.6);
  if (f < A) return null;
  const t = f - A;
  const inP = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 140 } });
  const sub = spring({ frame: t - 44, fps: FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: CARD_TOP - 20, background: "white", borderRadius: 44, padding: "26px 30px 30px", boxShadow: "0 26px 70px rgba(8,20,40,0.38)", transformOrigin: "50% 0%", transform: `translateY(${(1 - inP) * 160}px) scale(${(0.9 + 0.1 * inP) * 0.8})`, fontFamily: INTER, color: NAVY }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ fontFamily: BEBAS, fontSize: 64, letterSpacing: 1 }}>{N("SAQLAB QO'YING")} 📌</div>
        <div style={{ fontSize: 26, fontWeight: 700, color: MUTED }}>{N("2-qism · idishlar")}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginTop: 16 }}>
        {SHEET.map(([code, short, verdict, tone], i) => {
          const k = spring({ frame: t - 6 - i * 3, fps: FPS, config: { damping: 12, stiffness: 200 } });
          return (
            <div key={i} style={{ background: "#f4f7fb", borderRadius: 22, padding: "12px 6px 14px", textAlign: "center", transform: `scale(${k})`, borderBottom: `6px solid ${TONE[tone]}` }}>
              <div style={{ fontFamily: BEBAS, fontSize: 50, lineHeight: 1 }}>{code}</div>
              <div style={{ fontSize: 22, fontWeight: 800, color: MUTED }}>{short}</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: TONE[tone], marginTop: 4, lineHeight: 1.1 }}>{N(verdict)}</div>
            </div>
          );
        })}
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
        <div style={{ fontWeight: 800, fontSize: 34, padding: "14px 40px", borderRadius: 40, background: sub > 0.5 ? "#eef2f7" : NAVY, color: sub > 0.5 ? NAVY : "white", transform: `scale(${1 + Math.sin(Math.min(sub, 1) * Math.PI) * 0.08})` }}>
          {sub > 0.5 ? N("✓ Obuna bo'ldingiz") : N("Obuna bo'ling")}
        </div>
      </div>
    </div>
  );
};

// ── camera: slow push-in per clip, alternating; card-on punch ─────────────────
const Clip: React.FC<{ i: number; len: number; a: number }> = ({ i, len, a }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], i % 2 ? [1.07, 1.02] : [1.0, 1.05], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "640px 560px" }}>
      <Video src={F("plate.mp4")} muted trimBefore={Math.round(a * FPS)} />
    </AbsoluteFill>
  );
};

export const Idish46: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [0, 8], [0.85, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Clip i={i} len={c.len} a={c.a} />
        </Sequence>
      ))}
      {CARDS.map((c, i) => (
        <CardView key={i} c={c} />
      ))}
      <CheatSheet />
      <Captions />
      {flash > 0 ? <AbsoluteFill style={{ background: "white", opacity: flash }} /> : null}
    </AbsoluteFill>
  );
};
