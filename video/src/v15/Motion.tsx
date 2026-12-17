import React from "react";
import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { BEBAS } from "../v10/Scene";
import { at, LOW, M } from "./timeline";

/* Construction look: dark concrete cards, construction-yellow accents, hazard stripes, bold condensed type. */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EO = Easing.bezier(0.2, 0.9, 0.2, 1);
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: EO });
const sp = (f: number, d = 0, damping = 13, stiffness = 190) => spring({ frame: f - d, fps: 30, config: { damping, stiffness, mass: 0.7 } });
const io = (f: number, dur: number, inn = 6, out = 7) => Math.min(k(f, 0, inn), 1 - interpolate(f, [dur - out, dur], [0, 1], cl));
const rel = (sec: number, base: { from: number }) => at(sec) - base.from;

const Y = "#FFC83D";
const INK = "#15171A";
const CONCRETE = "linear-gradient(160deg, rgba(44,47,52,0.94), rgba(24,26,30,0.92))";
const GREEN = "#3DDC84";

const card: React.CSSProperties = {
  position: "relative",
  background: CONCRETE,
  border: "1.5px solid rgba(255,255,255,0.14)",
  borderRadius: 18,
  boxShadow: "0 26px 60px rgba(0,0,0,0.45)",
  overflow: "hidden",
};
const T: React.FC<{ s: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, w = 700, c = "white", children, style }) => (
  <span style={{ fontFamily: INTER, fontWeight: w, fontSize: s, color: c, lineHeight: 1.12, letterSpacing: -s * 0.01, ...style }}>{children}</span>
);
const Head: React.FC<{ s?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s = 84, c = "white", children, style }) => (
  <span style={{ fontFamily: BEBAS, fontSize: s, lineHeight: 0.95, letterSpacing: 2, color: c, ...style }}>{children}</span>
);
/** yellow/black hazard stripe band (moves) */
const Stripe: React.FC<{ f: number; h?: number; w?: number | string }> = ({ f, h = 14, w = "100%" }) => (
  <div style={{ width: w, height: h, backgroundImage: `repeating-linear-gradient(-45deg, ${Y} 0 18px, ${INK} 18px 36px)`, backgroundPosition: `${f * 2}px 0`, backgroundSize: "51px 51px" }} />
);
const Icon: React.FC<{ size: number; c?: string; w?: number; children: React.ReactNode }> = ({ size, c = Y, w = 2, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const Drawn: React.FC<{ d: string; p: number; c?: string; w?: number; len?: number }> = ({ d, p, c = Y, w = 3, len = 600 }) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - p)} />
);

/* ───────── 1. Hook: a land plot → "what to consider before building?" ───────── */
export const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 3, 8);
  const s = sp(f, -2, 14);
  const plot = interpolate(f, [2, 22], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const pin = sp(f, 16, 9);
  const q = rel(0.92, M.hook);
  const qs = sp(f, q, 12);
  const house = interpolate(f, [q + 6, q + 40], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ ...card, width: 900, transform: `translateY(${(1 - s) * 120}px) scale(${0.9 + 0.1 * s})` }}>
        <Stripe f={f} />
        <div style={{ display: "flex", alignItems: "center", padding: "26px 34px", gap: 30 }}>
          <svg width={300} height={250} viewBox="0 0 120 100">
            {/* plot */}
            <Drawn p={plot} d="M10 70 L60 50 L112 66 L62 92 Z" len={260} w={2.4} />
            <g opacity={k(f, 14, 22)}>
              <path d="M10 70 L60 50 L112 66 L62 92 Z" fill="rgba(255,200,61,0.12)" />
            </g>
            {/* the house rises on the plot after the question */}
            <Drawn p={house} d="M40 74 V50 L61 36 L82 50 V74 M54 74 V62 H66 V74" c="white" w={2.4} len={200} />
            {/* pin */}
            <g transform={`translate(96 ${30 - (1 - pin) * 30}) scale(${pin})`} opacity={Math.min(1, pin * 2)}>
              <path d="M0 22 C-9 10 -9 0 0 0 C9 0 9 10 0 22 Z" fill={Y} transform="translate(0 -6)" />
              <circle cx={0} cy={-1} r={3} fill={INK} />
            </g>
          </svg>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <Head s={96} c={Y} style={{ opacity: k(f, 4, 12) }}>{N("YER SOTIB OLDINGIZMI?")}</Head>
            <div style={{ opacity: Math.min(1, qs * 1.5), transform: `translateY(${(1 - qs) * 24}px)` }}>
              <T s={38} w={600} c="rgba(255,255,255,0.9)">{N("Uy qurishdan oldin nimalarni hisobga olish kerak?")}</T>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────── 2. "Lekin bu hali hammasi emas" — hazard banner ───────── */
export const Emas: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 2, 6);
  const s = sp(f, 0, 10, 260);
  return (
    <div style={{ position: "absolute", top: LOW + 40, left: -40, right: -40, opacity: p, transform: `rotate(-4deg) scaleX(${0.6 + 0.4 * Math.min(1, s)})` }}>
      <Stripe f={f * 2} h={22} />
      <div style={{ background: Y, padding: "16px 0 8px", textAlign: "center" }}>
        <Head s={130} c={INK}>{N("HALI HAMMASI EMAS!")}</Head>
      </div>
      <Stripe f={-f * 2} h={22} />
    </div>
  );
};

/* ───────── 3. Family size + future needs ───────── */
const Person: React.FC<{ s: number; kid?: boolean; ghost?: boolean }> = ({ s, kid, ghost }) => {
  const h = kid ? 92 : 126;
  return (
    <svg width={kid ? 60 : 78} height={h} viewBox="0 0 30 48" style={{ transform: `translateY(${(1 - s) * 50}px) scale(${s})`, transformOrigin: "50% 100%", opacity: Math.min(1, s * 1.5) }}>
      <circle cx={15} cy={8} r={7} fill={ghost ? "none" : Y} stroke={Y} strokeWidth={ghost ? 1.6 : 0} strokeDasharray={ghost ? "3 2" : undefined} />
      <path d="M2 48 V28 C2 20 8 17 15 17 C22 17 28 20 28 28 V48 Z" fill={ghost ? "none" : "white"} stroke={ghost ? "white" : "none"} strokeWidth={1.6} strokeDasharray={ghost ? "3 2" : undefined} />
    </svg>
  );
};
export const Oila: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur);
  const s = sp(f, 0, 14);
  const people = [
    { at: 6, kid: false },
    { at: 11, kid: false },
    { at: 16, kid: true },
    { at: 21, kid: true },
  ];
  const fut = rel(11.0, M.oila);
  const need = rel(11.66, M.oila);
  const count = people.filter((x) => f >= x.at).length + (f >= fut + 4 ? 1 : 0);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ ...card, width: 900, transform: `translateY(${(1 - s) * 110}px)` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "24px 34px 0" }}>
          <Head s={62} c={Y}>{N("OILANGIZ")}</Head>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <Head s={92}>{count}</Head>
            <T s={30} w={600} c="rgba(255,255,255,0.7)">{N("kishi")}</T>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 22, padding: "14px 34px 18px", height: 150 }}>
          {people.map((x, i) => <Person key={i} s={sp(f, x.at, 11)} kid={x.kid} />)}
          <div style={{ width: 2, height: 110, background: "rgba(255,255,255,0.25)", margin: "0 10px", opacity: k(f, fut - 4, fut + 4) }} />
          <Person s={sp(f, fut, 11)} kid ghost />
          <div style={{ marginLeft: 8, opacity: k(f, fut, fut + 8) }}>
            <T s={34} w={700} c={Y}>{N("+ kelajak")}</T>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "16px 34px 22px", borderTop: "1px solid rgba(255,255,255,0.12)", opacity: k(f, need, need + 8) }}>
          <Icon size={40} c={GREEN} w={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>
          <T s={38} w={700}>{N("Ehtiyojlar inobatga olinadi")}</T>
        </div>
        <Stripe f={f} h={10} />
      </div>
    </div>
  );
};

/* ───────── 4. Engineering systems: electricity, sewage, heating ───────── */
export const Tizim: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur);
  const s = sp(f, 0, 14);
  const items = [
    { t: "Elektr", at: rel(18.46, M.tizim), icon: <path d="M13 2 4 14h7l-1 8 9-12h-7z" /> },
    { t: "Kanalizatsiya", at: rel(19.24, M.tizim), icon: <><path d="M4 6h8a4 4 0 0 1 4 4v10" /><path d="M2 4v4M20 20h-8" /><circle cx="16" cy="20" r="0.5" /></> },
    { t: "Isitish", at: rel(20.08, M.tizim), icon: <><path d="M12 3c2 3 5 5 5 9a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-8z" /></> },
  ];
  const stamp = rel(21.68, M.tizim);
  const st = sp(f, stamp, 9, 240);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ ...card, width: 900, padding: "22px 30px 28px", boxSizing: "border-box", transform: `translateY(${(1 - s) * 110}px)` }}>
        <Head s={52} c="rgba(255,255,255,0.75)">{N("QURISHDAN AVVAL")}</Head>
        <div style={{ display: "flex", gap: 18, marginTop: 16 }}>
          {items.map((it) => {
            const q = sp(f, it.at, 11);
            const on = k(f, it.at, it.at + 6);
            return (
              <div key={it.t} style={{ flex: 1, height: 230, borderRadius: 14, background: on > 0.5 ? "rgba(255,200,61,0.16)" : "rgba(255,255,255,0.05)", border: `2px solid ${on > 0.5 ? Y : "rgba(255,255,255,0.14)"}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, transform: `scale(${0.92 + 0.08 * q})`, boxShadow: on > 0.5 ? "0 0 40px rgba(255,200,61,0.25)" : "none" }}>
                <div style={{ filter: on > 0.5 ? "drop-shadow(0 0 12px rgba(255,200,61,0.8))" : undefined, opacity: 0.35 + 0.65 * on }}>
                  <Icon size={84} c={on > 0.5 ? Y : "white"} w={1.8}>{it.icon}</Icon>
                </div>
                <T s={it.t.length > 9 ? 30 : 36} w={700} c={on > 0.5 ? "white" : "rgba(255,255,255,0.55)"}>{N(it.t)}</T>
              </div>
            );
          })}
        </div>
        {/* stamp */}
        <div style={{ position: "absolute", right: 30, top: 14, opacity: Math.min(1, st * 1.5), transform: `rotate(-8deg) scale(${2 - st})` }}>
          <div style={{ border: `4px solid ${GREEN}`, borderRadius: 10, padding: "6px 16px" }}>
            <Head s={44} c={GREEN}>{N("LOYIHADA ✓")}</Head>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────── 5. The house project gets officially documented ───────── */
export const Hujjat: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur);
  const s = sp(f, 0, 14);
  const lines = interpolate(f, [6, 36], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const stamp = rel(26.9, M.hujjat);
  const st = sp(f, stamp, 9, 260);
  const shake = f >= stamp && f < stamp + 6 ? Math.sin((f - stamp) * 3) * (6 - (f - stamp)) : 0;
  return (
    <div style={{ position: "absolute", top: LOW - 10, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ position: "relative", width: 640, height: 560, transform: `translateY(${(1 - s) * 140}px) rotate(${-3 + 3 * s}deg) translateX(${shake}px)` }}>
        {/* paper */}
        <div style={{ position: "absolute", inset: 0, background: "#F4F1EA", borderRadius: 14, boxShadow: "0 30px 70px rgba(0,0,0,0.5)", padding: "30px 38px", boxSizing: "border-box", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Head s={50} c={INK}>{N("UY LOYIHASI")}</Head>
            <div style={{ width: 70, height: 10, background: Y }} />
          </div>
          <svg width={564} height={250} viewBox="0 0 120 54" style={{ marginTop: 14 }}>
            <Drawn p={lines} d="M4 4h112v46H4z" c={INK} w={1.2} len={330} />
            <Drawn p={lines} d="M50 4v24M50 36v14M4 26h30M70 26h46M86 4v22" c={INK} w={0.7} len={200} />
            <Drawn p={lines} d="M34 26a8 8 0 0 1 8 8" c="#B8860B" w={0.6} len={20} />
          </svg>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ height: 12, borderRadius: 6, background: "rgba(21,23,26,0.14)", marginTop: 16, width: `${(i === 2 ? 55 : 92) * k(f, 20 + i * 5, 34 + i * 5)}%` }} />
          ))}
        </div>
        {/* stamp */}
        <div style={{ position: "absolute", right: 34, bottom: 46, opacity: Math.min(1, st * 1.5), transform: `rotate(-12deg) scale(${2.2 - 1.2 * st})` }}>
          <div style={{ border: `5px solid #1F8F4E`, borderRadius: 12, padding: "8px 20px", background: "rgba(61,220,132,0.08)" }}>
            <Head s={56} c="#1F8F4E">{N("RASMIYLASHTIRILDI")}</Head>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────── 6. Subscribe ───────── */
export const Obuna: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 6, 10);
  const s = sp(f, 0, 14);
  const click = rel(29.86, M.obuna);
  const press = interpolate(f, [click - 3, click, click + 6], [1, 0.92, 1], cl);
  const done = f >= click;
  const hand = k(f, click - 14, click - 2);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ ...card, width: 860, padding: "26px 34px 30px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", gap: 18, transform: `translateY(${(1 - s) * 110}px)` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Icon size={46} w={2}><path d="M3 11 12 4l9 7M5 10v10h14V10" /><path d="M10 20v-6h4v6" /></Icon>
          <T s={38} w={700}>{N("Foydali bo‘ldimi?")}</T>
        </div>
        <div style={{ padding: "22px 50px", borderRadius: 999, background: done ? "rgba(255,255,255,0.14)" : Y, border: done ? "2px solid rgba(255,255,255,0.4)" : "2px solid transparent", display: "flex", alignItems: "center", gap: 14, transform: `scale(${press})`, boxShadow: done ? "none" : "0 0 40px rgba(255,200,61,0.45)" }}>
          {done && <Icon size={40} c={GREEN} w={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>}
          <T s={46} w={800} c={done ? "white" : INK}>{N(done ? "Obuna bo‘ldingiz" : "Obuna bo‘lish")}</T>
        </div>
        <Stripe f={f} h={10} w={300} />
      </div>
      {/* finger tap */}
      <div style={{ position: "absolute", left: 690, top: 150, width: 66, height: 66, borderRadius: 33, background: "rgba(255,255,255,0.6)", border: "2px solid white", opacity: hand * (1 - k(f, click + 8, click + 16)), transform: `translate(${(1 - hand) * 120}px, ${(1 - hand) * 140}px) scale(${done && f < click + 5 ? 0.8 : 1})` }} />
    </div>
  );
};
