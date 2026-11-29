import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { IconCheck, IconHeart, IconUser } from "../reel/Icons";
import { LOW } from "./timeline";

// Look: cream paper cards + coloured pills (references), on the house frosted glass. All below the chin.
const CREAM = "#F4ECDD";
const INK = "#17181C";
const GOLD = "#F2B544";
const RED = "#E5484D";
const BLUE = "#4C8DF6";
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const CARD_SHADOW = "0 2px 0 rgba(255,255,255,0.6) inset, 0 18px 40px rgba(0,0,0,0.45)";
const glass: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(14,18,28,0.7), rgba(14,18,28,0.5))",
  backdropFilter: "blur(16px) saturate(1.3)",
  border: "1.5px solid rgba(255,255,255,0.18)",
  boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
};
const TXT: React.CSSProperties = { fontFamily: INTER, color: "white", textShadow: "0 4px 18px rgba(0,0,0,0.6)" };

const useIO = (dur: number, inF = 9, outF = 7) => {
  const f = useCurrentFrame();
  return Math.min(
    interpolate(f, [0, inF], [0, 1], { ...clamp, easing: EASE }),
    interpolate(f, [dur - outF, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) }),
  );
};

const Low: React.FC<{ dur: number; children: React.ReactNode; top?: number; gap?: number }> = ({ dur, children, top = LOW - 20, gap = 20 }) => {
  const p = useIO(dur);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap, opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.94 + p * 0.06})` }}>
      {children}
    </div>
  );
};

const Pop: React.FC<{ delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay, children, style }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - delay, fps, config: { damping: 13, stiffness: 170 } });
  return <div style={{ transform: `scale(${s}) translateY(${(1 - s) * 30}px)`, opacity: Math.min(1, s * 1.5), ...style }}>{children}</div>;
};

const Pill: React.FC<{ color: string; children: React.ReactNode; dark?: boolean; size?: number }> = ({ color, children, dark, size = 30 }) => (
  <div style={{ background: color, color: dark ? INK : "white", fontFamily: INTER, fontWeight: 800, fontSize: size, padding: "8px 24px", borderRadius: 999, boxShadow: "0 8px 20px rgba(0,0,0,0.3)", whiteSpace: "nowrap", letterSpacing: 0.5 }}>
    {children}
  </div>
);

/* ---------- 1. title card (approved "SIZNI BIZNESDA ALDASHGANMI?" style), 0–3.2 s ---------- */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const outAt = dur - 9;
  const card = spring({ frame: f, fps, config: { damping: 15, stiffness: 180 } });
  const open = interpolate(f, [0, 8], [0, 1], { ...clamp, easing: EASE });
  const o = interpolate(f, [outAt, outAt + 9], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const shine = interpolate(f, [16, 38], [-40, 140], clamp);
  const line = interpolate(f, [14, 26], [0, 1], { ...clamp, easing: EASE });
  const w1 = interpolate(f, [4, 14], [0, 1], { ...clamp, easing: EASE });
  const w2 = interpolate(f, [8, 18], [0, 1], { ...clamp, easing: EASE });
  const three = spring({ frame: f - 12, fps, config: { damping: 8, stiffness: 240 } });
  const back = Math.min(interpolate(f, [0, 8], [0, 1], clamp), interpolate(f, [outAt + 2, dur], [1, 0], clamp));
  const word: React.CSSProperties = { fontFamily: INTER, fontWeight: 800, fontSize: 76, letterSpacing: -1, lineHeight: 1.04, color: "white", textShadow: "0 2px 6px rgba(0,0,0,0.25)", whiteSpace: "nowrap" };
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: LOW - 120, bottom: 0, background: "linear-gradient(180deg, transparent, rgba(5,8,14,0.4) 30%, rgba(5,8,14,0.55))", opacity: back }} />
      <div style={{ position: "absolute", top: LOW - 45, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div
          style={{
            position: "relative",
            background: "linear-gradient(180deg, #3D6BF0 0%, #2448C8 55%, #1A36A6 100%)",
            border: "3px solid rgba(255,255,255,0.95)",
            borderRadius: 18,
            padding: "20px 44px 30px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            overflow: "hidden",
            boxShadow: "0 18px 40px rgba(0,0,0,0.5), inset 0 2px 0 rgba(255,255,255,0.25)",
            transform: `scale(${(0.8 + card * 0.2) * (1 - o * 0.2)})`,
            filter: `blur(${o * 14}px)`,
            opacity: 1 - o,
            clipPath: `inset(0 ${(1 - open) * 50}% 0 ${(1 - open) * 50}% round 18px)`,
          }}
        >
          <div style={{ overflow: "hidden" }}>
            <div style={{ ...word, transform: `translateY(${(1 - w1) * 110}%)`, opacity: w1 }}>
              SADOQAT <span style={{ display: "inline-block", color: GOLD, transform: `scale(${f >= 12 ? three : 1})` }}>3</span> NARSADA
            </div>
          </div>
          <div style={{ overflow: "hidden" }}>
            <div style={{ ...word, transform: `translateY(${(1 - w2) * 110}%)`, opacity: w2 }}>{N("NAMOYON BO‘LADI")}</div>
          </div>
          <div style={{ position: "absolute", left: 44, right: 44, bottom: 14, height: 4, borderRadius: 2, background: RED, transformOrigin: "left center", transform: `scaleX(${line})` }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "20%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)", transform: "skewX(-20deg)" }} />
        </div>
      </div>
    </>
  );
};

/* ---------- check chip (values / promise) ---------- */
const Chip: React.FC<{ label: string; on: number }> = ({ label, on }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f - on, fps, config: { damping: 12, stiffness: 180 } });
  const tick = interpolate(f, [on + 6, on + 14], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ transform: `scale(${f >= on ? s : 0}) rotate(${(1 - s) * -10}deg)`, display: "flex", alignItems: "center", gap: 14, background: CREAM, borderRadius: 24, padding: "16px 26px 16px 18px", boxShadow: CARD_SHADOW }}>
      <div style={{ width: 54, height: 54, borderRadius: 27, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", clipPath: `circle(${tick * 75}% at 50% 50%)` }}>
        <IconCheck size={36} color={INK} stroke={3.4} />
      </div>
      <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 44, color: INK }}>{N(label)}</span>
    </div>
  );
};

/* ---------- 2. "hurmat · sha'n · prinsip" ---------- */
export const Values: React.FC<{ dur: number; on: [number, number, number] }> = ({ dur, on }) => (
  <Low dur={dur} gap={24}>
    <Pop delay={0}>
      <div style={{ ...TXT, fontWeight: 800, fontSize: 46, letterSpacing: 6 }}>{N("SADOQAT — BU")}</div>
    </Pop>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, maxWidth: 1000 }}>
      <Chip label="Hurmat" on={on[0]} />
      <Chip label="Sha’n" on={on[1]} />
      <Chip label="Prinsip" on={on[2]} />
    </div>
  </Low>
);

/* ---------- pillar header: big outlined number + label ---------- */
const PillarHead: React.FC<{ n: string; label: string; color: string }> = ({ n, label, color }) => {
  const f = useCurrentFrame();
  const fill = interpolate(f, [6, 22], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
      <div style={{ position: "relative", fontFamily: INTER, fontWeight: 900, fontSize: 130, lineHeight: 0.9, letterSpacing: -4 }}>
        <span style={{ color: "transparent", WebkitTextStroke: "3px white" }}>{n}</span>
        <span style={{ position: "absolute", left: 0, top: 0, color, clipPath: `inset(${(1 - fill) * 100}% 0 0 0)` }}>{n}</span>
      </div>
      <Pop delay={8}>
        <Pill color={color} size={46} dark={color === GOLD}>{N(label)}</Pill>
      </Pop>
    </div>
  );
};

/* sun / storm icons */
const Sun: React.FC<{ size: number }> = ({ size }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={GOLD} strokeWidth={2} strokeLinecap="round" style={{ transform: `rotate(${f * 1.5}deg)` }}>
      <circle cx="12" cy="12" r="4.5" fill={GOLD} />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * Math.PI) / 4;
        return <line key={i} x1={12 + Math.cos(a) * 7} y1={12 + Math.sin(a) * 7} x2={12 + Math.cos(a) * 10} y2={12 + Math.sin(a) * 10} />;
      })}
    </svg>
  );
};
const Storm: React.FC<{ size: number }> = ({ size }) => {
  const f = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="#B9C6D8" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 15h10a4 4 0 0 0 .5-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 15z" fill="rgba(185,198,216,0.25)" />
      {[0, 1, 2].map((i) => {
        const y = 17 + ((f * 0.6 + i * 2) % 5);
        return <line key={i} x1={8 + i * 4} y1={y} x2={7 + i * 4} y2={y + 2} stroke={BLUE} />;
      })}
    </svg>
  );
};

/* ---------- 3. 01 Muhabbatda ---------- */
export const Love: React.FC<{ dur: number; stormAt: number }> = ({ dur, stormAt }) => {
  const f = useCurrentFrame();
  const sw = interpolate(f, [stormAt - 4, stormAt + 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const beat = 1 + Math.max(0, Math.sin(f * 0.45)) * 0.08;
  const together = interpolate(f, [14, 28], [120, 34], { ...clamp, easing: EASE });
  return (
    <Low dur={dur} gap={18}>
      <PillarHead n="01" label="Muhabbatda" color={RED} />
      <div style={{ ...glass, borderRadius: 32, width: 880, height: 250, position: "relative", overflow: "hidden" }}>
        {/* weather */}
        <div style={{ position: "absolute", left: 40, top: 36, opacity: 1 - sw, transform: `translateY(${sw * -30}px)`, display: "flex", alignItems: "center", gap: 14 }}>
          <Sun size={86} />
          <span style={{ ...TXT, fontWeight: 700, fontSize: 36 }}>{N("Yaxshi kunlarda")}</span>
        </div>
        <div style={{ position: "absolute", left: 40, top: 36, opacity: sw, transform: `translateY(${(1 - sw) * 30}px)`, display: "flex", alignItems: "center", gap: 14 }}>
          <Storm size={86} />
          <span style={{ ...TXT, fontWeight: 700, fontSize: 36 }}>{N("Qiyin paytlarda ham")}</span>
        </div>
        {/* two hearts staying together */}
        <div style={{ position: "absolute", right: 70, top: 50, width: 260, height: 160 }}>
          <div style={{ position: "absolute", left: 130 - together - 60, top: 20, transform: `scale(${beat})` }}><IconHeart size={120} color={RED} /></div>
          <div style={{ position: "absolute", left: 130 + together - 60, top: 20, transform: `scale(${beat})` }}><IconHeart size={120} color="#FF7A85" /></div>
        </div>
        <div style={{ position: "absolute", left: 40, bottom: 30 }}>
          <Pop delay={stormAt + 6}><Pill color={GOLD} dark size={34}>{N("yonida bo‘lish")}</Pill></Pop>
        </div>
      </div>
    </Low>
  );
};

/* ---------- 4. 02 Do'stlikda: yuziga = ortidan ---------- */
const Face: React.FC<{ back?: boolean; label: string; delay: number }> = ({ back, label, delay }) => (
  <Pop delay={delay}>
    <div style={{ width: 300, background: CREAM, borderRadius: 28, padding: "24px 0 20px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, boxShadow: CARD_SHADOW }}>
      <svg width={110} height={110} viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth={1.6} strokeLinecap="round">
        <circle cx="12" cy="9" r="5" fill={back ? INK : "none"} />
        {!back ? (
          <>
            <circle cx="10" cy="8.5" r="0.6" fill={INK} />
            <circle cx="14" cy="8.5" r="0.6" fill={INK} />
            <path d="M10 11c1.2 1 2.8 1 4 0" />
          </>
        ) : null}
        <path d="M4.5 21c0-4 3.4-6.5 7.5-6.5s7.5 2.5 7.5 6.5" />
      </svg>
      <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: INK }}>{N(label)}</div>
    </div>
  </Pop>
);
export const Friend: React.FC<{ dur: number; backAt: number }> = ({ dur, backAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const eq = spring({ frame: f - backAt - 6, fps, config: { damping: 9, stiffness: 220 } });
  return (
    <Low dur={dur} gap={18}>
      <PillarHead n="02" label="Do‘stlikda" color={BLUE} />
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <Face label="Yuziga" delay={10} />
        <div style={{ ...TXT, fontWeight: 900, fontSize: 110, color: GOLD, transform: `scale(${f >= backAt + 6 ? eq : 0})` }}>=</div>
        <Face back label="Ortidan" delay={backAt} />
      </div>
    </Low>
  );
};

/* ---------- 5. 03 va'da · so'z · vijdon ---------- */
export const Sodiq: React.FC<{ dur: number; on: [number, number, number] }> = ({ dur, on }) => (
  <Low dur={dur} gap={22}>
    <PillarHead n="03" label="Sodiqlik" color={GOLD} />
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, maxWidth: 1000 }}>
      <Chip label="Va’da" on={on[0]} />
      <Chip label="So‘z" on={on[1]} />
      <Chip label="Vijdon" on={on[2]} />
    </div>
  </Low>
);

/* ---------- 6. "hech kim guvoh bo'lmaganida" — an eye closes ---------- */
export const Eye: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const close = interpolate(f, [16, 30], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const look = Math.sin(f * 0.12) * 3;
  const lid = 6 + close * 12; // eyelid y in a 24-box
  return (
    <Low dur={dur} gap={16}>
      <Pop delay={0}><Pill color={RED} size={32}>{N("ENG KATTA SINOV")}</Pill></Pop>
      <div style={{ ...glass, borderRadius: 999, width: 380, height: 220, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg width={300} height={180} viewBox="0 0 40 24" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            <clipPath id="eyeShape"><path d="M2 12 Q20 -4 38 12 Q20 28 2 12z" /></clipPath>
          </defs>
          <g clipPath="url(#eyeShape)">
            <rect x={0} y={0} width={40} height={24} fill="white" />
            <circle cx={20 + look} cy={12} r={6} fill="#2B2F3A" />
            <circle cx={20 + look} cy={12} r={2.6} fill="black" />
            <circle cx={21.8 + look} cy={10.2} r={1.1} fill="white" />
            <rect x={0} y={-24 + lid * 2} width={40} height={24} fill="#1C2130" />
          </g>
          <path d="M2 12 Q20 -4 38 12 Q20 28 2 12z" stroke="white" strokeWidth={1.4} />
          {close > 0.95 ? [8, 14, 20, 26, 32].map((x, i) => <line key={i} x1={x} y1={16.5} x2={x - 1 + (i - 2) * 0.6} y2={20} stroke="white" strokeWidth={1.2} />) : null}
        </svg>
      </div>
      <Pop delay={24}>
        <div style={{ ...TXT, fontWeight: 800, fontSize: 52 }}>{N("Hech kim ko‘rmaganda")}</div>
      </Pop>
    </Low>
  );
};

/* ---------- 7. ending: "o'zingizni hurmat qilganingiz uchun — to'g'ri yo'lda qolish" ---------- */
export const End: React.FC<{ dur: number; roadAt: number }> = ({ dur, roadAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = interpolate(f, [roadAt, roadAt + 26], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const badge = spring({ frame: f - roadAt - 24, fps, config: { damping: 10, stiffness: 200 } });
  const path = "M60 230 C 200 230, 160 120, 300 120 S 460 30, 560 40";
  return (
    <Low dur={dur + 12} gap={14}>
      <Pop delay={0}>
        <div style={{ background: CREAM, borderRadius: 28, padding: "22px 34px", boxShadow: CARD_SHADOW, display: "flex", alignItems: "center", gap: 16 }}>
          <IconUser size={58} color={INK} stroke={2.2} />
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 42, color: INK, lineHeight: 1.15 }}>
            {N("O‘zingizni hurmat")}<br />{N("qilganingiz uchun")}
          </div>
        </div>
      </Pop>
      <div style={{ position: "relative", width: 640, height: 270 }}>
        <svg width={640} height={270} style={{ position: "absolute", inset: 0 }}>
          <path d={path} stroke="rgba(255,255,255,0.18)" strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d={path} pathLength={1} stroke={GOLD} strokeWidth={8} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - draw} />
          <path d={path} pathLength={1} stroke="white" strokeWidth={2.5} fill="none" strokeDasharray="0.03 0.03" strokeDashoffset={-f * 0.004} opacity={draw} />
        </svg>
        <div style={{ position: "absolute", left: 500, top: -10, transform: `scale(${f >= roadAt + 24 ? badge : 0})` }}>
          <div style={{ width: 120, height: 120, borderRadius: 60, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 0 40px rgba(242,181,68,0.6)" }}>
            <IconCheck size={70} color={INK} stroke={3.4} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 40, bottom: 0 }}>
          <Pop delay={roadAt + 10}><div style={{ ...TXT, fontWeight: 900, fontSize: 64, letterSpacing: -1 }}>{N("TO‘G‘RI YO‘L")}</div></Pop>
        </div>
      </div>
    </Low>
  );
};
