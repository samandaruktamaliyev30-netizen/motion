import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";

// v16 look: kinetic, frosted glass, white type, cyan accent; flags for the two language groups.
// Chin: wide ≈ 850–876 px, close-up ≈ 960–1010 px → cards start at ≥ 1130.
export const CYAN = "#4FD1FF";
const GOLD = "#FFD166";
const GREEN = "#3EE6A8";
const RED = "#FF5A6A";
export const LOW = 1135;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const SHADOW = "0 3px 8px rgba(0,0,0,0.5), 0 10px 30px rgba(0,0,0,0.45)";
const glass: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(12,16,26,0.74), rgba(12,16,26,0.52))",
  backdropFilter: "blur(18px) saturate(1.3)",
  border: "1.5px solid rgba(255,255,255,0.18)",
  boxShadow: "0 20px 50px rgba(0,0,0,0.4)",
};

const useIO = (dur: number, inF = 8, outF = 6) => {
  const f = useCurrentFrame();
  return Math.min(
    interpolate(f, [0, inF], [0, 1], { ...clamp, easing: EASE }),
    interpolate(f, [dur - outF, dur], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) }),
  );
};
const useSp = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (d: number, damping = 13, stiffness = 120) => spring({ frame: f - d, fps, config: { damping, stiffness } });
};
const Low: React.FC<{ dur: number; top?: number; children: React.ReactNode }> = ({ dur, top = LOW, children }) => {
  const p = useIO(dur);
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p, transform: `translateY(${(1 - p) * 50}px) scale(${0.94 + p * 0.06})` }}>
      {children}
    </div>
  );
};

/* simple flags (drawn, no emoji) */
export const FlagUZ: React.FC<{ w?: number }> = ({ w = 120 }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 30 18" style={{ borderRadius: 6, boxShadow: "0 4px 12px rgba(0,0,0,0.35)" }}>
    <rect width={30} height={6} fill="#1EB3E6" />
    <rect y={6} width={30} height={6} fill="white" />
    <rect y={12} width={30} height={6} fill="#1EB53A" />
    <rect y={5.6} width={30} height={0.6} fill="#CE1126" />
    <rect y={11.8} width={30} height={0.6} fill="#CE1126" />
    <circle cx={5} cy={3} r={1.9} fill="white" />
    <circle cx={5.8} cy={3} r={1.7} fill="#1EB3E6" />
  </svg>
);
export const FlagRU: React.FC<{ w?: number }> = ({ w = 120 }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 30 18" style={{ borderRadius: 6, boxShadow: "0 4px 12px rgba(0,0,0,0.35)" }}>
    <rect width={30} height={6} fill="white" />
    <rect y={6} width={30} height={6} fill="#0039A6" />
    <rect y={12} width={30} height={6} fill="#D52B1E" />
  </svg>
);
const FlagEN: React.FC<{ w?: number }> = ({ w = 120 }) => (
  <svg width={w} height={w * 0.6} viewBox="0 0 30 18" style={{ borderRadius: 6, boxShadow: "0 4px 12px rgba(0,0,0,0.35)" }}>
    <rect width={30} height={18} fill="#012169" />
    <path d="M0 0L30 18M30 0L0 18" stroke="white" strokeWidth={3.6} />
    <path d="M0 0L30 18M30 0L0 18" stroke="#C8102E" strokeWidth={1.4} />
    <path d="M15 0v18M0 9h30" stroke="white" strokeWidth={5} />
    <path d="M15 0v18M0 9h30" stroke="#C8102E" strokeWidth={3} />
  </svg>
);
const Check: React.FC<{ ok?: boolean; s?: number; size?: number }> = ({ ok = true, s = 1, size = 52 }) => (
  <div style={{ width: size, height: size, borderRadius: size / 2, background: ok ? GREEN : RED, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${s})`, flexShrink: 0 }}>
    <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
      <path d={ok ? "M5 12.5l4.5 4.5L19 7.5" : "M6 6l12 12M18 6L6 18"} fill="none" stroke="#0B1410" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  </div>
);

/* ---------- HOOK: RUS vs O‘ZBEK ---------- */
export const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const out = interpolate(f, [dur - 6, dur], [1, 0], clamp);
  const l = sp(0, 12, 180);
  const r = sp(4, 12, 180);
  const vs = sp(12, 8, 220);
  const t = sp(20);
  const shake = f >= 12 && f < 20 ? Math.sin(f * 3) * (20 - f) * 0.9 : 0;
  const side = (flag: React.ReactNode, label: string, p: number, dir: number) => (
    <div style={{ ...glass, width: 400, borderRadius: 30, padding: "22px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `translateX(${(1 - p) * dir * 500}px) rotate(${(1 - p) * dir * 10}deg)` }}>
      {flag}
      <span style={{ fontFamily: BEBAS, fontSize: 72, lineHeight: 1, color: "white", letterSpacing: 1, whiteSpace: "nowrap" }}>{N(label)}</span>
    </div>
  );
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.5) 64%, rgba(0,0,0,0.55) 100%)" }} />
      <div style={{ position: "absolute", top: LOW - 30, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 22 }}>
        <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, letterSpacing: 6, color: CYAN, opacity: t, textShadow: SHADOW }}>{N("KIMYOGA TAYYORLANISH")}</div>
        <div style={{ position: "relative", display: "flex", gap: 70, transform: `translateX(${shake}px)` }}>
          {side(<FlagRU w={130} />, "RUS GURUH", l, -1)}
          {side(<FlagUZ w={130} />, "O‘ZBEK GURUH", r, 1)}
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 100, height: 100, marginLeft: -50, marginTop: -50, borderRadius: 50, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${vs})`, boxShadow: `0 0 40px ${GOLD}` }}>
            <span style={{ fontFamily: BEBAS, fontSize: 60, color: "#1A1408" }}>VS</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- "fikrlaydigan tilingizda o‘qing" ---------- */
export const Think: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const pulse = 1 + Math.sin(f / 5) * 0.04;
  const bubble = (txt: string, d: number, x: number) => (
    <div style={{ ...glass, borderRadius: 22, padding: "10px 22px", transform: `scale(${sp(d, 10)}) translateY(${-Math.sin((f + d * 3) / 9) * 6}px)`, marginLeft: x }}>
      <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 36, color: "white" }}>{N(txt)}</span>
    </div>
  );
  return (
    <Low dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <svg width={170} height={170} viewBox="0 0 64 64" style={{ transform: `scale(${sp(0, 10) * pulse})`, filter: `drop-shadow(0 0 18px ${CYAN})` }}>
          <path d="M24 10a10 10 0 0 0-10 10 9 9 0 0 0-6 15 9 9 0 0 0 6 13 9 9 0 0 0 16 4V12a8 8 0 0 0-6-2zM40 10a10 10 0 0 1 10 10 9 9 0 0 1 6 15 9 9 0 0 1-6 13 9 9 0 0 1-16 4V12a8 8 0 0 1 6-2z" fill="none" stroke={CYAN} strokeWidth={3} strokeLinejoin="round" />
          <path d="M22 26c3 0 5 2 5 5M42 26c-3 0-5 2-5 5M20 40c3-2 6-2 8 0M44 40c-3-2-6-2-8 0" fill="none" stroke="white" strokeWidth={2.4} strokeLinecap="round" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {bubble("Qaysi tilda fikrlaysiz?", 6, 0)}
          {bubble("Qaysi tilda gaplashasiz?", 14, 40)}
          <div style={{ fontFamily: BEBAS, fontSize: 78, lineHeight: 1, color: GOLD, transform: `scale(${sp(28, 10)})`, transformOrigin: "left", textShadow: SHADOW }}>{N("O‘SHA TILDA O‘QING")}</div>
        </div>
      </div>
    </Low>
  );
};

/* ---------- Russian level checklist ---------- */
export const Level: React.FC<{ dur: number; at: number[] }> = ({ dur, at }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const items: [string, React.ReactNode][] = [
    ["Ruscha kitob o‘qiy olasizmi?", (
      <svg key="b" width={52} height={52} viewBox="0 0 24 24"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z M12 6v14" fill="none" stroke="white" strokeWidth={1.8} strokeLinejoin="round" /></svg>
    )],
    ["Ruscha film ko‘ra olasizmi?", (
      <svg key="f" width={52} height={52} viewBox="0 0 24 24"><rect x={3} y={6} width={14} height={12} rx={2} fill="none" stroke="white" strokeWidth={1.8} /><path d="M17 10l4-2v8l-4-2z" fill="none" stroke="white" strokeWidth={1.8} strokeLinejoin="round" /></svg>
    )],
  ];
  const res = sp(at[2], 10);
  return (
    <Low dur={dur} top={LOW - 20}>
      <div style={{ ...glass, borderRadius: 32, padding: "22px 30px", display: "flex", flexDirection: "column", gap: 14, width: 860 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <FlagRU w={70} />
          <span style={{ fontFamily: BEBAS, fontSize: 60, color: "white", letterSpacing: 2 }}>{N("RUS TILI DARAJANGIZ")}</span>
        </div>
        {items.map(([t, icon], i) => {
          const s = sp(4 + i * 8);
          const ok = f >= at[i];
          return (
            <div key={t} style={{ display: "flex", alignItems: "center", gap: 18, padding: "10px 16px", borderRadius: 20, background: ok ? "rgba(62,230,168,0.12)" : "rgba(255,255,255,0.06)", border: `1.5px solid ${ok ? GREEN : "rgba(255,255,255,0.1)"}`, opacity: s, transform: `translateX(${(1 - s) * 80}px)` }}>
              {icon}
              <span style={{ flex: 1, fontFamily: INTER, fontWeight: 700, fontSize: 38, color: "white" }}>{N(t)}</span>
              <Check s={sp(at[i], 9)} />
            </div>
          );
        })}
        <div style={{ alignSelf: "center", marginTop: 4, display: "flex", alignItems: "center", gap: 14, background: CYAN, borderRadius: 999, padding: "10px 30px", transform: `scale(${res})` }}>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "#04121A" }}>{N("→ Rus guruh ma’qul")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- Russian literature: unlimited ---------- */
export const Books: React.FC<{ dur: number }> = ({ dur }) => {
  const sp = useSp();
  const colors = ["#4FD1FF", "#FFD166", "#FF7A90", "#3EE6A8", "#A78BFA", "#FFFFFF", "#4FD1FF", "#FFD166", "#FF7A90", "#3EE6A8", "#A78BFA", "#4FD1FF"];
  const inf = sp(40, 9);
  return (
    <Low dur={dur} top={LOW - 10}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 34 }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 260 }}>
          {colors.map((c, i) => {
            const s = sp(i * 2, 11, 200);
            const h = 170 + ((i * 37) % 70);
            return <div key={i} style={{ width: 34, height: h, borderRadius: 5, background: c, opacity: 0.92, transform: `translateY(${(1 - s) * -400}px) rotate(${i % 5 === 4 ? -8 : 0}deg)`, boxShadow: "0 8px 18px rgba(0,0,0,0.35)", border: "2px solid rgba(0,0,0,0.15)" }} />;
          })}
        </div>
        <div style={{ ...glass, borderRadius: 28, padding: "16px 26px", display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${sp(18)})` }}>
          <FlagRU w={90} />
          <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 32, color: "white", marginTop: 8 }}>{N("adabiyotlar")}</span>
          <span style={{ fontFamily: INTER, fontWeight: 300, fontSize: 130, lineHeight: 1, color: CYAN, transform: `scale(${inf}) rotate(${(1 - inf) * -90}deg)`, textShadow: `0 0 24px ${CYAN}` }}>∞</span>
          <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 28, color: "rgba(255,255,255,0.8)", opacity: inf }}>{N("cheklanmagan")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- ranking: EN > RU > UZ ---------- */
export const Rank: React.FC<{ dur: number }> = ({ dur }) => {
  const sp = useSp();
  const cols: [React.ReactNode, string, number, string, number][] = [
    [<FlagRU key="r" w={92} />, "Rus", 2, "#C0C7D6", 150],
    [<FlagEN key="e" w={92} />, "Ingliz", 1, GOLD, 220],
    [<FlagUZ key="u" w={92} />, "O‘zbek", 3, "#C98A5A", 100],
  ];
  const order = [8, 0, 16];
  return (
    <Low dur={dur} top={LOW - 20}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 18 }}>
        {cols.map(([flag, name, place, c, h], i) => {
          const s = sp(order[i], 11);
          return (
            <div key={name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
              <div style={{ transform: `scale(${sp(order[i] + 8, 9)})` }}>{flag}</div>
              <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, color: "white", textShadow: SHADOW }}>{N(name)}</span>
              <div style={{ width: 230, height: h * s, borderRadius: "18px 18px 6px 6px", background: `linear-gradient(180deg, ${c}, rgba(255,255,255,0.08))`, display: "flex", justifyContent: "center", paddingTop: 10, boxShadow: place === 1 ? `0 0 34px ${GOLD}` : "none", overflow: "hidden" }}>
                <span style={{ fontFamily: BEBAS, fontSize: 96, lineHeight: 1, color: "#10131A" }}>{place}</span>
              </div>
            </div>
          );
        })}
      </div>
    </Low>
  );
};

/* ---------- 90% of the world's information in English ---------- */
export const Pct: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const v = interpolate(f, [4, 40], [0, 90], { ...clamp, easing: Easing.out(Easing.cubic) });
  const R = 92;
  const C = 2 * Math.PI * R;
  const spin = f * 0.8;
  return (
    <Low dur={dur}>
      <div style={{ ...glass, borderRadius: 34, padding: "22px 34px", display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ position: "relative", width: 220, height: 220 }}>
          <svg width={220} height={220} viewBox="0 0 220 220" style={{ transform: "rotate(-90deg)" }}>
            <circle cx={110} cy={110} r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth={22} />
            <circle cx={110} cy={110} r={R} fill="none" stroke={CYAN} strokeWidth={22} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - v / 100)} style={{ filter: `drop-shadow(0 0 10px ${CYAN})` }} />
          </svg>
          <svg width={70} height={70} viewBox="0 0 24 24" style={{ position: "absolute", left: 75, top: 75, transform: `rotate(${spin}deg)`, opacity: 0.35 }}>
            <circle cx={12} cy={12} r={10} fill="none" stroke="white" strokeWidth={1.4} />
            <path d="M2 12h20M12 2c3 3 3 17 0 20M12 2c-3 3-3 17 0 20" fill="none" stroke="white" strokeWidth={1.4} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 92, color: "white" }}>{Math.round(v)}%</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 420 }}>
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 42, color: "white", lineHeight: 1.15 }}>{N("dunyodagi ma’lumotlar bazasi")}</span>
          <div style={{ display: "flex", alignItems: "center", gap: 14, transform: `scale(${sp(20, 10)})`, transformOrigin: "left" }}>
            <FlagEN w={80} />
            <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 42, color: CYAN }}>{N("ingliz tilida")}</span>
          </div>
        </div>
      </div>
    </Low>
  );
};

/* ---------- 1st place: Russian (RU vs UZ only) ---------- */
export const First: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const m = sp(0, 8, 200);
  const shine = interpolate(f % 40, [0, 20], [-120, 220], clamp);
  return (
    <Low dur={dur}>
      <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ position: "relative", width: 190, height: 190, borderRadius: 95, background: `radial-gradient(circle at 35% 30%, #FFF1BF, ${GOLD} 55%, #C8901E)`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${m}) rotate(${(1 - m) * -200}deg)`, boxShadow: `0 0 40px ${GOLD}`, border: "6px solid #FFF3CF", overflow: "hidden" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 120, color: "#2A1C04" }}>1</span>
          <div style={{ position: "absolute", top: -40, left: shine, width: 40, height: 280, background: "rgba(255,255,255,0.5)", transform: "rotate(25deg)" }} />
        </div>
        <div style={{ ...glass, borderRadius: 28, padding: "16px 28px", display: "flex", alignItems: "center", gap: 18, transform: `translateX(${(1 - sp(8)) * 120}px)`, opacity: sp(8) }}>
          <FlagRU w={100} />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.8)" }}>{N("birinchi o‘rinda")}</span>
            <span style={{ fontFamily: BEBAS, fontSize: 80, lineHeight: 1, color: "white" }}>{N("RUS TILI")}</span>
          </div>
        </div>
      </div>
    </Low>
  );
};

/* ---------- higher-ed books: RU vs UZ ---------- */
export const Shelf: React.FC<{ dur: number; b: number }> = ({ dur, b }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const ru = interpolate(f, [6, 40], [0, 0.92], { ...clamp, easing: EASE });
  const uz = interpolate(f, [16, 46], [0, 0.3], { ...clamp, easing: EASE });
  const grow = interpolate(f, [b - 70, b], [0, 0.05], clamp); // "harakat qilyapmiz" — inches up a bit
  const warn = sp(b, 9);
  const row = (flag: React.ReactNode, name: string, w: number, c: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
      {flag}
      <span style={{ width: 150, fontFamily: INTER, fontWeight: 700, fontSize: 34, color: "white" }}>{N(name)}</span>
      <div style={{ width: 460, height: 36, borderRadius: 18, background: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
        <div style={{ width: `${w * 100}%`, height: "100%", borderRadius: 18, background: c }} />
      </div>
    </div>
  );
  return (
    <Low dur={dur} top={LOW - 20}>
      <div style={{ ...glass, borderRadius: 32, padding: "22px 32px", display: "flex", flexDirection: "column", gap: 16 }}>
        <span style={{ fontFamily: BEBAS, fontSize: 58, color: CYAN, letterSpacing: 2 }}>{N("OLIY TA’LIM KITOBLARI")}</span>
        {row(<FlagRU key="r" w={70} />, "Ruscha", ru, CYAN)}
        {row(<FlagUZ key="u" w={70} />, "O‘zbekcha", uz + grow, f >= b ? RED : "rgba(255,255,255,0.7)")}
        <div style={{ alignSelf: "flex-end", display: "flex", alignItems: "center", gap: 10, transform: `scale(${warn})`, transformOrigin: "right" }}>
          <Check ok={false} size={44} />
          <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 34, color: RED }}>{N("hali yetarli emas")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- DTM / sertifikat questions: translated from Russian ---------- */
export const Translate: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const fly = (f % 45) / 45;
  const sheet = (title: string, lines: string[], flag: React.ReactNode, d: number) => (
    <div style={{ background: "#FBF7EE", borderRadius: 18, width: 300, padding: "16px 20px", boxShadow: "0 16px 40px rgba(0,0,0,0.45)", transform: `scale(${sp(d, 11)}) rotate(${d ? 3 : -3}deg)` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 26, color: "#9A8F7A" }}>{title}</span>
        {flag}
      </div>
      {lines.map((l) => (
        <div key={l} style={{ fontFamily: INTER, fontWeight: 600, fontSize: 24, color: "#222", lineHeight: 1.45 }}>{l}</div>
      ))}
    </div>
  );
  return (
    <Low dur={dur} top={LOW - 10}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        {sheet("ТЕСТ", ["1. Какой объём…", "2. Масса соли…", "3. Найдите…"], <FlagRU w={54} />, 0)}
        <div style={{ position: "relative", width: 130, height: 90 }}>
          <svg width={130} height={90} viewBox="0 0 130 90">
            <path d="M8 45h100M88 25l22 20-22 20" fill="none" stroke={CYAN} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {[0, 1, 2].map((i) => {
            const t = (fly + i / 3) % 1;
            return <div key={i} style={{ position: "absolute", left: 8 + t * 90, top: 38, width: 14, height: 14, borderRadius: 7, background: "white", opacity: Math.sin(t * Math.PI) }} />;
          })}
          <div style={{ position: "absolute", top: -42, left: -30, right: -30, textAlign: "center", fontFamily: INTER, fontWeight: 800, fontSize: 28, color: CYAN, textShadow: SHADOW }}>{N("tarjima")}</div>
        </div>
        {sheet(N("DTM / SERTIFIKAT"), ["1. Hajmi qancha…", "2. Tuz massasi…", "3. Toping…"], <FlagUZ w={54} />, 12)}
      </div>
    </Low>
  );
};

/* ---------- verdict ---------- */
export const Verdict: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 7, 10], [2.2, 0.94, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const shake = f >= 7 && f < 15 ? Math.sin(f * 3) * (15 - f) : 0;
  return (
    <Low dur={dur}>
      <div style={{ transform: `rotate(-5deg) scale(${s}) translate(${shake}px, ${shake * 0.4}px)`, border: `8px solid ${GREEN}`, borderRadius: 22, padding: "12px 34px", background: "rgba(6,30,20,0.55)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", gap: 20, boxShadow: `0 0 30px rgba(62,230,168,0.4)` }}>
        <FlagRU w={100} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: BEBAS, fontSize: 100, lineHeight: 0.95, color: GREEN, letterSpacing: 3 }}>{N("RUS GURUH ✓")}</span>
          <span style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,0.85)" }}>{N("ozgina rus tilini bilsangiz")}</span>
        </div>
      </div>
    </Low>
  );
};

/* ---------- CTA: which group? write in comments ---------- */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const out = interpolate(f, [dur - 8, dur], [1, 0], clamp);
  const text = N("Men rus guruhda tayyorlanganman!");
  const typed = Math.floor(interpolate(f, [50, 110], [0, text.length], clamp));
  const caret = Math.floor(f / 8) % 2 === 0;
  const opt = (flag: React.ReactNode, name: string, d: number) => (
    <div style={{ ...glass, borderRadius: 999, padding: "14px 30px", display: "flex", alignItems: "center", gap: 14, transform: `scale(${sp(d, 10)})` }}>
      {flag}
      <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 40, color: "white" }}>{N(name)}</span>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 22, opacity: out }}>
      <div style={{ fontFamily: BEBAS, fontSize: 80, color: "white", textShadow: SHADOW, transform: `scale(${sp(0, 10)})` }}>{N("SIZ QAYSI GURUHDA?")}</div>
      <div style={{ display: "flex", gap: 22 }}>
        {opt(<FlagUZ w={64} />, "O‘zbek", 8)}
        {opt(<FlagRU w={64} />, "Rus", 14)}
      </div>
      <div style={{ ...glass, borderRadius: 26, padding: "16px 26px", display: "flex", alignItems: "center", gap: 16, width: 820, opacity: sp(40), transform: `translateY(${(1 - sp(40)) * 40}px)` }}>
        <svg width={50} height={50} viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke={CYAN} strokeWidth={2} strokeLinejoin="round" /></svg>
        <span style={{ fontFamily: INTER, fontWeight: 600, fontSize: 34, color: "white" }}>
          {text.slice(0, typed)}
          <span style={{ opacity: caret ? 1 : 0, color: CYAN }}>|</span>
        </span>
      </div>
    </div>
  );
};

export const Vignette: React.FC = () => (
  <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.28) 64%, rgba(0,0,0,0.18) 100%)" }} />
);
