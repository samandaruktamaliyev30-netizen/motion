import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { Ico } from "../v8/Motion";
import { LOW, SEAM } from "./timeline";

/* "Tadbirkorlardagi bir xil xatolik" — expressive motion, each idea its own visual.
   Strong dark text shadow throughout (white shirt behind). */
const BLUE = "#0A84FF";
const RED = "#FF3B30";
const CYAN = "#00E5FF";
const GOLD = "#FFC93C";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SH = "0 2px 4px rgba(0,0,0,0.85), 0 6px 22px rgba(0,0,0,0.7)";
const TT = (size: number, weight = 800): React.CSSProperties => ({ fontFamily: INTER, fontSize: size, fontWeight: weight, color: "white", textShadow: SH, whiteSpace: "nowrap", letterSpacing: -0.5 });

const Fade: React.FC<{ dur: number; children: React.ReactNode; top?: number; gap?: number }> = ({ dur, children, top = LOW - 60, gap = 14 }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap, opacity: 1 - out, filter: `drop-shadow(0 3px 5px rgba(0,0,0,0.75)) blur(${out * 10}px)`, transform: `scale(${1 - out * 0.05})` }}>{children}</div>;
};

/* ---------- title (new style for this video): GLITCH — RGB split, slice displacement, scanlines,
   a warning sign; exits like a TV switching off ---------- */
const Glitch: React.FC<{ text: string; size: number; color: string; f: number; amt: number; seed: string }> = ({ text, size, color, f, amt, seed }) => {
  const j = (k: string, s = 1) => (random(`${seed}${k}${Math.floor(f / 2)}`) - 0.5) * 2 * s * amt;
  const base: React.CSSProperties = { fontFamily: BEBAS, fontSize: size, lineHeight: 0.92, letterSpacing: 3, whiteSpace: "nowrap" };
  const bands = [0, 1, 2, 3];
  return (
    <div style={{ position: "relative" }}>
      <div style={{ ...base, color: CYAN, position: "absolute", left: j("cx", 10) - 4 * amt, top: j("cy", 3), opacity: 0.8 * Math.min(1, amt * 2), mixBlendMode: "screen" }}>{text}</div>
      <div style={{ ...base, color: RED, position: "absolute", left: j("rx", 10) + 4 * amt, top: j("ry", 3), opacity: 0.8 * Math.min(1, amt * 2), mixBlendMode: "screen" }}>{text}</div>
      {bands.map((b) => (
        <div key={b} style={{ ...base, color, position: b === 0 ? "relative" : "absolute", left: b === 0 ? 0 : j(`b${b}`, 26), top: 0, clipPath: `inset(${b * 25}% 0 ${100 - (b + 1) * 25}% 0)`, textShadow: "0 6px 26px rgba(0,0,0,0.6)" }}>{text}</div>
      ))}
    </div>
  );
};
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const burst = (a: number, b: number) => interpolate(f, [a, a + 2, b], [0, 1, 0], clamp);
  const amt = Math.max(burst(0, 14), burst(30, 38), burst(dur - 12, dur - 6) * 1.4, 0.06);
  const inn = spring({ frame: f, fps, config: { damping: 14, stiffness: 160 } });
  const off = interpolate(f, [dur - 7, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) }); // TV-off
  const warn = spring({ frame: f - 10, fps, config: { damping: 8, stiffness: 240 } });
  const blink = Math.floor(f / 6) % 2 === 0 ? 1 : 0.55;
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: LOW - 170, bottom: 0, background: "linear-gradient(180deg, transparent, rgba(3,4,8,0.6) 30%, rgba(3,4,8,0.75))", opacity: Math.min(inn, off + 0.2) }} />
      <div style={{ position: "absolute", top: LOW - 110, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scaleY(${off}) scaleX(${0.6 + off * 0.4})`, opacity: off > 0.02 ? 1 : 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6, transform: `scale(${f >= 10 ? warn : 0})` }}>
          <svg width={64} height={64} viewBox="0 0 24 24" style={{ opacity: blink, filter: `drop-shadow(0 0 10px ${RED})` }}>
            <path d="M12 2.5L22.5 21h-21z" fill={RED} />
            <path d="M12 9v5.5" stroke="white" strokeWidth={2.4} strokeLinecap="round" />
            <circle cx="12" cy="17.6" r="1.4" fill="white" />
          </svg>
          <span style={{ fontFamily: "monospace", fontSize: 30, fontWeight: 700, color: RED, letterSpacing: 4, textShadow: SH }}>ERROR</span>
        </div>
        <div style={{ opacity: Math.min(1, inn * 1.5), transform: `translateY(${(1 - inn) * 30}px)` }}>
          <Glitch text="TADBIRKORLARDAGI" size={118} color="white" f={f} amt={amt} seed="a" />
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 22, marginTop: 4, opacity: Math.min(1, inn * 1.5) }}>
          <Glitch text="BIR XIL" size={150} color="white" f={f + 7} amt={amt} seed="b" />
          <Glitch text="XATOLIK" size={150} color={RED} f={f + 13} amt={amt * 1.3} seed="c" />
        </div>
      </div>
      {/* scanlines */}
      <div style={{ position: "absolute", left: 0, right: 0, top: LOW - 170, bottom: 0, background: "repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, rgba(255,255,255,0.05) 2px, transparent 2px, transparent 5px)", opacity: Math.min(1, amt * 3) * off, pointerEvents: "none" }} />
    </>
  );
};

/* ---------- "Nega?" ---------- */
export const Nega: React.FC<{ dur: number; qAt: number }> = ({ dur, qAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 12, stiffness: 200 } });
  const q = f < qAt ? 0 : spring({ frame: f - qAt, fps, config: { damping: 8, stiffness: 260 } });
  return (
    <Fade dur={dur} top={LOW - 40}>
      <div style={{ ...TT(46, 700), opacity: a }}>{N("…rivojlantirish ancha qiyin.")}</div>
      <div style={{ fontFamily: BEBAS, fontSize: 200, lineHeight: 0.9, color: GOLD, textShadow: SH, transform: `scale(${f < qAt ? 0 : 1.6 - q * 0.6}) rotate(${(1 - q) * -8}deg)`, opacity: Math.min(1, q * 1.5) }}>NEGA?</div>
    </Fade>
  );
};

/* ---------- "ko'pchilik tadbirkorlar bir xil xatoga yo'l qo'yadi": a crowd, the same ✗ on everyone ---------- */
export const Same: React.FC<{ dur: number; xAt: number }> = ({ dur, xAt }) => {
  const f = useCurrentFrame();
  const n = 18;
  return (
    <Fade dur={dur} top={LOW - 110} gap={10}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 120px)", gap: 10 }}>
        {Array.from({ length: n }).map((_, i) => {
          const on = interpolate(f, [i * 0.8, i * 0.8 + 8], [0, 1], { ...clamp, easing: EASE });
          const x = interpolate(f, [xAt + (i % 6) * 0.6, xAt + (i % 6) * 0.6 + 6], [0, 1], clamp);
          return (
            <div key={i} style={{ position: "relative", height: 118, display: "flex", alignItems: "center", justifyContent: "center", opacity: on, transform: `scale(${0.6 + on * 0.4})` }}>
              <Ico size={92} w={1.4}><circle cx="12" cy="8" r="3.8" /><path d="M5 20.5c0-3.9 3.1-7 7-7s7 3.1 7 7" /></Ico>
              <svg width={60} height={60} viewBox="0 0 24 24" style={{ position: "absolute", right: 6, top: 4, transform: `scale(${x})` }}>
                <circle cx="12" cy="12" r="11" fill={RED} />
                <path d="M8 8l8 8M16 8l-8 8" stroke="white" strokeWidth={2.6} strokeLinecap="round" />
              </svg>
            </div>
          );
        })}
      </div>
      <div style={{ ...TT(52, 900), opacity: interpolate(f, [xAt, xAt + 8], [0, 1], clamp) }}>
        {N("Ko‘pchilikda — ")}<span style={{ color: RED }}>{N("bir xil xato")}</span>
      </div>
    </Fade>
  );
};

/* ---------- numbered point header: big outlined number sliding in with a light line ---------- */
const Num: React.FC<{ n: string; label: string }> = ({ n, label }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 170 } });
  const fill = interpolate(f, [4, 16], [0, 1], { ...clamp, easing: EASE });
  const line = interpolate(f, [6, 20], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, transform: `translateX(${(1 - s) * -200}px)`, opacity: Math.min(1, s * 1.4) }}>
      <div style={{ position: "relative", fontFamily: BEBAS, fontSize: 170, lineHeight: 0.85 }}>
        <span style={{ color: "transparent", WebkitTextStroke: "3px white" }}>{n}</span>
        <span style={{ position: "absolute", left: 0, top: 0, color: "white", clipPath: `inset(${(1 - fill) * 100}% 0 0 0)`, textShadow: SH }}>{n}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ width: 380 * line, height: 4, background: "white", borderRadius: 2, boxShadow: "0 0 10px rgba(255,255,255,0.7)" }} />
        <span style={{ ...TT(46, 900), whiteSpace: "normal", maxWidth: 560, lineHeight: 1.08 }}>{N(label)}</span>
      </div>
    </div>
  );
};

/* ---------- 1: no unique offer — a row of identical grey shops, a "?" searching for the standout ---------- */
const Shop: React.FC<{ c: string }> = ({ c }) => (
  <svg width={110} height={110} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 9l1.5-5h15L21 9" /><path d="M3 9h18v1.5a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z" /><path d="M5 13v7h14v-7" /><path d="M10 20v-4h4v4" />
  </svg>
);
export const One: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const scan = interpolate(f, [16, 80], [0, 4], clamp);
  return (
    <Fade dur={dur} top={LOW - 90} gap={18}>
      <Num n="01" label="Ajralib turadigan taklif yo‘q" />
      <div style={{ position: "relative", display: "flex", gap: 14 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const on = interpolate(f, [8 + i * 2, 16 + i * 2], [0, 1], { ...clamp, easing: EASE });
          return <div key={i} style={{ opacity: on, transform: `translateY(${(1 - on) * 20}px)`, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))" }}><Shop c="rgba(255,255,255,0.75)" /></div>;
        })}
        <div style={{ position: "absolute", top: -54, left: 30 + scan * 124, width: 60, height: 60, borderRadius: 30, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", opacity: f > 16 ? 1 : 0, boxShadow: "0 6px 16px rgba(0,0,0,0.45)" }}>
          <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 40, color: "#111" }}>?</span>
        </div>
      </div>
    </Fade>
  );
};

/* ---------- 2: only discounts & cheap prices — swinging −50% tag, price falling ---------- */
export const Two: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tag = spring({ frame: f - 8, fps, config: { damping: 6, stiffness: 120 } });
  const swing = Math.sin(f * 0.18) * 8 * Math.max(0, 1 - f / 120);
  const price = Math.round(interpolate(f, [14, 60], [100, 30], { ...clamp, easing: Easing.out(Easing.cubic) }));
  return (
    <Fade dur={dur} top={LOW - 90} gap={18}>
      <Num n="02" label="Faqat chegirma va arzon narx" />
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ transformOrigin: "50% 0%", transform: `rotate(${(1 - tag) * -40 + swing}deg) scale(${f < 8 ? 0 : 0.6 + tag * 0.4})` }}>
          <div style={{ width: 2, height: 30, background: "white", margin: "0 auto" }} />
          <div style={{ position: "relative", padding: "18px 34px 18px 46px", background: RED, borderRadius: "14px 14px 14px 14px", clipPath: "polygon(18% 0, 100% 0, 100% 100%, 18% 100%, 0 50%)", boxShadow: "0 12px 26px rgba(0,0,0,0.45)" }}>
            <span style={{ fontFamily: BEBAS, fontSize: 110, color: "white", lineHeight: 0.9 }}>−50%</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
          <span style={{ ...TT(36, 700), opacity: 0.85, textDecoration: "line-through" }}>100 000</span>
          <span style={{ fontFamily: BEBAS, fontSize: 120, lineHeight: 0.9, color: price < 50 ? RED : "white", textShadow: SH }}>{price} 000</span>
          <span style={{ ...TT(30, 700), opacity: 0.85 }}>{N("so‘m → foyda ham tushadi")}</span>
        </div>
      </div>
    </Fade>
  );
};

/* ---------- 3: no customer base — dusty database, a broken "come back" loop ---------- */
export const Three: React.FC<{ dur: number; loopAt: number }> = ({ dur, loopAt }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [loopAt, loopAt + 24], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const crack = interpolate(f, [loopAt + 26, loopAt + 34], [0, 1], { ...clamp, easing: EASE });
  return (
    <Fade dur={dur} top={LOW - 90} gap={18}>
      <Num n="03" label="Mijozlar bazasi bilan ishlamaydi" />
      <div style={{ position: "relative", width: 640, height: 240 }}>
        {/* database */}
        <svg width={170} height={200} viewBox="0 0 24 28" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth={1.2} style={{ position: "absolute", left: 30, top: 20, filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.6))" }}>
          <ellipse cx="12" cy="5" rx="9" ry="3.2" /><path d="M3 5v18c0 1.8 4 3.2 9 3.2s9-1.4 9-3.2V5" /><path d="M3 11c0 1.8 4 3.2 9 3.2s9-1.4 9-3.2" /><path d="M3 17c0 1.8 4 3.2 9 3.2s9-1.4 9-3.2" />
        </svg>
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 40 + random(`d${i}`) * 150, top: 30 + ((f * 0.6 + random(`e${i}`) * 180) % 180), width: 4, height: 4, borderRadius: 2, background: "rgba(220,220,220,0.6)" }} />
        ))}
        {/* loop: shop → customer → back (breaks) */}
        <svg width={420} height={220} viewBox="0 0 420 220" style={{ position: "absolute", left: 220, top: 10 }}>
          <path d="M60 110 C 60 20, 360 20, 360 110" fill="none" stroke="white" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.min(1, draw * 2)} />
          <path d="M360 110 C 360 200, 230 205, 200 196" fill="none" stroke="white" strokeWidth={6} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - Math.max(0, draw * 2 - 1)} />
          <g opacity={crack} transform="translate(180 196)">
            <circle r="22" fill={RED} />
            <path d="M-9 -9l18 18M9 -9l-18 18" stroke="white" strokeWidth={4} strokeLinecap="round" />
          </g>
        </svg>
        <div style={{ position: "absolute", left: 250, top: 95 }}><Ico size={70} w={1.6}><circle cx="12" cy="8" r="3.8" /><path d="M5 20.5c0-3.9 3.1-7 7-7s7 3.1 7 7" /></Ico></div>
        <div style={{ position: "absolute", left: 545, top: 95 }}><Shop c="white" /></div>
        <div style={{ position: "absolute", left: 260, bottom: -8, ...TT(32, 800), opacity: crack }}>{N("qayta kelish yo‘q")}</div>
      </div>
    </Fade>
  );
};

/* ---------- over the split: sales line drops to zero when the owner is away ---------- */
export const Sales: React.FC<{ dur: number; dropAt: number }> = ({ dur, dropAt }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [8, dropAt + 20], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const zero = interpolate(f, [dropAt + 18, dropAt + 26], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [dur - 7, dur], [0, 1], clamp);
  const path = "M20 160 L110 120 L190 140 L270 80 L330 100 L380 300 L560 300";
  return (
    <div style={{ position: "absolute", top: SEAM + 90, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: 1 - out }}>
      <div style={{ ...TT(46, 900) }}>{N("Egasi yo‘q → savdo to‘xtaydi")}</div>
      <div style={{ position: "relative", width: 600, height: 340, borderRadius: 26, background: "rgba(8,10,16,0.55)", border: "1.5px solid rgba(255,255,255,0.25)", backdropFilter: "blur(10px)" }}>
        <svg width={600} height={340} style={{ position: "absolute", inset: 0 }}>
          <line x1={20} y1={300} x2={580} y2={300} stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
          <path d={path} fill="none" stroke={RED} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} style={{ filter: `drop-shadow(0 0 10px ${RED})` }} />
        </svg>
        <div style={{ position: "absolute", right: 24, bottom: 54, fontFamily: BEBAS, fontSize: 96, color: RED, textShadow: SH, opacity: zero, transform: `scale(${0.6 + zero * 0.4})` }}>0</div>
      </div>
    </div>
  );
};

/* ---------- "muammo savdoda emas — tizimsiz boshqaruvda": kinetic + gears ---------- */
const Gear: React.FC<{ size: number; rot: number; color: string }> = ({ size, rot, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.3} style={{ transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))" }}>
    <circle cx="12" cy="12" r="3.2" />
    <path d="M12 1.8v3M12 19.2v3M1.8 12h3M19.2 12h3M4.8 4.8l2.1 2.1M17.1 17.1l2.1 2.1M4.8 19.2l2.1-2.1M17.1 6.9l2.1-2.1" />
    <circle cx="12" cy="12" r="7" />
  </svg>
);
export const System: React.FC<{ dur: number; b: number }> = ({ dur, b }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 12, stiffness: 200 } });
  const s2 = f < b ? 0 : spring({ frame: f - b, fps, config: { damping: 10, stiffness: 220 } });
  const strike = interpolate(f, [b - 10, b - 2], [0, 1], { ...clamp, easing: EASE });
  const stop = f > b + 20 ? Math.sin((f - b) * 0.9) * 3 : (f - b) * 0;
  return (
    <Fade dur={dur} top={LOW - 70} gap={8}>
      <div style={{ position: "relative", ...TT(60, 900), opacity: a }}>
        {N("Muammo savdoda emas")}
        <div style={{ position: "absolute", left: 0, top: "52%", height: 7, width: `${strike * 100}%`, background: RED, borderRadius: 4 }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: Math.min(1, s2 * 1.4), transform: `scale(${0.7 + s2 * 0.3})` }}>
        <Gear size={110} rot={f * 3 + stop * 10} color="white" />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 130, lineHeight: 0.9, color: GOLD, textShadow: SH }}>TIZIMSIZ</span>
          <span style={TT(46, 900)}>{N("boshqaruvda")}</span>
        </div>
        <Gear size={80} rot={-f * 4 - stop * 10} color="rgba(255,255,255,0.8)" />
      </div>
    </Fade>
  );
};

/* ---------- CTA: share + subscribe buttons get tapped ---------- */
export const Cta: React.FC<{ dur: number; subAt: number }> = ({ dur, subAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const btn = (label: string, delay: number, tapAt: number, icon: React.ReactNode, tint: string) => {
    const s = f < delay ? 0 : spring({ frame: f - delay, fps, config: { damping: 13, stiffness: 180 } });
    const press = interpolate(f, [tapAt - 3, tapAt, tapAt + 6], [1, 0.9, 1], clamp);
    const on = f >= tapAt;
    return (
      <div style={{ transform: `scale(${s * press})`, opacity: Math.min(1, s * 1.4) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 34px 14px 14px", borderRadius: 999, background: on ? tint : "rgba(10,14,24,0.6)", border: "1.5px solid rgba(255,255,255,0.4)", boxShadow: "0 12px 28px rgba(0,0,0,0.45)" }}>
          <div style={{ width: 60, height: 60, borderRadius: 30, background: on ? "white" : tint, display: "flex", alignItems: "center", justifyContent: "center" }}>{icon}</div>
          <span style={TT(42, 800)}>{N(label)}</span>
        </div>
      </div>
    );
  };
  return (
    <Fade dur={dur + 12} top={LOW - 40} gap={18}>
      {btn("Yaqinlaringizga yuboring", 0, 30, <Ico size={34} w={2.2}><path d="M21 3L10 14" /><path d="M21 3l-7 18-4-7-7-4z" /></Ico>, BLUE)}
      {btn("Obuna bo‘ling", subAt - 10, subAt + 12, <Ico size={34} w={2.2}><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></Ico>, RED)}
    </Fade>
  );
};
