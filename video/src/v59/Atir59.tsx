import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { DoskaSub } from "../shared/Doska";

/**
 * v59 — kadrlar/49 "Atirni ko'p ishlatish xavfi".
 * Hook 0–5.7 s (silent spray scene) in black & white with a title, then colour.
 * Light frosted cards (variation of v58's navy safety style). Cards below the chin (chin ≤ 971).
 */
const F = (p: string) => staticFile(`v59/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const ATIR59_DURATION = 1527;
const HOOK = 5.72;
const CT = 1070;
const CAP_TOP = 1010;
const INK = "#13203f";
const BLUE = "#2f63d8";
const MUTE = "#5d6b86";
const NO = "#e5484d";
const OK = "#1f9d6a";
const MIST = "#9ec2ff";
const MONO: React.CSSProperties = { fontFamily: INTER, letterSpacing: 3, textTransform: "uppercase" };
const pop = (t: number, at: number) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: 12, stiffness: 190 } }));
const rnd = (i: number) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

// ── light frosted card ──────────────────────────────────────────────────────
const Card: React.FC<{ a: number; b: number; h: number; tag: string; children: (t: number) => React.ReactNode }> = ({ a, b, h, tag, children }) => {
  const f = useCurrentFrame();
  if (f < s(a) || f >= s(b)) return null;
  const t = f - s(a);
  const inP = spring({ frame: t, fps: FPS, config: { damping: 16, stiffness: 150 } });
  const out = interpolate(f, [s(b) - 8, s(b)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: CT, height: h, borderRadius: 34, background: "rgba(250,252,255,0.95)", boxShadow: "0 28px 60px rgba(10,20,50,0.35)", overflow: "hidden", opacity: Math.min(1, inP * 1.4) * out, transform: `translateY(${(1 - inP) * 70}px)`, fontFamily: INTER, color: INK }}>
      <div style={{ position: "absolute", left: 0, top: 0, right: 0, height: 8, background: `linear-gradient(90deg, ${BLUE}, ${MIST})`, transform: `scaleX(${Math.min(1, inP)})`, transformOrigin: "left" }} />
      <div style={{ position: "absolute", left: 44, top: 34, ...MONO, fontSize: 22, fontWeight: 800, color: BLUE }}>{N(tag)}</div>
      {children(t)}
    </div>
  );
};

/** perfume bottle + spray mist */
const Bottle: React.FC<{ x: number; y: number; sc?: number; label?: string; bad?: boolean }> = ({ x, y, sc = 1, label, bad }) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <rect x={-14} y={-118} width={28} height={22} rx={4} fill="#8a96ad" />
    <rect x={-24} y={-98} width={48} height={18} rx={5} fill="#c3ccdb" />
    <path d="M-52 -80 H52 Q66 -80 66 -64 V0 Q66 16 50 16 H-50 Q-66 16 -66 0 V-64 Q-66 -80 -52 -80 Z" fill={bad ? "#e9d9b8" : "#cfe0ff"} stroke={INK} strokeWidth={4} />
    <path d="M-50 -60 V-6" stroke="rgba(255,255,255,0.85)" strokeWidth={8} strokeLinecap="round" />
    {label && (
      <text x={0} y={-28} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={30} fill={INK}>
        {label}
      </text>
    )}
  </g>
);
const Mist: React.FC<{ t: number; at: number; x: number; y: number; n: number; reach: number; spread: number }> = ({ t, at, x, y, n, reach, spread }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const life = 50 + rnd(i) * 30;
      const ph = ((t - at - rnd(i + 7) * 40) % life) / life;
      if (t < at || ph < 0) return null;
      const d = ph * reach * (0.6 + rnd(i + 3) * 0.6);
      const ang = (rnd(i + 11) - 0.5) * spread;
      return <circle key={i} cx={x + Math.cos(ang) * d} cy={y + Math.sin(ang) * d - ph * 20} r={4 + ph * 22} fill={MIST} opacity={(1 - ph) * 0.55} />;
    })}
  </g>
);
const Person: React.FC<{ x: number; y: number; hit: number }> = ({ x, y, hit }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={0} cy={-70} r={26} fill={hit > 0.5 ? "#ffd6d8" : "#dfe7f5"} stroke={INK} strokeWidth={4} />
    <path d="M-40 10 Q-40 -34 0 -34 Q40 -34 40 10 Z" fill={hit > 0.5 ? "#ffd6d8" : "#dfe7f5"} stroke={INK} strokeWidth={4} />
    {hit > 0.5 && <path d="M-10 -66 h6 M4 -66 h6 M-8 -54 q8 -6 16 0" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />}
    {hit <= 0.5 && <path d="M-10 -72 h4 M6 -72 h4 M-8 -58 q8 6 16 0" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />}
  </g>
);

// ── 0. hook ──────────────────────────────────────────────────────────────────
const Hook = () => {
  const f = useCurrentFrame();
  if (f >= s(HOOK) + 6) return null;
  const out = interpolate(f, [s(HOOK) - 5, s(HOOK) + 3], [1, 0], clamp);
  const lines = [N("Atiringiz"), N("atrofdagilarga"), N("zararmi?")];
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: 1110, opacity: out, fontFamily: INTER, color: "white" }}>
      <div style={{ ...MONO, fontSize: 26, fontWeight: 800, color: "rgba(255,255,255,0.8)", opacity: interpolate(f, [6, 14], [0, 1], clamp) }}>{N("O'ylab ko'rganmisiz?")}</div>
      <div style={{ marginTop: 10, fontSize: 96, fontWeight: 900, lineHeight: 1.0, letterSpacing: -2 }}>
        {lines.map((w, i) => {
          const p = interpolate(f, [14 + i * 10, 26 + i * 10], [0, 1], { ...clamp, easing: EASE });
          return <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 50}px)`, color: i === 2 ? "#ffffff" : "white" }}>{w}</div>;
        })}
      </div>
      <div style={{ width: 600 * interpolate(f, [50, 70], [0, 1], { ...clamp, easing: EASE }), height: 8, borderRadius: 4, background: "white", marginTop: 16 }} />
    </div>
  );
};

// ── 1. spray reaches people around ───────────────────────────────────────────
const AroundCard = () => (
  <Card a={5.76} b={14.1} h={560} tag="Atir va atrofdagilar">
    {(t) => {
      const r = (x: number) => s(x) - s(5.76);
      const hit = interpolate(t, [r(8.6), r(9.2)], [0, 1], clamp);
      return (
        <>
          <svg width={980} height={420} style={{ position: "absolute", left: 0, top: 90 }}>
            <Mist t={t} at={8} x={250} y={170} n={60} reach={620} spread={1.1} />
            <Bottle x={170} y={300} sc={1.1} />
            <Person x={620} y={330} hit={hit} />
            <Person x={760} y={300} hit={interpolate(t, [r(9.0), r(9.4)], [0, 1], clamp)} />
            <Person x={890} y={340} hit={interpolate(t, [r(9.3), r(9.7)], [0, 1], clamp)} />
          </svg>
          <div style={{ position: "absolute", left: 44, right: 40, top: 86, fontSize: 40, fontWeight: 900, lineHeight: 1.15, opacity: interpolate(t, [r(7.6), r(8.0)], [0, 1], clamp) }}>
            {N("Ko'p purkalgan atir — ")}
            <span style={{ color: BLUE }}>{N("atrofdagilarga")}</span>
          </div>
          <div style={{ position: "absolute", left: 44, bottom: 34, display: "inline-flex", alignItems: "center", gap: 12, background: "#fff0f0", border: `2px solid ${NO}`, color: NO, borderRadius: 14, padding: "10px 18px", fontSize: 30, fontWeight: 900, transform: `scale(${pop(t, r(12.6))})`, transformOrigin: "left center" }}>
            {N("Sigaretdan ham xavfli bo'lishi mumkin")}
          </div>
        </>
      );
    }}
  </Card>
);

// ── 2. unlicensed / handmade perfumes ───────────────────────────────────────
const FakeCard = () => (
  <Card a={14.14} b={21.45} h={560} tag="Qaysi atirlar?">
    {(t) => {
      const r = (x: number) => s(x) - s(14.14);
      const stamp = pop(t, r(15.8));
      const oil = pop(t, r(19.8));
      return (
        <>
          <svg width={360} height={420} style={{ position: "absolute", left: 40, top: 100 }}>
            <Bottle x={170} y={300} sc={1.45} label="?" bad />
          </svg>
          <div style={{ position: "absolute", left: 60, top: 250, width: 300, textAlign: "center", transform: `rotate(-14deg) scale(${1.6 - 0.6 * Math.min(stamp, 1)})`, opacity: Math.min(1, stamp * 2), border: `5px solid ${NO}`, color: NO, borderRadius: 12, padding: "8px 0", fontSize: 30, fontWeight: 900, letterSpacing: 2, background: "rgba(255,255,255,0.85)" }}>
            {N("LITSENZIYASIZ")}
          </div>
          <div style={{ position: "absolute", left: 420, right: 40, top: 110 }}>
            <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.12, opacity: interpolate(t, [4, 12], [0, 1], clamp) }}>{N("Litsenziyasiz,")}</div>
            <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.12, opacity: interpolate(t, [r(16.3), r(16.7)], [0, 1], clamp) }}>{N("qo'lda yasalgan")}</div>
            <div style={{ fontSize: 42, fontWeight: 900, lineHeight: 1.12, opacity: interpolate(t, [r(18.6), r(19.0)], [0, 1], clamp) }}>{N("atirlar")}</div>
            <div style={{ marginTop: 26, display: "inline-flex", alignItems: "center", gap: 14, background: "#eef4ff", border: `2px solid ${BLUE}`, borderRadius: 16, padding: "12px 20px", transform: `scale(${oil})`, transformOrigin: "left center", opacity: Math.min(1, oil * 2) }}>
              <svg width={36} height={44} viewBox="0 0 36 44"><path d="M18 2 C18 2 4 20 4 28 a14 14 0 0 0 28 0 C32 20 18 2 18 2 Z" fill="#f2c46d" stroke={INK} strokeWidth={3} /></svg>
              <div>
                <div style={{ fontSize: 30, fontWeight: 900 }}>{N("Efir moylari")}</div>
                <div style={{ fontSize: 22, fontWeight: 600, color: MUTE }}>{N("ko'p miqdorda")}</div>
              </div>
            </div>
          </div>
        </>
      );
    }}
  </Card>
);

// ── 3. health effects ───────────────────────────────────────────────────────
const Effect: React.FC<{ t: number; at: number; title: string; sub: string; k: number }> = ({ t, at, title, sub, k }) => {
  const p = pop(t, at);
  const st = { fill: "none", stroke: NO, strokeWidth: 4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "16px 22px", borderRadius: 20, background: "#fff4f4", border: "2px solid rgba(229,72,77,0.35)", transform: `translateX(${(1 - Math.min(p, 1)) * 80}px)`, opacity: Math.min(1, p * 2) }}>
      <div style={{ width: 80, height: 80, borderRadius: 18, background: "white", display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}>
        <svg width={56} height={56} viewBox="0 0 56 56">
          {k === 0 && (<><circle cx={28} cy={22} r={12} {...st} /><path d="M22 22 h2 M32 22 h2 M24 28 q4 3 8 0" {...st} /><path d="M10 40 l6 -4 M46 40 l-6 -4 M28 44 v6" {...st} /></>)}
          {k === 1 && (<><path d="M8 40 q20 -30 40 0" {...st} /><circle cx={20} cy={30} r={3} fill={NO} /><circle cx={30} cy={26} r={3} fill={NO} /><circle cx={38} cy={32} r={3} fill={NO} /><circle cx={26} cy={36} r={2} fill={NO} /></>)}
          {k === 2 && (<><path d="M28 8 V24 M28 24 q-6 -4 -12 4 q-8 10 -6 20 q4 4 12 -2 q6 -6 6 -18 M28 24 q6 -4 12 4 q8 10 6 20 q-4 4 -12 -2 q-6 -6 -6 -18" {...st} /></>)}
        </svg>
      </div>
      <div>
        <div style={{ fontSize: 38, fontWeight: 900 }}>{N(title)}</div>
        <div style={{ fontSize: 24, fontWeight: 600, color: MUTE }}>{N(sub)}</div>
      </div>
    </div>
  );
};
const HealthCard = () => (
  <Card a={21.52} b={34.62} h={600} tag="Efir moylari ta'siri">
    {(t) => {
      const r = (x: number) => s(x) - s(21.52);
      return (
        <div style={{ position: "absolute", left: 40, right: 40, top: 90, display: "flex", flexDirection: "column", gap: 16 }}>
          <Effect t={t} at={r(24.8)} k={0} title="Allergiya" sub="aksirish, ko'z yoshlanishi" />
          <Effect t={t} at={r(25.4)} k={1} title="Teri kasalliklari" sub="dermatologik muammolar" />
          <Effect t={t} at={r(31.3)} k={2} title="Astma xuruji" sub="astmasi bor odamlarda qo'zg'atishi mumkin" />
        </div>
      );
    }}
  </Card>
);

// ── 4. advice: moderation ───────────────────────────────────────────────────
const AdviceCard = () => (
  <Card a={34.66} b={46.0} h={600} tag="Maslahat">
    {(t) => {
      const r = (x: number) => s(x) - s(34.66);
      const ok = pop(t, r(36.6));
      const bad = pop(t, r(40.9));
      const last = interpolate(t, [r(44.0), r(44.5)], [0, 1], { ...clamp, easing: EASE });
      return (
        <>
          <div style={{ position: "absolute", left: 44, right: 40, top: 84, fontSize: 44, fontWeight: 900 }}>
            {N("Atirni ")}
            <span style={{ color: BLUE }}>{N("me'yorida")}</span>
            {N(" ishlating")}
          </div>
          <div style={{ position: "absolute", left: 40, right: 40, top: 170, display: "flex", gap: 20 }}>
            {[
              [ok, "Me'yorida", OK, 8, 200],
              [bad, "Atirga cho'milmang", NO, 60, 420],
            ].map(([p, label, col, n, reach], i) => (
              <div key={i} style={{ flex: 1, height: 300, borderRadius: 22, background: i ? "#fff4f4" : "#effaf5", border: `2px solid ${col}55`, position: "relative", overflow: "hidden", transform: `scale(${p as number})`, opacity: Math.min(1, (p as number) * 2) }}>
                <svg width={470} height={300} style={{ position: "absolute", left: 0, top: 0 }}>
                  <Mist t={t} at={i ? r(40.9) : r(36.6)} x={170} y={120} n={n as number} reach={reach as number} spread={i ? 1.6 : 0.5} />
                  <Bottle x={110} y={230} sc={0.85} />
                </svg>
                <div style={{ position: "absolute", left: 0, right: 0, bottom: 16, textAlign: "center", fontSize: 30, fontWeight: 900, color: col as string }}>
                  {i ? "✕ " : "✓ "}
                  {N(label as string)}
                </div>
              </div>
            ))}
          </div>
          <div style={{ position: "absolute", left: 44, right: 40, top: 500, display: "flex", alignItems: "center", gap: 14, fontSize: 34, fontWeight: 800, opacity: last, transform: `translateY(${(1 - last) * 20}px)` }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: BLUE }} />
            {N("Atrofdagilarni o'ylang")}
          </div>
        </>
      );
    }}
  </Card>
);

// ── plate ────────────────────────────────────────────────────────────────────
const Plate = () => {
  const f = useCurrentFrame();
  const bw = interpolate(f, [s(HOOK) - 3, s(HOOK) + 3], [1, 0], clamp);
  const z = f < s(HOOK) ? interpolate(f, [0, s(HOOK)], [1.1, 1.03], clamp) : interpolate(f, [s(HOOK), ATIR59_DURATION], [1.0, 1.04], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 520px", filter: bw > 0 ? `grayscale(${bw}) contrast(${1 + 0.15 * bw})` : undefined }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};
const HookFx = () => {
  const f = useCurrentFrame();
  if (f > s(HOOK) + 8) return null;
  const bw = interpolate(f, [s(HOOK) - 3, s(HOOK) + 3], [1, 0], clamp);
  const flash = interpolate(f, [s(HOOK) - 1, s(HOOK) + 1, s(HOOK) + 8], [0, 0.5, 0], clamp);
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.7))", opacity: bw }} />
      <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.8), rgba(0,0,0,0) 48%)", opacity: bw }} />
      <AbsoluteFill style={{ background: "white", opacity: flash }} />
    </>
  );
};

const CH: [number, number, string][] = [
  [46.1, 48.0, "Videomiz foydali bo'lgan bo'lsa,"],
  [48.0, 50.9, "atirga cho'milib olay degan o'rtoqlaringizga jo'nating."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

export const Atir59: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <HookFx />
    <Hook />
    <AroundCard />
    <FakeCard />
    <HealthCard />
    <AdviceCard />
    <DoskaSub dur={ATIR59_DURATION} top={1360} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);
