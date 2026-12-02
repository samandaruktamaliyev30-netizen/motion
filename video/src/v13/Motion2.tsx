import React from "react";
import { Easing, interpolate, random, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { Ico } from "../v8/Motion";
import { LOW } from "./timeline";

/* More expressive motion for "Mijoz pul manbai emas" (user: the glass cards looked too template-like).
   Each insert has its own idea: a 3D coin + stamp, rising hearts, kinetic words, a tipping scale,
   a growing chart, a looping counter. Text keeps a strong dark shadow (white shirt behind). */
const BLUE = "#0A84FF";
const RED = "#FF3B30";
const GOLD = "#FFC93C";
const PINK = "#FF375F";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SH = "0 2px 4px rgba(0,0,0,0.8), 0 6px 22px rgba(0,0,0,0.7)";
const TT = (size: number, weight = 800): React.CSSProperties => ({ fontFamily: INTER, fontSize: size, fontWeight: weight, color: "white", textShadow: SH, whiteSpace: "nowrap", letterSpacing: -0.5 });

const Fade: React.FC<{ dur: number; children: React.ReactNode; top?: number }> = ({ dur, children, top = LOW - 60 }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 7, dur], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: 1 - out, filter: `blur(${out * 10}px)`, transform: `scale(${1 - out * 0.05})` }}>{children}</div>;
};

/* ---------- 1. coin spins in 3D, "Mijoz = pul?" → red XATO stamp ---------- */
export const CoinStamp: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f, fps, config: { damping: 14, stiffness: 120 } });
  const spin = interpolate(f, [0, 30], [540, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const stampAt = 30;
  const st = f < stampAt ? 0 : spring({ frame: f - stampAt, fps, config: { damping: 9, stiffness: 280 } });
  const shake = f > stampAt && f < stampAt + 8 ? Math.sin(f * 6) * (stampAt + 8 - f) * 1.5 : 0;
  const label = interpolate(f, [8, 18], [0, 1], { ...clamp, easing: EASE });
  return (
    <Fade dur={dur}>
      <div style={{ position: "relative", width: 640, height: 300, transform: `translateX(${shake}px)` }}>
        <div style={{ position: "absolute", left: 40, top: 20, width: 240, height: 240, perspective: 900 }}>
          <div style={{ width: "100%", height: "100%", borderRadius: "50%", transform: `rotateY(${spin}deg) scale(${0.4 + inn * 0.6})`, background: "radial-gradient(circle at 35% 30%, #FFF2B0 0%, #FFD24A 35%, #E0A21C 75%, #B9800F 100%)", boxShadow: "inset 0 0 0 10px rgba(255,255,255,0.25), inset 0 -10px 20px rgba(0,0,0,0.25), 0 20px 40px rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 150, color: "#8A5A00", textShadow: "0 2px 0 rgba(255,255,255,0.5)" }}>$</span>
          </div>
        </div>
        <div style={{ position: "absolute", left: 310, top: 60, opacity: label, transform: `translateX(${(1 - label) * 30}px)` }}>
          <div style={TT(64, 900)}>Mijoz =</div>
          <div style={{ ...TT(64, 900), color: GOLD }}>{N("faqat pulmi?")}</div>
        </div>
        <div style={{ position: "absolute", left: 18, top: 92, transform: `rotate(-12deg) scale(${f < stampAt ? 0 : 2.2 - st * 1.2})`, opacity: Math.min(1, st * 2) }}>
          <div style={{ border: `8px solid ${RED}`, borderRadius: 14, padding: "4px 26px", fontFamily: BEBAS, fontSize: 130, letterSpacing: 6, color: RED, background: "rgba(255,255,255,0.12)", textShadow: "0 0 1px rgba(0,0,0,0.3)", boxShadow: "0 10px 30px rgba(0,0,0,0.35)" }}>XATO</div>
        </div>
      </div>
    </Fade>
  );
};

/* ---------- 2. heart beats, small hearts rise, a check draws ("chin dildan yordam … muammosini hal") ---------- */
const HeartPath = "M12 21s-7.5-4.6-9.5-9.3C1 8 3.3 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.6 0 5.9 3.5 4.4 7.2C19.5 16.4 12 21 12 21z";
export const Hearts: React.FC<{ dur: number; at2: number }> = ({ dur, at2 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f, fps, config: { damping: 11, stiffness: 160 } });
  const beat = 1 + Math.max(0, Math.sin(f * 0.32)) * 0.09;
  const t1 = interpolate(f, [6, 16], [0, 1], { ...clamp, easing: EASE });
  const t2 = interpolate(f, [at2, at2 + 10], [0, 1], { ...clamp, easing: EASE });
  const check = interpolate(f, [at2 + 4, at2 + 16], [0, 1], { ...clamp, easing: EASE });
  return (
    <Fade dur={dur}>
      <div style={{ position: "relative", width: 900, height: 330 }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const life = ((f + i * 11) % 60) / 60;
          const x = 120 + random(`hx${i}`) * 200;
          const s = 22 + random(`hs${i}`) * 26;
          return (
            <svg key={i} width={s} height={s} viewBox="0 0 24 24" style={{ position: "absolute", left: x, top: 240 - life * 240, opacity: Math.sin(life * Math.PI) * inn * 0.9, transform: `rotate(${(random(`hr${i}`) - 0.5) * 40}deg)` }}>
              <path fill={i % 3 ? PINK : "#FF8FA6"} d={HeartPath} />
            </svg>
          );
        })}
        <svg width={190} height={190} viewBox="0 0 24 24" style={{ position: "absolute", left: 120, top: 80, transform: `scale(${inn * beat})`, filter: "drop-shadow(0 10px 26px rgba(255,55,95,0.6))" }}>
          <path fill={PINK} d={HeartPath} />
        </svg>
        <div style={{ position: "absolute", left: 350, top: 70, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ ...TT(34, 700), opacity: t1 * 0.9 }}>{N("Ba’zi tadbirkorlar")}</div>
          <div style={{ ...TT(54, 900), opacity: t1, transform: `translateY(${(1 - t1) * 20}px)` }}>{N("chin dildan")}</div>
          <div style={{ ...TT(54, 900), opacity: t1, transform: `translateY(${(1 - t1) * 20}px)` }}>{N("yordam beradi")}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, opacity: t2, transform: `translateY(${(1 - t2) * 20}px)` }}>
            <svg width={48} height={48} viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="11" fill="#30D158" />
              <path d="M7 12.5l3.2 3.2L17.2 8.8" fill="none" stroke="white" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - check} />
            </svg>
            <span style={TT(40, 800)}>{N("muammosini hal qiladi")}</span>
          </div>
        </div>
      </div>
    </Fade>
  );
};

/* ---------- 3. kinetic words: "Lekin mijoz ahmoq emas." ---------- */
export const Kinetic: React.FC<{ dur: number; words: { w: string; at: number; big?: boolean }[] }> = ({ dur, words }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <Fade dur={dur} top={LOW - 20}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "baseline", gap: "0 22px", maxWidth: 980 }}>
        {words.map((w, i) => {
          const s = f < w.at ? 0 : spring({ frame: f - w.at, fps, config: { damping: 11, stiffness: 240, mass: 0.7 } });
          return (
            <span key={i} style={{ display: "inline-block", fontFamily: w.big ? BEBAS : INTER, fontWeight: w.big ? 400 : 900, fontSize: w.big ? 170 : 84, lineHeight: 1, color: w.big ? GOLD : "white", textShadow: SH, opacity: Math.min(1, s * 1.5), transform: `scale(${f < w.at ? 1.8 : 1.8 - s * 0.8})`, filter: `blur(${(1 - Math.min(1, s)) * 8}px)` }}>
              {N(w.w)}
            </span>
          );
        })}
      </div>
    </Fade>
  );
};

/* ---------- 4. tipping scale: "Ehtiyoj" vs "Pul" + an eye opening ("darrov sezadi") ---------- */
export const Scale: React.FC<{ dur: number; b: number; see: number }> = ({ dur, b, see }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f, fps, config: { damping: 14, stiffness: 140 } });
  // tilts toward "Ehtiyoj" first, wobbles when "Pul" lands, then settles toward the need
  const tilt = interpolate(f, [0, 14, b, b + 10, b + 22, see], [0, -10, -10, 8, -3, -6], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const eye = interpolate(f, [see, see + 10], [0, 1], { ...clamp, easing: EASE });
  const pan = (label: string, x: number, color: string, show: number) => (
    <div style={{ position: "absolute", left: x - 120, top: 150 + Math.sin((tilt * Math.PI) / 180) * (x - 360) * -1, width: 240, display: "flex", flexDirection: "column", alignItems: "center", opacity: show }}>
      <div style={{ width: 2, height: 50, background: "rgba(255,255,255,0.8)" }} />
      <div style={{ width: 220, height: 22, borderRadius: "0 0 110px 110px", background: "linear-gradient(180deg, rgba(255,255,255,0.85), rgba(200,210,225,0.7))", boxShadow: "0 8px 18px rgba(0,0,0,0.35)" }} />
      <div style={{ marginTop: 8, padding: "6px 20px", borderRadius: 12, background: color }}>
        <span style={{ ...TT(40, 900), textShadow: "none" }}>{N(label)}</span>
      </div>
    </div>
  );
  return (
    <Fade dur={dur} top={LOW - 110}>
      <div style={{ position: "relative", width: 720, height: 360, opacity: Math.min(1, inn * 1.4), transform: `scale(${0.85 + inn * 0.15})` }}>
        {/* stand */}
        <div style={{ position: "absolute", left: 356, top: 100, width: 8, height: 230, background: "rgba(255,255,255,0.85)", borderRadius: 4 }} />
        <div style={{ position: "absolute", left: 290, top: 322, width: 140, height: 14, background: "rgba(255,255,255,0.85)", borderRadius: 7 }} />
        {/* beam */}
        <div style={{ position: "absolute", left: 120, top: 146, width: 480, height: 8, background: "white", borderRadius: 4, transform: `rotate(${tilt}deg)`, boxShadow: "0 4px 12px rgba(0,0,0,0.35)" }} />
        {pan("Ehtiyoj", 120, BLUE, 1)}
        {pan("Pul", 600, "#B9800F", f >= b ? 1 : 0.25)}
        {/* eye */}
        <div style={{ position: "absolute", left: 300, top: 18, width: 120, height: 80, borderRadius: 40, background: "rgba(10,14,24,0.6)", border: "1.5px solid rgba(255,255,255,0.5)", display: "flex", alignItems: "center", justifyContent: "center", opacity: Math.min(1, eye * 2) }}>
          <svg width={86} height={60} viewBox="0 0 24 16" fill="none" stroke="white" strokeWidth={1.6} strokeLinecap="round">
            <path d={`M1 8 Q12 ${8 - 7 * eye} 23 8`} />
            <path d={`M1 8 Q12 ${8 + 7 * eye} 23 8`} />
            <circle cx="12" cy="8" r={3.2 * eye} fill="white" />
          </svg>
        </div>
      </div>
      <div style={{ ...TT(46, 900), opacity: eye, transform: `translateY(${(1 - eye) * 14}px)` }}>{N("Mijoz darrov sezadi")}</div>
    </Fade>
  );
};

/* ---------- 5. growing chart: sifat · ishonch · obro' ---------- */
export const Chart: React.FC<{ dur: number; at: [number, number, number] }> = ({ dur, at: times }) => {
  const f = useCurrentFrame();
  const labels = ["Xizmat\nsifati", "Mijozlar\nishonchi", "Biznes\nobro‘si"];
  const targets = [72, 86, 100];
  return (
    <Fade dur={dur} top={LOW - 150}>
      <div style={{ position: "relative", width: 760, height: 430, padding: "0 30px" }}>
        <div style={{ position: "absolute", left: 30, right: 30, bottom: 96, height: 3, background: "rgba(255,255,255,0.8)", borderRadius: 2 }} />
        <div style={{ position: "absolute", left: 60, right: 60, bottom: 99, display: "flex", justifyContent: "space-around", alignItems: "flex-end", height: 320 }}>
          {labels.map((l, i) => {
            const g = interpolate(f, [times[i], times[i] + 24], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
            const h = (targets[i] / 100) * 290 * g;
            return (
              <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
                <span style={{ ...TT(40, 900), opacity: g }}>+{Math.round(targets[i] * g)}%</span>
                <div style={{ width: 130, height: h, borderRadius: "16px 16px 4px 4px", background: `linear-gradient(180deg, #5AC8FA, ${BLUE})`, boxShadow: `0 0 30px ${BLUE}88, inset 0 2px 0 rgba(255,255,255,0.5)` }} />
              </div>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: 60, right: 60, bottom: 0, display: "flex", justifyContent: "space-around" }}>
          {labels.map((l, i) => {
            const g = interpolate(f, [times[i], times[i] + 10], [0, 1], clamp);
            return <div key={i} style={{ ...TT(30, 800), whiteSpace: "pre", textAlign: "center", width: 180, opacity: g, lineHeight: 1.1 }}>{N(l)}</div>;
          })}
        </div>
      </div>
    </Fade>
  );
};

/* ---------- 6. loop + counter: "qayta-qayta sotib oladi" ---------- */
export const Loop: React.FC<{ dur: number; again: number }> = ({ dur, again }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f, fps, config: { damping: 14, stiffness: 140 } });
  const rot = f * 5;
  const steps = ["1×", "2×", "3×", "∞"];
  const k = f < again ? 0 : Math.min(3, Math.floor((f - again) / 7) + 1);
  const pop = f < again ? 0 : interpolate((f - again) % 7, [0, 3, 6], [1.3, 0.95, 1], clamp);
  return (
    <Fade dur={dur} top={LOW - 80}>
      <div style={{ display: "flex", alignItems: "center", gap: 30, opacity: Math.min(1, inn * 1.4), transform: `scale(${0.85 + inn * 0.15})` }}>
        <div style={{ position: "relative", width: 230, height: 230 }}>
          <svg width={230} height={230} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth={1.4} strokeLinecap="round" style={{ transform: `rotate(${rot}deg)`, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))" }}>
            <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" /><path d="M4 4v4h4" /><path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" /><path d="M20 20v-4h-4" />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ ...TT(k === 3 ? 96 : 78, 900), color: GOLD, transform: `scale(${pop || 1})` }}>{f < again ? "" : steps[k]}</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span style={TT(40, 700)}>{N("Ishonchini qozonsangiz,")}</span>
          <div style={{ display: "flex", gap: 8, height: 64 }}>
            {[0, 1, 2, 3].map((i) => {
              const s = f < again + i * 7 ? 0 : spring({ frame: f - again - i * 7, fps, config: { damping: 9, stiffness: 260 } });
              return (
                <div key={i} style={{ transform: `scale(${s})` }}>
                  <Ico size={60} w={1.8}><path d="M5 8h14l-1.2 12H6.2z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></Ico>
                </div>
              );
            })}
          </div>
          <span style={{ ...TT(48, 900), opacity: f >= again ? 1 : 0 }}>{N("qayta-qayta sotib oladi")}</span>
        </div>
      </div>
    </Fade>
  );
};
