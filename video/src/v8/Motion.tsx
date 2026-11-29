import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { LOW } from "./timeline";

/* Apple-style motion (user request): clear frosted glass with a thin white frame,
   system tint colours, line icons, and the iOS "blur-in" spring. Everything below the chin. */
const BLUE = "#0A84FF";
const RED = "#FF453A";
const PINK = "#FF375F";
const YELLOW = "#FFD60A";
const GREEN = "#30D158";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SH = "0 2px 10px rgba(0,0,0,0.35)";

export const glass = (r = 34): React.CSSProperties => ({
  background: "linear-gradient(135deg, rgba(255,255,255,0.24), rgba(255,255,255,0.08))",
  backdropFilter: "blur(26px) saturate(1.7)",
  border: "1.5px solid rgba(255,255,255,0.5)",
  boxShadow: "inset 0 1.5px 0 rgba(255,255,255,0.55), inset 0 -1px 0 rgba(255,255,255,0.12), 0 22px 50px rgba(0,0,0,0.28)",
  borderRadius: r,
});
export const T = (size: number, weight = 700): React.CSSProperties => ({ fontFamily: INTER, fontSize: size, fontWeight: weight, color: "white", letterSpacing: -0.4, textShadow: SH, whiteSpace: "nowrap" });

/** iOS-like spring: blur-in + scale-up + rise. */
export const useAppear = (delay: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f < delay ? 0 : spring({ frame: f - delay, fps, config: { damping: 18, stiffness: 140, mass: 0.9 } });
};
export const Appear: React.FC<{ delay: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay, children, style }) => {
  const s = useAppear(delay);
  return <div style={{ opacity: Math.min(1, s * 1.3), transform: `translateY(${(1 - s) * 26}px) scale(${0.92 + s * 0.08})`, filter: `blur(${(1 - Math.min(1, s)) * 12}px)`, ...style }}>{children}</div>;
};

/** Whole-insert container: blur-out on exit. */
export const Low: React.FC<{ dur: number; children: React.ReactNode; top?: number; gap?: number }> = ({ dur, children, top = LOW - 20, gap = 18 }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 8, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap, opacity: 1 - out, filter: `blur(${out * 12}px)`, transform: `scale(${1 - out * 0.05})` }}>
      {children}
    </div>
  );
};

/* ---------- line icons (SF Symbols-like) ---------- */
type IP = { size: number; color?: string; w?: number };
export const Ico: React.FC<IP & { children: React.ReactNode; fill?: string }> = ({ size, color = "white", w = 1.8, children, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.3))" }}>
    {children}
  </svg>
);
export const CheckCircle: React.FC<{ size: number; k: number }> = ({ size, k }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="11" fill={GREEN} opacity={Math.min(1, k * 2)} />
    <path d="M7 12.5l3.2 3.2L17.2 8.8" fill="none" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
  </svg>
);
const Heart: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{ filter: `drop-shadow(0 6px 16px ${color}88)` }}>
    <path fill={color} d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.3 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.6 0 5.9 3.5 4.4 7.2C19.5 16.4 12 21 12 21z" />
  </svg>
);

/* ---------- 1. title card (approved reference style), 0–3.2 s ---------- */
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
  const word: React.CSSProperties = { fontFamily: INTER, fontWeight: 800, fontSize: 76, letterSpacing: -1, lineHeight: 1.04, color: "white", textShadow: "0 2px 6px rgba(0,0,0,0.25)", whiteSpace: "nowrap" };
  return (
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
            SADOQAT <span style={{ display: "inline-block", color: "#F2B544", transform: `scale(${f >= 12 ? three : 1})` }}>3</span> NARSADA
          </div>
        </div>
        <div style={{ overflow: "hidden" }}>
          <div style={{ ...word, transform: `translateY(${(1 - w2) * 110}%)`, opacity: w2 }}>{N("NAMOYON BO‘LADI")}</div>
        </div>
        <div style={{ position: "absolute", left: 44, right: 44, bottom: 14, height: 4, borderRadius: 2, background: "#E5484D", transformOrigin: "left center", transform: `scaleX(${line})` }} />
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "20%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)", transform: "skewX(-20deg)" }} />
      </div>
    </div>
  );
};

/* ---------- glass check chip ---------- */
const Chip: React.FC<{ label: string; on: number }> = ({ label, on }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [on + 5, on + 14], [0, 1], { ...clamp, easing: EASE });
  return (
    <Appear delay={on}>
      <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 14, padding: "14px 30px 14px 16px" }}>
        <CheckCircle size={50} k={k} />
        <span style={T(44)}>{N(label)}</span>
      </div>
    </Appear>
  );
};

/* ---------- section header: tinted number badge + label in a glass capsule ---------- */
const Head: React.FC<{ n: string; label: string; tint: string }> = ({ n, label, tint }) => (
  <Appear delay={0}>
    <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 16, padding: "10px 32px 10px 10px" }}>
      <div style={{ width: 64, height: 64, borderRadius: 32, background: tint, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 6px 18px ${tint}77` }}>
        <span style={{ ...T(34, 800), textShadow: "none" }}>{n}</span>
      </div>
      <span style={T(46, 700)}>{N(label)}</span>
    </div>
  </Appear>
);

/* ---------- 2. "hurmat · sha'n · prinsip" ---------- */
export const Values: React.FC<{ dur: number; on: [number, number, number] }> = ({ dur, on }) => (
  <Low dur={dur}>
    <Appear delay={0}>
      <div style={{ ...T(34, 600), letterSpacing: 5, opacity: 0.9 }}>{N("SADOQAT — BU")}</div>
    </Appear>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, maxWidth: 1000 }}>
      <Chip label="Hurmat" on={on[0]} />
      <Chip label="Sha’n" on={on[1]} />
      <Chip label="Prinsip" on={on[2]} />
    </div>
  </Low>
);

/* ---------- 3. 01 Muhabbatda ---------- */
export const Love: React.FC<{ dur: number; stormAt: number }> = ({ dur, stormAt }) => {
  const f = useCurrentFrame();
  const sw = interpolate(f, [stormAt - 4, stormAt + 8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const beat = 1 + Math.max(0, Math.sin(f * 0.4)) * 0.06;
  const near = interpolate(f, [10, 26], [70, 26], { ...clamp, easing: EASE });
  const rain = (i: number) => ((f * 1.6 + i * 9) % 26);
  return (
    <Low dur={dur}>
      <Head n="1" label="Muhabbatda" tint={PINK} />
      <Appear delay={5}>
        <div style={{ ...glass(36), width: 860, height: 230, position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 36, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 6 }}>
            <div style={{ position: "relative", height: 84, width: 84 }}>
              <div style={{ position: "absolute", inset: 0, opacity: 1 - sw, transform: `rotate(${f}deg)` }}>
                <Ico size={84} color={YELLOW}>
                  <circle cx="12" cy="12" r="4.2" fill={YELLOW} />
                  {Array.from({ length: 8 }).map((_, i) => {
                    const a = (i * Math.PI) / 4;
                    return <line key={i} x1={12 + Math.cos(a) * 7} y1={12 + Math.sin(a) * 7} x2={12 + Math.cos(a) * 9.6} y2={12 + Math.sin(a) * 9.6} />;
                  })}
                </Ico>
              </div>
              <div style={{ position: "absolute", inset: 0, opacity: sw }}>
                <Ico size={84}>
                  <path d="M7 14.5h10a4 4 0 0 0 .4-8A6 6 0 0 0 6 8a3.3 3.3 0 0 0 1 6.5z" />
                  {[0, 1, 2].map((i) => <line key={i} x1={8 + i * 4} y1={16.5 + rain(i) / 6} x2={7.2 + i * 4} y2={18.3 + rain(i) / 6} stroke="#7FC8FF" />)}
                </Ico>
              </div>
            </div>
            <div style={{ position: "relative", height: 50 }}>
              <span style={{ ...T(38, 600), position: "absolute", opacity: 1 - sw }}>{N("Yaxshi kunlarda")}</span>
              <span style={{ ...T(38, 600), position: "absolute", opacity: sw }}>{N("Qiyin paytlarda ham")}</span>
            </div>
          </div>
          <div style={{ position: "absolute", right: 60, top: 0, bottom: 0, width: 260 }}>
            <div style={{ position: "absolute", left: 130 - near - 55, top: 60, transform: `scale(${beat})` }}><Heart size={110} color={PINK} /></div>
            <div style={{ position: "absolute", left: 130 + near - 55, top: 60, transform: `scale(${beat})` }}><Heart size={110} color="#FF8FA6" /></div>
          </div>
        </div>
      </Appear>
      <Appear delay={stormAt + 6}>
        <div style={{ ...glass(999), padding: "10px 30px" }}><span style={T(38, 700)}>{N("yonida bo‘lish")}</span></div>
      </Appear>
    </Low>
  );
};

/* ---------- 4. 02 Do'stlikda: yuziga = ortidan ---------- */
const Person: React.FC<{ back?: boolean; label: string; delay: number }> = ({ back, label, delay }) => (
  <Appear delay={delay}>
    <div style={{ ...glass(36), width: 300, padding: "26px 0 22px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
      <Ico size={110} w={1.5}>
        <circle cx="12" cy="9" r="4.6" fill={back ? "rgba(255,255,255,0.9)" : "none"} />
        {!back ? (
          <>
            <circle cx="10.2" cy="8.6" r="0.5" fill="white" />
            <circle cx="13.8" cy="8.6" r="0.5" fill="white" />
            <path d="M10.3 10.8c1 .8 2.4 .8 3.4 0" />
          </>
        ) : null}
        <path d="M4.8 20.5c0-3.8 3.2-6.2 7.2-6.2s7.2 2.4 7.2 6.2" />
      </Ico>
      <span style={T(40, 700)}>{N(label)}</span>
    </div>
  </Appear>
);
export const Friend: React.FC<{ dur: number; backAt: number }> = ({ dur, backAt }) => {
  const eq = useAppear(backAt + 6);
  return (
    <Low dur={dur}>
      <Head n="2" label="Do‘stlikda" tint={BLUE} />
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Person label="Yuziga" delay={6} />
        <div style={{ ...glass(999), width: 88, height: 88, display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(1, eq * 1.3), transform: `scale(${0.6 + eq * 0.4})`, filter: `blur(${(1 - Math.min(1, eq)) * 10}px)` }}>
          <span style={{ ...T(62, 800), color: YELLOW, marginTop: -6 }}>=</span>
        </div>
        <Person back label="Ortidan" delay={backAt} />
      </div>
    </Low>
  );
};

/* ---------- 5. 03 va'da · so'z · vijdon ---------- */
export const Sodiq: React.FC<{ dur: number; on: [number, number, number] }> = ({ dur, on }) => (
  <Low dur={dur}>
    <Head n="3" label="Sodiqlik" tint={GREEN} />
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 16, maxWidth: 1000 }}>
      <Chip label="Va’da" on={on[0]} />
      <Chip label="So‘z" on={on[1]} />
      <Chip label="Vijdon" on={on[2]} />
    </div>
  </Low>
);

/* ---------- 6. "hech kim guvoh bo'lmaganida": eye → eye.slash ---------- */
export const Eye: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const close = interpolate(f, [14, 26], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const slash = interpolate(f, [24, 34], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur}>
      <Appear delay={0}>
        <div style={{ ...glass(999), padding: "10px 28px", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 14, height: 14, borderRadius: 7, background: RED, boxShadow: `0 0 12px ${RED}` }} />
          <span style={T(32, 700)}>{N("Eng katta sinov")}</span>
        </div>
      </Appear>
      <Appear delay={4}>
        <div style={{ ...glass(999), width: 200, height: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={130} height={130} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
            <path d={`M2 12 Q12 ${4 + close * 8} 22 12`} />
            <path d={`M2 12 Q12 ${20 - close * 6} 22 12`} />
            <circle cx="12" cy="12" r={3.2 * (1 - close)} fill="white" opacity={1 - close} />
            <line x1="4" y1="3.5" x2={4 + 16 * slash} y2={3.5 + 17 * slash} stroke={RED} strokeWidth={2} />
          </svg>
        </div>
      </Appear>
      <Appear delay={22}>
        <span style={T(52, 700)}>{N("Hech kim ko‘rmaganda")}</span>
      </Appear>
    </Low>
  );
};

/* ---------- 7. ending: "o'zingizni hurmat qilganingiz uchun — to'g'ri yo'lda qolish" ---------- */
export const End: React.FC<{ dur: number; roadAt: number }> = ({ dur, roadAt }) => {
  const f = useCurrentFrame();
  const draw = interpolate(f, [roadAt, roadAt + 26], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const done = useAppear(roadAt + 22);
  const k = interpolate(f, [roadAt + 26, roadAt + 36], [0, 1], { ...clamp, easing: EASE });
  const path = "M50 200 C 190 200, 150 100, 290 100 S 450 24, 540 30";
  return (
    <Low dur={dur + 12}>
      <Appear delay={0}>
        <div style={{ ...glass(36), padding: "22px 40px", textAlign: "center" }}>
          <div style={{ ...T(42, 700), whiteSpace: "normal", lineHeight: 1.18 }}>
            {N("O‘zingizni hurmat")}<br />{N("qilganingiz uchun")}
          </div>
        </div>
      </Appear>
      <div style={{ position: "relative", width: 620, height: 240 }}>
        <svg width={620} height={240} style={{ position: "absolute", inset: 0, filter: "drop-shadow(0 3px 8px rgba(0,0,0,0.3))" }}>
          <path d={path} stroke="rgba(255,255,255,0.25)" strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d={path} pathLength={1} stroke="white" strokeWidth={6} fill="none" strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - draw} />
        </svg>
        <div style={{ position: "absolute", left: 486, top: -24, opacity: Math.min(1, done * 1.3), transform: `scale(${0.6 + done * 0.4})`, filter: `blur(${(1 - Math.min(1, done)) * 10}px)` }}>
          <div style={{ ...glass(999), width: 110, height: 110, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <CheckCircle size={78} k={k} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 30, bottom: 0 }}>
          <Appear delay={roadAt + 10}><span style={T(62, 800)}>{N("TO‘G‘RI YO‘L")}</span></Appear>
        </div>
      </div>
    </Low>
  );
};
