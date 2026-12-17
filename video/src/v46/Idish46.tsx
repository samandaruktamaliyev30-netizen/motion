import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet } from "../kiut2/alphabet";
import { glass, Glyph, AppIcon, Touch, pressK } from "../v45/Sovun45";
import { Plane, Heart, Hand } from "../v40/Kanal40";
import { Img } from "remotion";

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
  [43.42, 44.1, "Videomiz foydali"],
  [44.1, 44.8, "bo'lgan bo'lsa,"],
];
const CHUNKS: Chunk[] = CH.map(([a, b, t]) => ({ from: at(a), to: at(b), text: N(t) }));
const Captions = () => {
  const f = useCurrentFrame();
  if (CARDS.some((c) => f >= at(c.a) && f <= at(c.b))) return null;
  if (f >= at(44.8)) return null;
  if (f < at(HOOK_END)) return null;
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

// ── ending: share sheet (as in v45) + our subscribe widget (avatar, ✈ ♥, blue button, hand) ──
const SHARE_A = 44.8, SUB_A = 46.32;
const PEOPLE: [string, [string, string], string][] = [["A", ["#64d2ff", "#0a84ff"], "Akmal"], ["D", ["#ff8fab", "#ff375f"], "Dilnoza"], ["S", ["#5be0c8", "#20a8a0"], "Sardor"], ["M", ["#bf8cff", "#7d5cff"], "Madina"]];
const Share = () => {
  const f = useCurrentFrame();
  const A = at(SHARE_A), B = at(SUB_A);
  if (f < A || f >= B) return null;
  const inK = spring({ frame: f - A, fps: FPS, config: { damping: 16, stiffness: 150 } });
  const out = interpolate(f, [B - 6, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const taps = [A + 16, A + 26, A + 36];
  return (
    <div style={{ position: "absolute", top: CARD_TOP, left: 80, right: 80, fontFamily: INTER, opacity: Math.min(1, inK * 1.5) * (1 - out), transform: `translateY(${(1 - inK) * 200 + out * 60}px)` }}>
      <div style={{ ...glass(48), padding: "26px 30px 34px" }}>
        <div style={{ width: 90, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.35)", margin: "0 auto 22px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 18, paddingBottom: 22, borderBottom: "1px solid rgba(255,255,255,0.14)" }}>
          <AppIcon s={80} g={["#ff8a80", "#e0344a"]}><Glyph k="x" s={46} /></AppIcon>
          <div>
            <div style={{ fontWeight: 700, fontSize: 36, color: "white" }}>{N("Bu idishlarda ovqat isitmang!")}</div>
            <div style={{ fontWeight: 500, fontSize: 27, color: "rgba(255,255,255,0.7)" }}>{N("Tanishlaringizga ulashing")}</div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 26 }}>
          {PEOPLE.map(([ini, gr, name], i) => {
            const k = spring({ frame: f - A - 4 - i * 2, fps: FPS, config: { damping: 12, stiffness: 190 } });
            const ti = i < 3 ? taps[i] : 1e9;
            const sent = f >= ti + 3;
            const sk = sent ? spring({ frame: f - ti - 3, fps: FPS, config: { damping: 9, stiffness: 240 } }) : 0;
            return (
              <div key={ini} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${k * pressK(f - ti)})` }}>
                <div style={{ width: 128, height: 128, borderRadius: 64, background: `linear-gradient(180deg, ${gr[0]}, ${gr[1]})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 56, color: "white", boxShadow: "0 8px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.45)" }}>{ini}</div>
                <div style={{ fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.9)" }}>{name}</div>
                {sent ? <div style={{ position: "absolute", right: -4, top: -4, width: 46, height: 46, borderRadius: 23, background: "#30d158", border: "3px solid rgba(20,22,28,0.8)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sk})` }}><Glyph k="check" s={28} /></div> : null}
                <Touch t={f - ti} x={64} y={64} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
const Subscribe = () => {
  const f = useCurrentFrame();
  const A = at(SUB_A);
  if (f < A) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [8, 16, 26];
  const cx = interpolate(t, [2, TAP[0], TAP[0] + 3, TAP[1], TAP[1] + 3, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [2, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 6 ? 1 - Math.sin((d / 6) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: CARD_TOP + 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%", fontFamily: INTER }}>
      <div style={{ width: 200, height: 200, borderRadius: 100, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={F("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -14, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={56} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={60} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 32, color: "white", padding: "14px 26px", borderRadius: 14, minWidth: 250, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 4, TAP[2] + 10, TAP[2] + 16], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── 1-second cover title: big warning text, animated ⚠ signs on both sides (frame 0 = thumbnail) ──
const TITLE = 30;
const Warn: React.FC<{ s: number; f: number; ph: number }> = ({ s, f, ph }) => {
  const wob = Math.sin(f / 2.2 + ph) * 9;
  const pul = 1 + Math.abs(Math.sin(f / 3.5 + ph)) * 0.12;
  const on = Math.floor((f + ph * 3) / 4) % 2 === 0;
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ transform: `rotate(${wob}deg) scale(${pul})`, filter: `drop-shadow(0 0 ${on ? 26 : 10}px rgba(255,40,40,${on ? 0.95 : 0.5}))` }}>
      <path d="M50 6 L96 88 L4 88 Z" fill={on ? "#ff2d2d" : "#c81414"} stroke="white" strokeWidth={6} strokeLinejoin="round" />
      <rect x={45} y={32} width={10} height={32} rx={5} fill="white" />
      <circle cx={50} cy={75} r={6} fill="white" />
    </svg>
  );
};
// skull & crossbones + radiation trefoil — scary icons for the cover
const Spin: React.FC<{ s: number; f: number; ph: number; children: React.ReactNode }> = ({ s, f, ph, children }) => {
  const on = Math.floor((f + ph * 3) / 4) % 2 === 0;
  const wob = Math.sin(f / 2.2 + ph) * 9, pul = 1 + Math.abs(Math.sin(f / 3.5 + ph)) * 0.12;
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ transform: `rotate(${wob}deg) scale(${pul})`, filter: `drop-shadow(0 0 ${on ? 24 : 10}px rgba(255,40,40,${on ? 0.95 : 0.5}))` }}>
      <circle cx={50} cy={50} r={46} fill={on ? "#ff2d2d" : "#c81414"} stroke="white" strokeWidth={5} />
      {children}
    </svg>
  );
};
const Skull: React.FC<{ s: number; f: number; ph: number }> = (p) => (
  <Spin {...p}>
    <g stroke="white" strokeWidth={7} strokeLinecap="round">
      <line x1={24} y1={66} x2={76} y2={86} /><line x1={76} y1={66} x2={24} y2={86} />
    </g>
    <path d="M50 16 C31 16 24 29 24 41 C24 50 29 55 33 57 L33 67 L67 67 L67 57 C71 55 76 50 76 41 C76 29 69 16 50 16 Z" fill="white" />
    <circle cx={40} cy={43} r={7} fill="#b30000" /><circle cx={60} cy={43} r={7} fill="#b30000" />
    <path d="M50 49 L46 57 L54 57 Z" fill="#b30000" />
    <g stroke="#b30000" strokeWidth={2.5}><line x1={43} y1={61} x2={43} y2={67} /><line x1={50} y1={61} x2={50} y2={67} /><line x1={57} y1={61} x2={57} y2={67} /></g>
  </Spin>
);
const Radiation: React.FC<{ s: number; f: number; ph: number }> = (p) => {
  const blade = (r: number) => {
    const A = (d: number) => ((r + d - 90) * Math.PI) / 180, R1 = 12, R2 = 38;
    const pt = (R: number, d: number) => `${50 + R * Math.cos(A(d))} ${50 + R * Math.sin(A(d))}`;
    return `M${pt(R1, -30)} L${pt(R2, -30)} A${R2} ${R2} 0 0 1 ${pt(R2, 30)} L${pt(R1, 30)} A${R1} ${R1} 0 0 0 ${pt(R1, -30)} Z`;
  };
  const rot = p.f * 6;
  return (
    <Spin {...p}>
      <g transform={`rotate(${rot} 50 50)`} fill="white">{[0, 120, 240].map((r) => <path key={r} d={blade(r)} />)}</g>
      <circle cx={50} cy={50} r={8} fill="white" />
    </Spin>
  );
};
const TitleCard = () => {
  const f = useCurrentFrame();
  if (f >= TITLE) return null;
  const out = interpolate(f, [TITLE - 5, TITLE], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const sh = Math.sin(f * 2.7) * 4, sv = Math.cos(f * 2.1) * 3;
  const pulse = 1 + Math.sin(f / 2.5) * 0.025;
  const on = Math.floor(f / 4) % 2 === 0;
  const L = { fontFamily: BEBAS, color: "white", lineHeight: 0.95, letterSpacing: 2, textShadow: "0 4px 10px rgba(0,0,0,0.9), 0 0 30px rgba(0,0,0,0.6)" } as const;
  const stripes = "repeating-linear-gradient(135deg, #e01b1b 0 22px, #111 22px 44px)";
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div style={{ position: "absolute", top: 915, left: 165, right: 165, transform: `translate(${sh}px, ${sv}px) scale(${pulse * (1 + out * 0.4)})` }}>
        <div style={{ border: `8px solid ${on ? "#ff2d2d" : "#ffffff"}`, borderRadius: 10, overflow: "hidden", background: "rgba(10,0,0,0.55)", backdropFilter: "blur(6px)", boxShadow: `0 0 ${on ? 50 : 20}px rgba(255,30,30,0.8)` }}>
          <div style={{ height: 26, background: stripes, backgroundPosition: `${f * 4}px 0` }} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "16px 0 6px" }}>
            <div style={{ ...L, fontSize: 150 }}>{N("O'LIMGA OLIB")}</div>
            <div style={{ ...L, fontSize: 132, whiteSpace: "nowrap" }}>{N("KELUVCHI")} <span style={{ color: "#ff3b30", textShadow: "0 0 24px rgba(255,40,40,0.7), 0 4px 10px rgba(0,0,0,0.9)" }}>{N("IDISH!")}</span></div>
          </div>
          <div style={{ height: 26, background: stripes, backgroundPosition: `${-f * 4}px 0` }} />
        </div>
      </div>
      {[0, 1].map((side) => (
        <div key={side} style={{ position: "absolute", top: 930, [side ? "right" : "left"]: 14, display: "flex", flexDirection: "column", alignItems: "center", gap: 56 }}>
          <Warn s={128} f={f} ph={side * 1.7} />
          {side ? <Radiation s={124} f={f} ph={2.4} /> : <Skull s={124} f={f} ph={0.9} />}
          <Warn s={128} f={f} ph={side * 1.7 + 4.1} />
        </div>
      ))}
    </AbsoluteFill>
  );
};

// ── hook: alarm — red pulsing edges, heartbeat jolts, "o'lib ketishni" in red ─
const HOOK_END = 2.74;
const BEATS = [0, 0.88, 1.82]; // jolts on each caption chunk
const jolt = (f: number) => {
  let j = 0;
  for (const b of BEATS) {
    const d = f - at(b);
    if (d >= 0 && d < 14) j = Math.max(j, Math.exp(-d / 4));
  }
  return j;
};
const HookFX = () => {
  const f = useCurrentFrame();
  const B = at(HOOK_END);
  if (f >= B + 6) return null;
  const fade = interpolate(f, [B - 4, B + 6], [1, 0], clamp);
  const beat = 0.55 + 0.45 * Math.abs(Math.sin((f / 30) * Math.PI * 1.6));
  const j = jolt(f);
  const k = spring({ frame: f - TITLE, fps: FPS, config: { damping: 9, stiffness: 200 } });
  const blink = Math.floor(f / 6) % 2 === 0 ? 1 : 0.55;
  return (
    <AbsoluteFill style={{ opacity: fade }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 42%, rgba(150,0,0,${0.32 * beat + 0.25 * j}) 78%, rgba(90,0,0,${0.55 * beat + 0.2 * j}) 100%)` }} />
      <div style={{ position: "absolute", top: CAP_TOP + 215, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, background: "#d61f1f", color: "white", fontFamily: BEBAS, fontSize: 56, letterSpacing: 4, padding: "10px 30px 4px", borderRadius: 14, boxShadow: "0 10px 30px rgba(120,0,0,0.5)", transform: `scale(${k * (1 + j * 0.08)}) rotate(-2deg)`, opacity: Math.min(1, k * 1.4) * blink }}>
          <span style={{ fontSize: 50 }}>⚠</span> {N("XAVFLI IDISHLAR")}
        </div>
      </div>
    </AbsoluteFill>
  );
};
const HookCaption = () => {
  const f = useCurrentFrame();
  if (f >= at(HOOK_END) || f < TITLE) return null;
  const c = CHUNKS.slice(0, 3).reverse().find((x) => f >= x.from);
  if (!c) return null;
  const idx = CHUNKS.indexOf(c);
  const p = spring({ frame: f - c.from, fps: FPS, config: { damping: 10, stiffness: 300 } });
  const j = jolt(f);
  const red = idx === 1;
  const sx = Math.sin(f * 2.3) * 9 * j, sy = Math.cos(f * 1.7) * 6 * j;
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 6, left: 40, right: 40, display: "flex", justifyContent: "center" }}>
      <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: red ? 80 : 72, lineHeight: 1.1, color: red ? "#ff3b30" : "white", textAlign: "center", letterSpacing: -1.5, transform: `translate(${sx}px, ${sy}px) scale(${1.35 - 0.35 * p})`, opacity: Math.min(1, p * 2), textShadow: red ? "0 3px 8px rgba(0,0,0,0.85), 0 0 34px rgba(255,40,40,0.55)" : "0 3px 8px rgba(0,0,0,0.8), 0 0 28px rgba(0,0,0,0.5)" }}>
        {c.text}
      </div>
    </div>
  );
};

// ── camera: slow push-in per clip, alternating; card-on punch ─────────────────
const Clip: React.FC<{ i: number; len: number; a: number }> = ({ i, len, a }) => {
  const f = useCurrentFrame();
  const g = f + Math.round((CLIPS[i]?.out ?? 0));
  const j = i === 0 ? jolt(g) : 0;
  const hookZ = i === 0 ? interpolate(g, [0, at(HOOK_END)], [1.14, 1.06], { ...clamp, easing: EASE }) : 0;
  const z = (i === 0 && g < at(HOOK_END) ? hookZ : interpolate(f, [0, len], i % 2 ? [1.07, 1.02] : [1.0, 1.05], clamp)) + j * 0.05;
  const sx = Math.sin(g * 2.1) * 12 * j, sy = Math.cos(g * 1.6) * 9 * j;
  return (
    <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${z})`, transformOrigin: "640px 560px" }}>
      <Video src={F("plate.mp4")} muted trimBefore={Math.round(a * FPS)} />
    </AbsoluteFill>
  );
};

export const Idish46: React.FC = () => {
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
      <HookFX />
      <Share />
      <Subscribe />
      <HookCaption />
      <TitleCard />
      <Captions />
    </AbsoluteFill>
  );
};
