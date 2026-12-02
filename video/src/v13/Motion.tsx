import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS, CAVEAT } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { Appear, CheckCircle, glass, Ico, Low, T, useAppear } from "../v8/Motion";
import { LOW, SEAM } from "./timeline";

const BLUE = "#0A84FF";
const RED = "#FF453A";
const GOLD = "#FFD24A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const darkGlass = (r = 24): React.CSSProperties => ({ ...glass(r), background: "linear-gradient(135deg, rgba(10,14,24,0.6), rgba(10,14,24,0.38))" });

/* ---------- title — user's reference ("Boy oilada tug'ilish bu / KATTA / ustunlik"):
   small line, huge condensed caps, a glowing yellow handwritten line overlapping it ---------- */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const l1 = interpolate(f, [2, 12], [0, 1], { ...clamp, easing: EASE });
  const big = spring({ frame: f - 6, fps, config: { damping: 15, stiffness: 140 } });
  const write = interpolate(f, [18, 40], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const glow = 0.75 + Math.sin(f * 0.25) * 0.25;
  const outAt = dur - 9;
  const o = interpolate(f, [outAt, outAt + 9], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const back = Math.min(interpolate(f, [0, 6], [0, 1], clamp), 1 - o);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: LOW - 160, bottom: 0, background: "linear-gradient(180deg, transparent, rgba(3,6,10,0.55) 35%, rgba(3,6,10,0.7))", opacity: back }} />
      <div style={{ position: "absolute", top: LOW - 60, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - o, filter: `blur(${o * 12}px)`, transform: `scale(${1 - o * 0.06})` }}>
        <div style={{ fontFamily: INTER, fontWeight: 500, fontSize: 46, color: "rgba(255,255,255,0.95)", letterSpacing: 0.5, textShadow: "0 3px 14px rgba(0,0,0,0.6)", opacity: l1, transform: `translateY(${(1 - l1) * 18}px)` }}>
          Biznesdagi eng katta
        </div>
        <div style={{ position: "relative", marginTop: -6 }}>
          <div
            style={{
              fontFamily: BEBAS,
              fontSize: 210,
              lineHeight: 0.9,
              letterSpacing: 2,
              color: "white",
              textShadow: "0 8px 30px rgba(0,0,0,0.55)",
              opacity: Math.min(1, big * 1.4),
              transform: `scale(${1.25 - big * 0.25})`,
              filter: `blur(${(1 - Math.min(1, big)) * 10}px)`,
            }}
          >
            XATOLARDAN
          </div>
          <div
            style={{
              position: "absolute",
              right: -20,
              bottom: -58,
              fontFamily: CAVEAT,
              fontWeight: 700,
              fontSize: 120,
              lineHeight: 1,
              color: GOLD,
              transform: "rotate(-6deg)",
              clipPath: `inset(-20% ${(1 - write) * 100}% -20% -5%)`,
              textShadow: `0 0 ${18 * glow}px rgba(255,210,74,0.85), 0 0 ${42 * glow}px rgba(255,190,40,0.55), 0 4px 10px rgba(0,0,0,0.5)`,
            }}
          >
            biri bu…
          </div>
        </div>
      </div>
    </>
  );
};

/* ---------- "mijozga faqat pul manbai sifatida qarash" ---------- */
export const Money: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cross = interpolate(f, [26, 36], [0, 1], { ...clamp, easing: EASE });
  const eq = useAppear(10);
  return (
    <Low dur={dur} top={LOW - 30} gap={14}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Appear delay={0}>
          <div style={{ ...darkGlass(30), width: 240, padding: "20px 0 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <Ico size={84} w={1.5}><circle cx="12" cy="8.5" r="4" /><path d="M4.8 20.5c0-3.8 3.2-6.2 7.2-6.2s7.2 2.4 7.2 6.2" /></Ico>
            <span style={T(38, 700)}>Mijoz</span>
          </div>
        </Appear>
        <div style={{ position: "relative", opacity: Math.min(1, eq * 1.3), transform: `scale(${0.6 + eq * 0.4})` }}>
          <span style={{ ...T(90, 800) }}>=</span>
          <svg width={90} height={90} style={{ position: "absolute", left: -6, top: 6 }}>
            <line x1={10} y1={80} x2={10 + 70 * cross} y2={80 - 70 * cross} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </svg>
        </div>
        <Appear delay={8}>
          <div style={{ ...darkGlass(30), width: 240, padding: "20px 0 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 56, color: "#111" }}>$</span>
            </div>
            <span style={T(38, 700)}>{N("Pul manbai")}</span>
          </div>
        </Appear>
      </div>
    </Low>
  );
};

/* ---------- 1st kind: "chin dildan yordam berishga … muammosini hal qilishga" ---------- */
export const Help: React.FC<{ dur: number; at2: number }> = ({ dur, at2 }) => {
  const f = useCurrentFrame();
  const beat = 1 + Math.max(0, Math.sin(f * 0.35)) * 0.07;
  return (
    <Low dur={dur} top={LOW - 30} gap={14}>
      <Appear delay={0}>
        <div style={{ ...glass(999), padding: "8px 26px" }}><span style={T(32, 700)}>{N("Ba’zi tadbirkorlar")}</span></div>
      </Appear>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Appear delay={6}>
          <div style={{ ...darkGlass(24), display: "flex", alignItems: "center", gap: 16, padding: "14px 26px", width: 760 }}>
            <svg width={52} height={52} viewBox="0 0 24 24" style={{ transform: `scale(${beat})` }}>
              <path fill="#FF375F" d="M12 21s-7.5-4.6-9.5-9.3C1 8 3.3 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.6 0 5.9 3.5 4.4 7.2C19.5 16.4 12 21 12 21z" />
            </svg>
            <span style={T(40, 700)}>{N("chin dildan yordam beradi")}</span>
          </div>
        </Appear>
        <Appear delay={at2}>
          <div style={{ ...darkGlass(24), display: "flex", alignItems: "center", gap: 16, padding: "14px 26px", width: 760 }}>
            <CheckCircle size={52} k={interpolate(f, [at2 + 5, at2 + 14], [0, 1], clamp)} />
            <span style={T(40, 700)}>{N("muammosini hal qiladi")}</span>
          </div>
        </Appear>
      </div>
    </Low>
  );
};

/* ---------- seam label for the 2nd kind ("tezroq sotish va pulini olish") ---------- */
export const Seam: React.FC<{ dur: number; label: string }> = ({ dur, label }) => {
  const f = useCurrentFrame();
  const s = useAppear(2);
  const out = interpolate(f, [dur - 6, dur], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: SEAM - 34, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, s * 1.3) * (1 - out), transform: `scale(${0.85 + s * 0.15})` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "8px 26px 8px 10px", borderRadius: 14, background: "rgba(255,255,255,0.96)", boxShadow: "0 8px 20px rgba(0,0,0,0.3)" }}>
        <div style={{ width: 48, height: 48, borderRadius: 24, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 30, color: "#111" }}>$</span>
        </div>
        <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: 36, color: "#14161A" }}>{N(label)}</span>
      </div>
    </div>
  );
};

/* ---------- "ehtiyoji muhimmi yoki puli muhimmi — darrov sezadi" ---------- */
export const Sense: React.FC<{ dur: number; b: number; see: number }> = ({ dur, b, see }) => {
  const f = useCurrentFrame();
  const open = interpolate(f, [see, see + 8], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur} top={LOW - 30} gap={16}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Appear delay={0}>
          <div style={{ ...darkGlass(999), padding: "14px 30px" }}><span style={T(42, 800)}>Ehtiyoji?</span></div>
        </Appear>
        <Appear delay={b - 6}>
          <span style={{ ...T(34, 600), opacity: 0.85 }}>yoki</span>
        </Appear>
        <Appear delay={b}>
          <div style={{ ...darkGlass(999), padding: "14px 30px" }}><span style={T(42, 800)}>Puli?</span></div>
        </Appear>
      </div>
      <Appear delay={see}>
        <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 14, padding: "10px 28px 10px 12px", background: `linear-gradient(135deg, ${BLUE}dd, ${BLUE}aa)` }}>
          <svg width={52} height={52} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.8} strokeLinecap="round">
            <path d={`M2 12 Q12 ${12 - 8 * open} 22 12`} />
            <path d={`M2 12 Q12 ${12 + 8 * open} 22 12`} />
            <circle cx="12" cy="12" r={3 * open} fill="white" />
          </svg>
          <span style={T(40, 800)}>{N("Mijoz darrov sezadi")}</span>
        </div>
      </Appear>
    </Low>
  );
};

/* ---------- "xizmat sifati, mijozlar ishonchi va biznes obro'si oshadi" ---------- */
export const Grow: React.FC<{ dur: number; at: [number, number, number] }> = ({ dur, at: times }) => {
  const f = useCurrentFrame();
  const labels = ["Xizmat sifati", "Mijozlar ishonchi", "Biznes obro‘si"];
  return (
    <Low dur={dur} top={LOW - 40} gap={12}>
      {labels.map((l, i) => {
        const up = interpolate(f, [times[i] + 4, times[i] + 22], [0, 1], { ...clamp, easing: EASE });
        return (
          <Appear key={i} delay={times[i]}>
            <div style={{ ...darkGlass(24), width: 720, display: "flex", alignItems: "center", gap: 18, padding: "14px 24px" }}>
              <div style={{ width: 54, height: 54, borderRadius: 27, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Ico size={32} w={2.4}><path d="M12 19V5" /><path d="M6 11l6-6 6 6" /></Ico>
              </div>
              <span style={{ ...T(40, 700), flex: 1 }}>{N(l)}</span>
              <div style={{ width: 150, height: 10, borderRadius: 5, background: "rgba(255,255,255,0.2)", overflow: "hidden" }}>
                <div style={{ width: `${30 + up * 70}%`, height: "100%", background: "white", borderRadius: 5 }} />
              </div>
            </div>
          </Appear>
        );
      })}
    </Low>
  );
};

/* ---------- "bir marta aldash mumkin … qayta-qayta sotib oladi" ---------- */
export const Trust: React.FC<{ dur: number; again: number }> = ({ dur, again }) => {
  const f = useCurrentFrame();
  const spin = interpolate(f, [again, again + 40], [0, 360], clamp);
  return (
    <Low dur={dur} top={LOW - 30} gap={14}>
      <Appear delay={0}>
        <div style={{ ...darkGlass(24), display: "flex", alignItems: "center", gap: 16, padding: "14px 26px", width: 760 }}>
          <div style={{ width: 54, height: 54, borderRadius: 27, background: GOLD, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico size={32} w={2.2} color="#111"><path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></Ico>
          </div>
          <span style={T(40, 700)}>{N("Ishonchini qozonsangiz…")}</span>
        </div>
      </Appear>
      <Appear delay={again}>
        <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 14, padding: "10px 30px 10px 12px", background: `linear-gradient(135deg, ${BLUE}dd, ${BLUE}aa)` }}>
          <div style={{ transform: `rotate(${spin}deg)` }}>
            <Ico size={50} w={2.2}><path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" /><path d="M4 4v4h4" /><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" /><path d="M20 20v-4h-4" /></Ico>
          </div>
          <span style={T(42, 800)}>{N("qayta-qayta sotib oladi")}</span>
        </div>
      </Appear>
    </Low>
  );
};

/* ---------- CTA: comment box ---------- */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const text = N("Mening fikrim...");
  const shown = Math.max(0, Math.min(text.length, Math.floor((f - 10) / 2)));
  const caret = Math.floor(f / 8) % 2 === 0;
  const sendAt = 10 + text.length * 2 + 4;
  const k = interpolate(f, [sendAt, sendAt + 10], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur + 12} top={LOW - 20} gap={16}>
      <Appear delay={0}>
        <span style={T(46, 700)}>{N("Siz qanday fikrdasiz?")}</span>
      </Appear>
      <Appear delay={4}>
        <div style={{ ...darkGlass(999), width: 760, display: "flex", alignItems: "center", gap: 16, padding: "14px 14px 14px 32px" }}>
          <div style={{ flex: 1, ...T(40, 600), display: "flex", alignItems: "center", height: 64 }}>
            {text.slice(0, shown)}
            <span style={{ width: 3, height: 42, marginLeft: 4, background: "white", opacity: caret ? 1 : 0 }} />
          </div>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {k > 0 ? <CheckCircle size={56} k={k} /> : <Ico size={38} w={2.2}><path d="M5 12h13M13 6l6 6-6 6" /></Ico>}
          </div>
        </div>
      </Appear>
    </Low>
  );
};
