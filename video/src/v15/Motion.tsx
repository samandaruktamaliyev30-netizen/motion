import React from "react";
import { AbsoluteFill, Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS, CAVEAT } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { LOW } from "./timeline";

/* "Hurmatli ota-onalar" teaser — warm, crisp, parent-friendly motion. Palette: deep navy + warm gold + white. */
const NAVY = "#0B1A33";
const NAVY2 = "#13284D";
const GOLD = "#FFC94D";
const CORAL = "#FF7A59";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SH = "0 2px 4px rgba(0,0,0,0.6), 0 6px 22px rgba(0,0,0,0.45)";
const TT = (size: number, weight = 800): React.CSSProperties => ({ fontFamily: INTER, fontSize: size, fontWeight: weight, color: "white", textShadow: SH, whiteSpace: "nowrap", letterSpacing: -0.5 });
const sp = (f: number, fps: number, d = 0, cfg = { damping: 13, stiffness: 190 }) => (f < d ? 0 : spring({ frame: f - d, fps, config: cfg }));

/** Below-the-chin block that leaves with a quick blur-out. */
const Low: React.FC<{ dur: number; children: React.ReactNode; top?: number; gap?: number }> = ({ dur, children, top = LOW, gap = 14 }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap, opacity: 1 - out, filter: `drop-shadow(0 4px 10px rgba(0,0,0,0.35)) blur(${out * 10}px)`, transform: `scale(${1 - out * 0.06})` }}>
      {children}
    </div>
  );
};

const Sparkle: React.FC<{ x: number; y: number; s: number; t: number; c?: string }> = ({ x, y, s, t, c = GOLD }) => {
  const k = Math.max(0, Math.sin(t * Math.PI));
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" style={{ position: "absolute", left: x - s / 2, top: y - s / 2, transform: `scale(${k}) rotate(${t * 90}deg)`, filter: `drop-shadow(0 0 8px ${c})` }}>
      <path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z" fill={c} />
    </svg>
  );
};

/* ===== TITLE — new style: alphabet blocks. "Hurmatli" handwritten, OTA-ONALAR letters drop in as
   toy blocks one by one (bounce + tilt), a gold ribbon chip "ajoyib yangilik"; blocks flip away to exit. ===== */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const word = "OTA-ONALAR";
  const tints = ["#FFFFFF", "#FFF4D6"];
  const hand = interpolate(f, [2, 14], [0, 1], { ...clamp, easing: EASE });
  const chip = sp(f, fps, 30, { damping: 12, stiffness: 160 });
  const exitStart = dur - 12;
  return (
    <>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(8,14,30,0.55) 66%, rgba(8,14,30,0.65) 100%)", opacity: interpolate(f, [0, 8, dur - 6, dur], [0, 1, 1, 0], clamp) }} />
      <div style={{ position: "absolute", top: LOW - 90, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: CAVEAT, fontSize: 96, fontWeight: 700, color: GOLD, textShadow: SH, clipPath: `inset(-20px ${(1 - hand) * 100}% -20px -20px)`, padding: "0 24px", transform: "rotate(-4deg)", marginBottom: 14, opacity: interpolate(f, [dur - 8, dur - 2], [1, 0], clamp) }}>Hurmatli</div>
        <div style={{ display: "flex", gap: 8 }}>
          {word.split("").map((ch, i) => {
            const d = 6 + i * 2.2;
            const s = sp(f, fps, d, { damping: 9, stiffness: 210 });
            const flip = interpolate(f, [exitStart + i * 0.8, exitStart + i * 0.8 + 7], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
            const tilt = (random(`t${i}`) - 0.5) * 14;
            if (ch === "-") return <div key={i} style={{ width: 26, height: 10, marginTop: 64, borderRadius: 5, background: GOLD, transform: `scaleX(${s * (1 - flip)})` }} />;
            return (
              <div key={i} style={{ width: 84, height: 112, borderRadius: 18, background: `linear-gradient(160deg, ${tints[i % 2]}, #E9E2D0)`, boxShadow: "0 10px 22px rgba(0,0,0,0.35), inset 0 -6px 0 rgba(0,0,0,0.08)", display: "flex", alignItems: "center", justifyContent: "center", transform: `translateY(${(1 - s) * -260}px) rotate(${(1 - s) * tilt * 3 + tilt * 0.25}deg) rotateX(${flip * 90}deg)`, opacity: Math.min(1, s * 3) * (1 - flip) }}>
                <span style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: 1, color: NAVY, marginTop: 8 }}>{ch}</span>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 22, transform: `scale(${chip * (1 - interpolate(f, [dur - 9, dur - 3], [0, 1], clamp))})`, display: "flex", alignItems: "center", gap: 12, padding: "12px 30px", borderRadius: 999, background: `linear-gradient(135deg, ${GOLD}, #FFB020)`, boxShadow: "0 10px 26px rgba(0,0,0,0.35)" }}>
          <svg width={34} height={34} viewBox="0 0 24 24"><path d="M12 0 L14.2 9.8 L24 12 L14.2 14.2 L12 24 L9.8 14.2 L0 12 L9.8 9.8 Z" fill={NAVY} /></svg>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: NAVY }}>{N("sizlarga ajoyib yangilik bor")}</span>
        </div>
      </div>
      {[0, 1, 2, 3].map((i) => (
        <Sparkle key={i} x={200 + i * 230} y={LOW - 100 + (i % 2) * 300} s={46} t={interpolate(f, [26 + i * 5, 50 + i * 5], [0, 1], clamp)} />
      ))}
    </>
  );
};

/* ===== Full-screen slate with a circular wipe in / out (reference style) ===== */
const Wipe: React.FC<{ dur: number; ox?: string; oy?: string; children: React.ReactNode; bg: string }> = ({ dur, ox = "50%", oy = "42%", children, bg }) => {
  const f = useCurrentFrame();
  const inn = interpolate(f, [0, 11], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const out = interpolate(f, [dur - 10, dur], [0, 1], { ...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const rad = 150 * inn * (1 - out);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${rad}% at ${ox} ${oy})`, background: bg }}>
      {children}
    </AbsoluteFill>
  );
};
const Grain: React.FC = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 35%, rgba(255,201,77,0.22), transparent 60%)" }} />
);

/* "Hozircha … tafsilotlarini ma'lum qila olmaymiz" — redacted dossier: lines get blacked out, a stamp slams "HOZIRCHA SIR", padlock clicks. */
export const Secret: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = sp(f, fps, 4, { damping: 15, stiffness: 150 });
  const stamp = sp(f, fps, 50, { damping: 9, stiffness: 260 });
  const lock = interpolate(f, [70, 78], [0, 1], { ...clamp, easing: EASE });
  const shake = f >= 50 && f < 58 ? Math.sin(f * 3) * (58 - f) * 1.4 : 0;
  const lines = [0.92, 0.78, 0.86, 0.6, 0.82];
  return (
    <Wipe dur={dur} bg={`linear-gradient(180deg, ${NAVY2}, ${NAVY})`}>
      <Grain />
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, transform: `translateX(${shake}px) scale(1.12)` }}>
        <div style={{ ...TT(54, 800), opacity: card, transform: `translateY(${(1 - card) * 30}px)` }}>{N("Yangilik tafsilotlari:")}</div>
        <div style={{ position: "relative", width: 820, padding: "54px 60px", borderRadius: 34, background: "#FBF7EE", boxShadow: "0 30px 60px rgba(0,0,0,0.45)", transform: `translateY(${(1 - card) * 160}px) rotate(${(1 - card) * -6 - 1.5}deg)`, opacity: Math.min(1, card * 2) }}>
          <div style={{ fontFamily: BEBAS, fontSize: 64, color: NAVY, letterSpacing: 2, marginBottom: 26 }}>23.12 · {N("YANGILIK")}</div>
          {lines.map((w, i) => {
            const bar = interpolate(f, [16 + i * 5, 26 + i * 5], [0, 1], { ...clamp, easing: EASE });
            return (
              <div key={i} style={{ position: "relative", height: 34, width: `${w * 100}%`, marginBottom: 22, borderRadius: 6, background: "rgba(11,26,51,0.12)" }}>
                <div style={{ position: "absolute", inset: 0, width: `${bar * 100}%`, borderRadius: 6, background: NAVY }} />
              </div>
            );
          })}
          {/* stamp */}
          <div style={{ position: "absolute", right: -30, bottom: 50, transform: `rotate(-12deg) scale(${f < 50 ? 0 : 2.2 - stamp * 1.2})`, opacity: Math.min(1, stamp * 2), padding: "14px 26px", border: `7px solid ${CORAL}`, borderRadius: 16, background: "rgba(255,255,255,0.4)" }}>
            <div style={{ fontFamily: BEBAS, fontSize: 92, lineHeight: 0.9, color: CORAL, letterSpacing: 3 }}>{N("HOZIRCHA SIR")}</div>
          </div>
        </div>
        {/* padlock */}
        <svg width={150} height={170} viewBox="0 0 24 27" style={{ marginTop: 18, opacity: interpolate(f, [56, 64], [0, 1], clamp), transform: `scale(${0.8 + lock * 0.2})`, filter: `drop-shadow(0 0 ${lock * 24}px ${GOLD})` }}>
          <path d={`M6 ${12 - 0 + (1 - lock) * -3}V8a6 6 0 0 1 12 0v${4 + (1 - lock) * 3}`} fill="none" stroke={GOLD} strokeWidth={2.4} strokeLinecap="round" />
          <rect x="3" y="12" width="18" height="13" rx="3" fill={GOLD} />
          <circle cx="12" cy="17.6" r="1.8" fill={NAVY} />
          <path d="M12 18.5v3" stroke={NAVY} strokeWidth={1.8} strokeLinecap="round" />
        </svg>
        <div style={{ ...TT(46, 700), opacity: interpolate(f, [72, 82], [0, 1], clamp), color: "rgba(255,255,255,0.9)" }}>{N("…lekin juda yaqinda ochiladi")}</div>
      </div>
    </Wipe>
  );
};

/* "ushbu yangilik sizga albatta ma'qul bo'ladi" — a gift box shakes, the lid pops, light + sparkles leak out. */
export const Gift: React.FC<{ dur: number; popAt: number }> = ({ dur, popAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = sp(f, fps, 0, { damping: 11, stiffness: 200 });
  const wobble = f < popAt ? Math.sin(f * 1.3) * 6 * Math.min(1, f / 10) : 0;
  const lid = f < popAt ? 0 : spring({ frame: f - popAt, fps, config: { damping: 7, stiffness: 180 } });
  const rays = interpolate(f, [popAt, popAt + 14], [0, 1], { ...clamp, easing: EASE });
  const chip = sp(f, fps, popAt + 6);
  return (
    <Low dur={dur} top={LOW - 30} gap={10}>
      <div style={{ position: "relative", width: 320, height: 300, marginBottom: 10, transform: `scale(${inn * 1.15}) rotate(${wobble}deg)` }}>
        <div style={{ position: "absolute", left: "50%", top: 60, width: 520, height: 520, marginLeft: -260, marginTop: -260, background: `conic-gradient(from ${f * 2}deg, rgba(255,201,77,0.55) 0 8deg, transparent 8deg 30deg, rgba(255,201,77,0.45) 30deg 38deg, transparent 38deg 60deg, rgba(255,201,77,0.55) 60deg 68deg, transparent 68deg 90deg, rgba(255,201,77,0.45) 90deg 98deg, transparent 98deg 120deg, rgba(255,201,77,0.55) 120deg 128deg, transparent 128deg 150deg, rgba(255,201,77,0.45) 150deg 158deg, transparent 158deg 180deg, rgba(255,201,77,0.55) 180deg 188deg, transparent 188deg 210deg, rgba(255,201,77,0.45) 210deg 218deg, transparent 218deg 240deg, rgba(255,201,77,0.55) 240deg 248deg, transparent 248deg 270deg, rgba(255,201,77,0.45) 270deg 278deg, transparent 278deg 300deg, rgba(255,201,77,0.55) 300deg 308deg, transparent 308deg 330deg, rgba(255,201,77,0.45) 330deg 338deg, transparent 338deg)`, borderRadius: "50%", opacity: rays * 0.9, transform: `scale(${0.4 + rays * 0.6})`, maskImage: "radial-gradient(circle, black 20%, transparent 70%)", WebkitMaskImage: "radial-gradient(circle, black 20%, transparent 70%)" }} />
        {/* box */}
        <div style={{ position: "absolute", left: 40, top: 120, width: 240, height: 170, borderRadius: 14, background: `linear-gradient(180deg, ${CORAL}, #E85A3A)`, boxShadow: "0 18px 30px rgba(0,0,0,0.4)" }}>
          <div style={{ position: "absolute", left: 100, top: 0, width: 40, height: "100%", background: GOLD }} />
        </div>
        {/* lid */}
        <div style={{ position: "absolute", left: 26, top: 84, width: 268, height: 50, borderRadius: 12, background: `linear-gradient(180deg, #FF8E70, ${CORAL})`, boxShadow: "0 8px 16px rgba(0,0,0,0.3)", transformOrigin: "10% 100%", transform: `translateY(${-lid * 70}px) rotate(${-lid * 24}deg)` }}>
          <div style={{ position: "absolute", left: 114, top: 0, width: 40, height: "100%", background: GOLD }} />
          <svg width={120} height={70} viewBox="0 0 120 70" style={{ position: "absolute", left: 74, top: -58 }}>
            <path d="M60 64 C 20 64, 10 20, 34 14 C 52 10, 58 40, 60 64 C 62 40, 68 10, 86 14 C 110 20, 100 64, 60 64 Z" fill={GOLD} stroke="#E0A800" strokeWidth={3} />
          </svg>
        </div>
        {[0, 1, 2, 3, 4].map((i) => (
          <Sparkle key={i} x={160 + Math.cos(i * 1.3) * (120 + i * 18)} y={70 - Math.abs(Math.sin(i * 1.7)) * (90 + i * 10)} s={30 + i * 6} t={interpolate(f, [popAt + 2 + i * 3, popAt + 24 + i * 3], [0, 1], clamp)} />
        ))}
      </div>
      <div style={{ transform: `scale(${chip})`, display: "flex", alignItems: "center", gap: 12, padding: "12px 30px", borderRadius: 999, background: "rgba(11,26,51,0.78)", border: `2px solid ${GOLD}` }}>
        <span style={{ ...TT(44, 800), textShadow: "none" }}>{N("Sizga ")}<span style={{ color: GOLD }}>{N("albatta")}</span>{N(" ma’qul bo‘ladi")}</span>
      </div>
    </Low>
  );
};

/* "birinchilardan bo'lib xabar topishni xohlasangiz" — a gold "1" medal swings in on a ribbon, others queue behind. */
export const First: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const m = sp(f, fps, 0, { damping: 7, stiffness: 120 });
  const swing = Math.sin(f * 0.16) * 7 * Math.max(0, 1 - f / 70);
  const shine = interpolate(f, [14, 34], [-80, 180], clamp);
  return (
    <Low dur={dur} top={LOW - 110} gap={14}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 34 }}>
        <div style={{ transformOrigin: "50% 0%", transform: `translateY(${(1 - m) * -300}px) rotate(${(1 - m) * -30 + swing}deg)` }}>
          <svg width={150} height={80} viewBox="0 0 150 80" style={{ display: "block", margin: "0 auto -6px" }}>
            <path d="M30 0 L75 74 L60 0 Z" fill="#3B82F6" /><path d="M120 0 L75 74 L90 0 Z" fill={CORAL} />
          </svg>
          <div style={{ position: "relative", width: 190, height: 190, borderRadius: 95, background: `radial-gradient(circle at 35% 30%, #FFE59A, ${GOLD} 45%, #D99A00)`, boxShadow: "0 16px 30px rgba(0,0,0,0.4), inset 0 0 0 10px rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <span style={{ fontFamily: BEBAS, fontSize: 150, color: NAVY, lineHeight: 1, marginTop: 14 }}>1</span>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "30%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)", transform: "skewX(-18deg)" }} />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, paddingBottom: 20 }}>
          {[N("Birinchilardan"), N("bo‘lib xabar toping")].map((t, i) => {
            const s = interpolate(f, [8 + i * 5, 18 + i * 5], [0, 1], { ...clamp, easing: EASE });
            return <span key={i} style={{ ...(i === 0 ? { fontFamily: BEBAS, fontSize: 96, lineHeight: 0.9, color: GOLD, textShadow: SH } : TT(44, 800)), opacity: s, transform: `translateX(${(1 - s) * 60}px)` }}>{t}</span>;
          })}
        </div>
      </div>
    </Low>
  );
};

/* "sahifamizga obuna bo'ling" — button + cursor tap, bell rings, +1 pops. */
export const Subscribe: React.FC<{ dur: number; tapAt: number }> = ({ dur, tapAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = sp(f, fps, 0, { damping: 12, stiffness: 190 });
  const press = interpolate(f, [tapAt - 3, tapAt, tapAt + 6], [1, 0.9, 1], clamp);
  const on = f >= tapAt;
  const cur = interpolate(f, [4, tapAt - 2], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const ripple = interpolate(f, [tapAt, tapAt + 16], [0, 1], clamp);
  const ring = on ? Math.sin((f - tapAt) * 1.1) * 18 * Math.max(0, 1 - (f - tapAt) / 26) : 0;
  const plus = interpolate(f, [tapAt + 2, tapAt + 22], [0, 1], clamp);
  return (
    <Low dur={dur} top={LOW - 40} gap={10}>
      <div style={{ position: "relative", transform: `scale(${inn * press})` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18, padding: "18px 44px 18px 20px", borderRadius: 999, background: on ? `linear-gradient(135deg, ${GOLD}, #FFB020)` : "rgba(11,26,51,0.85)", border: `2px solid ${on ? "white" : GOLD}`, boxShadow: "0 14px 30px rgba(0,0,0,0.4)" }}>
          <div style={{ width: 76, height: 76, borderRadius: 38, background: on ? NAVY : GOLD, display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${ring}deg)` }}>
            <svg width={40} height={40} viewBox="0 0 24 24" fill="none" stroke={on ? GOLD : NAVY} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0" /></svg>
          </div>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 50, color: on ? NAVY : "white" }}>{on ? N("Obuna bo‘ldingiz ✓") : N("Obuna bo‘ling")}</span>
        </div>
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 200, height: 200, marginLeft: -100, marginTop: -100, borderRadius: "50%", border: "4px solid white", opacity: (1 - ripple) * (on ? 1 : 0), transform: `scale(${0.3 + ripple * 2})` }} />
        <div style={{ position: "absolute", right: -40, top: -50, fontFamily: BEBAS, fontSize: 80, color: GOLD, textShadow: SH, opacity: plus > 0 ? 1 - Math.max(0, plus - 0.7) / 0.3 : 0, transform: `translateY(${-plus * 50}px) scale(${0.6 + plus * 0.5})` }}>+1</div>
        <svg width={64} height={64} viewBox="0 0 24 24" style={{ position: "absolute", left: 420 - cur * 340, top: 170 - cur * 110, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.5))", transform: `scale(${press})` }}>
          <path d="M5 3l14 8-6 1.6L10 19z" fill="white" stroke={NAVY} strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
      </div>
    </Low>
  );
};

/* "23-dekabr kuni … juda muhim yangilik" — tear-off calendar flips 15 → 23, big date lands on the music drop, confetti. */
export const DateSlate: React.FC<{ dur: number; dateAt: number; importantAt: number }> = ({ dur, dateAt, importantAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flipT = interpolate(f, [6, dateAt], [15, 23], { ...clamp, easing: Easing.in(Easing.quad) });
  const day = Math.floor(flipT);
  const frac = flipT - day;
  const land = sp(f, fps, dateAt, { damping: 8, stiffness: 240 });
  const done = f >= dateAt;
  const shown = done ? 23 : day;
  const imp = sp(f, fps, importantAt, { damping: 12, stiffness: 200 });
  const card = sp(f, fps, 2, { damping: 14, stiffness: 170 });
  return (
    <Wipe dur={dur} bg={`linear-gradient(180deg, ${NAVY2}, ${NAVY})`} ox="50%" oy="70%">
      <Grain />
      {/* confetti */}
      {done && Array.from({ length: 46 }).map((_, i) => {
        const t = (f - dateAt) / fps;
        const vx = (random(`vx${i}`) - 0.5) * 1100;
        const vy = -700 - random(`vy${i}`) * 700;
        const x = 540 + vx * t;
        const y = 900 + vy * t + 1400 * t * t;
        const cols = [GOLD, CORAL, "#5AC8FA", "white", "#7CF29A"];
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 16, height: 26, borderRadius: 3, background: cols[i % cols.length], transform: `rotate(${t * 700 * (random(`r${i}`) - 0.5)}deg)`, opacity: Math.max(0, 1 - t / 2.4) }} />;
      })}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 34, transform: "scale(1.15)" }}>
        <div style={{ ...TT(58, 800), opacity: card }}>{N("Sanani belgilab qo‘ying")}</div>
        <div style={{ position: "relative", width: 560, transform: `translateY(${(1 - card) * 200}px) scale(${done ? 1 + (land - 1) * 0.15 + (1 - Math.min(1, land)) * 0.1 : 1})`, perspective: 1400 }}>
          <div style={{ height: 120, borderRadius: "34px 34px 0 0", background: `linear-gradient(180deg, ${CORAL}, #E85A3A)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: BEBAS, fontSize: 92, color: "white", letterSpacing: 8 }}>DEKABR</span>
          </div>
          <div style={{ position: "relative", height: 420, borderRadius: "0 0 34px 34px", background: "#FBF7EE", boxShadow: "0 30px 60px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
            <span style={{ fontFamily: BEBAS, fontSize: 380, lineHeight: 1, color: done ? NAVY : "rgba(11,26,51,0.85)", marginTop: 40, transform: done ? `scale(${0.7 + land * 0.3})` : undefined }}>{shown}</span>
            {/* page tearing away */}
            {!done && (
              <div style={{ position: "absolute", inset: 0, background: "#FBF7EE", transformOrigin: "50% 0%", transform: `rotateX(${frac * 110}deg)`, opacity: 1 - frac * 0.6, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 20px 30px rgba(0,0,0,0.25)" }}>
                <span style={{ fontFamily: BEBAS, fontSize: 380, lineHeight: 1, color: "rgba(11,26,51,0.85)", marginTop: 40 }}>{day}</span>
              </div>
            )}
            {done && <div style={{ position: "absolute", left: 70, right: 70, top: 70, bottom: 50, borderRadius: "50%", border: `9px solid ${CORAL}`, clipPath: `inset(0 ${(1 - Math.min(1, land)) * 100}% 0 0)`, transform: "rotate(-8deg)" }} />}
          </div>
        </div>
        <div style={{ transform: `scale(${imp})`, padding: "16px 40px", borderRadius: 999, background: `linear-gradient(135deg, ${GOLD}, #FFB020)`, boxShadow: "0 14px 30px rgba(0,0,0,0.4)" }}>
          <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 54, color: NAVY }}>{N("Juda muhim yangilik!")}</span>
        </div>
      </div>
    </Wipe>
  );
};

/* "eng qiziqarlisi hali oldinda" — kinetic words + an arrow racing forward, ends on "23.12". */
export const Ahead: React.FC<{ dur: number; haliAt: number }> = ({ dur, haliAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = sp(f, fps, 0, { damping: 11, stiffness: 220 });
  const b = sp(f, fps, haliAt, { damping: 10, stiffness: 230 });
  const arrow = interpolate(f, [haliAt + 4, haliAt + 22], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur + 10} top={LOW - 80} gap={6}>
      <div style={{ fontFamily: BEBAS, fontSize: 150, lineHeight: 0.9, color: "white", textShadow: SH, transform: `scale(${1.4 - a * 0.4})`, opacity: Math.min(1, a * 2), letterSpacing: 2 }}>{N("ENG QIZIQARLISI")}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 22, opacity: Math.min(1, b * 2), transform: `translateY(${(1 - b) * 40}px)` }}>
        <span style={{ fontFamily: BEBAS, fontSize: 130, lineHeight: 0.9, color: GOLD, textShadow: SH }}>{N("HALI OLDINDA")}</span>
        <svg width={170} height={70} viewBox="0 0 170 70" style={{ overflow: "visible" }}>
          <path d="M6 35 H150" stroke={GOLD} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - arrow} />
          <path d="M120 8 L156 35 L120 62" fill="none" stroke={GOLD} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" opacity={arrow > 0.85 ? 1 : 0} transform={`translate(${(1 - arrow) * -40} 0)`} />
        </svg>
      </div>
      <div style={{ marginTop: 14, padding: "10px 28px", borderRadius: 999, background: "rgba(11,26,51,0.78)", border: `2px solid ${GOLD}`, opacity: interpolate(f, [haliAt + 14, haliAt + 24], [0, 1], clamp) }}>
        <span style={{ ...TT(40, 800), textShadow: "none" }}>{N("23-dekabr · kuzatib boring")}</span>
      </div>
    </Low>
  );
};
