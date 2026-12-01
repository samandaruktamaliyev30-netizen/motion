import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { Appear, CheckCircle, glass, Ico, Low, T, useAppear } from "../v8/Motion";
import { LOW } from "./timeline";

// Apple-style family: clear glass, thin white frame, one blue accent (+ gold for the book).
const BLUE = "#0A84FF";
const RED = "#FF453A";
const YELLOW = "#FFD60A";
const GOLD = "#E8B95A";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/* ---------- title (new style for this video): frameless kinetic type — words slam in,
   a yellow marker swipes behind "TEZ", words slide down and blur out at 3 s ---------- */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const outAt = dur - 10;
  const lines: { w: string; d: number; size: number; mark?: boolean }[][] = [
    [{ w: "NEGA", d: 0, size: 84 }, { w: "BIZNESLAR", d: 4, size: 84 }],
    [{ w: "TEZ", d: 9, size: 80, mark: true }, { w: "RIVOJLANMAYDI", d: 13, size: 80 }],
  ];
  const shake = f > 9 && f < 15 ? Math.sin(f * 7) * (15 - f) * 0.8 : 0;
  const back = Math.min(interpolate(f, [0, 6], [0, 1], clamp), interpolate(f, [outAt + 2, dur], [1, 0], clamp));
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: LOW - 120, bottom: 0, background: "linear-gradient(180deg, transparent, rgba(4,6,12,0.55) 35%, rgba(4,6,12,0.7))", opacity: back }} />
      <div style={{ position: "absolute", top: LOW - 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, transform: `translateX(${shake}px)` }}>
        {lines.map((line, li) => (
          <div key={li} style={{ display: "flex", gap: 22 }}>
            {line.map((w, wi) => {
              const s = spring({ frame: f - w.d, fps, config: { damping: 12, stiffness: 260, mass: 0.7 } });
              const o = interpolate(f, [outAt + li * 2 + wi, outAt + li * 2 + wi + 8], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
              const mk = interpolate(f, [w.d + 3, w.d + 10], [0, 1], { ...clamp, easing: EASE });
              return (
                <div key={wi} style={{ position: "relative", padding: w.mark ? "0 14px" : 0 }}>
                  {w.mark ? (
                    <div style={{ position: "absolute", left: 0, right: 0, top: "18%", bottom: "8%", background: YELLOW, borderRadius: 10, transformOrigin: "left center", transform: `scaleX(${mk * (1 - o)}) skewX(-8deg) rotate(-2deg)` }} />
                  ) : null}
                  <div
                    style={{
                      position: "relative",
                      fontFamily: INTER,
                      fontWeight: 900,
                      fontSize: w.size,
                      letterSpacing: -2,
                      lineHeight: 1.05,
                      color: w.mark ? "#111317" : "white",
                      textShadow: w.mark ? "none" : "0 6px 24px rgba(0,0,0,0.55)",
                      opacity: f < w.d ? 0 : Math.min(1, s * 1.5) * (1 - o),
                      transform: `scale(${f < w.d ? 1.8 : 1.8 - s * 0.8}) translateY(${o * 60}px)`,
                      filter: `blur(${(1 - Math.min(1, s)) * 10 + o * 12}px)`,
                    }}
                  >
                    {w.w}
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
};

/* ---------- "necha foizi?" — a ring that searches for the number ---------- */
export const Percent: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const R = 92;
  const C = 2 * Math.PI * R;
  const sweep = 0.15 + (Math.sin(f * 0.09) * 0.5 + 0.5) * 0.7;
  const q = 1 + Math.sin(f * 0.2) * 0.05;
  return (
    <Low dur={dur} top={LOW - 40} gap={16}>
      <Appear delay={0}>
        <div style={{ ...glass(999), padding: "10px 30px" }}><span style={T(38, 700)}>{N("Ulardan necha foizi?")}</span></div>
      </Appear>
      <Appear delay={5}>
        <div style={{ position: "relative", width: 230, height: 230 }}>
          <div style={{ ...glass(999), position: "absolute", inset: 0 }} />
          <svg width={230} height={230} style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
            <circle cx={115} cy={115} r={R} fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth={12} />
            <circle cx={115} cy={115} r={R} fill="none" stroke={BLUE} strokeWidth={12} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - sweep)} style={{ filter: `drop-shadow(0 0 10px ${BLUE})` }} />
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}>
            <span style={{ ...T(96, 800), letterSpacing: -3 }}>?%</span>
          </div>
        </div>
      </Appear>
      <div style={{ display: "flex", gap: 14 }}>
        <Appear delay={40}>
          <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 10, padding: "10px 24px 10px 12px" }}>
            <div style={{ width: 46, height: 46, borderRadius: 23, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Ico size={28} w={2.4}><path d="M4 16l5-5 4 4 7-7" /><path d="M15 8h5v5" /></Ico>
            </div>
            <span style={T(34, 700)}>{N("daromadi o‘sgan")}</span>
          </div>
        </Appear>
      </div>
    </Low>
  );
};

/* ---------- "bir kun ishga bormasa ham ta'sir qiladi" ---------- */
export const DayOff: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const cross = interpolate(f, [10, 18], [0, 1], { ...clamp, easing: EASE });
  const drop = interpolate(f, [18, 40], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const path = "M20 40 L90 52 L150 36 L200 48 L260 110 L330 150";
  return (
    <Low dur={dur} top={LOW - 40} gap={16}>
      <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
        <Appear delay={0}>
          <div style={{ ...glass(30), width: 210, height: 210, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 48, background: RED, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ ...T(24, 800), textShadow: "none", letterSpacing: 3 }}>{N("ISH KUNI")}</span>
            </div>
            <span style={{ ...T(96, 800), marginTop: 40 }}>1</span>
            <svg width={210} height={210} style={{ position: "absolute", inset: 0 }}>
              <line x1={40} y1={70} x2={40 + 130 * cross} y2={70 + 120 * cross} stroke={RED} strokeWidth={9} strokeLinecap="round" />
              <line x1={170} y1={70} x2={170 - 130 * cross} y2={70 + 120 * cross} stroke={RED} strokeWidth={9} strokeLinecap="round" />
            </svg>
          </div>
        </Appear>
        <Appear delay={8}>
          <div style={{ ...glass(30), width: 380, height: 210, position: "relative" }}>
            <svg width={380} height={210} style={{ position: "absolute", left: 10, top: 20 }}>
              <path d={path} pathLength={1} stroke={RED} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - drop} style={{ filter: `drop-shadow(0 0 8px ${RED})` }} />
            </svg>
            <div style={{ position: "absolute", left: 22, bottom: 14 }}><span style={T(30, 700)}>{N("biznes to‘xtaydi")}</span></div>
          </div>
        </Appear>
      </div>
    </Low>
  );
};

/* ---------- "to'g'ri tizim qura olmaganidan" ---------- */
export const NoSystem: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const slash = interpolate(f, [12, 20], [0, 1], { ...clamp, easing: EASE });
  return (
    <Low dur={dur} top={LOW - 30} gap={16}>
      <Appear delay={0}>
        <div style={{ ...glass(36), display: "flex", alignItems: "center", gap: 22, padding: "20px 34px" }}>
          <div style={{ position: "relative", width: 110, height: 110 }}>
            <div style={{ transform: `rotate(${f * 2 * (1 - slash)}deg)` }}>
              <Ico size={110} w={1.5}>
                <circle cx="12" cy="12" r="3.2" />
                <path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
                <circle cx="12" cy="12" r="6.5" />
              </Ico>
            </div>
            <svg width={110} height={110} style={{ position: "absolute", inset: 0 }}>
              <line x1={12} y1={12} x2={12 + 86 * slash} y2={12 + 86 * slash} stroke={RED} strokeWidth={8} strokeLinecap="round" />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ ...T(30, 600), opacity: 0.85 }}>{N("Sabab:")}</span>
            <span style={T(52, 800)}>{N("tizim yo‘q")}</span>
          </div>
        </div>
      </Appear>
    </Low>
  );
};

/* ---------- the book ("ensiklopediya"): 15-year badge → book swings in (3D) with a gold glow ---------- */
export const Book: React.FC<{ dur: number; bookAt: number; infoAt: number }> = ({ dur, bookAt, infoAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = f < bookAt ? 0 : spring({ frame: f - bookAt, fps, config: { damping: 14, stiffness: 90, mass: 1.1 } });
  const years = Math.round(interpolate(f, [4, 30], [0, 15], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const float = Math.sin((f - bookAt) * 0.07) * 8;
  const sway = Math.sin((f - bookAt) * 0.04) * 6;
  const shine = interpolate(f, [bookAt + 18, bookAt + 48], [-60, 160], clamp);
  const glow = 0.55 + Math.sin(f * 0.08) * 0.15;
  const out = interpolate(f, [dur - 8, dur], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", top: LOW - 200, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: 1 - out, filter: `blur(${out * 10}px)` }}>
      {/* 15 years */}
      <Appear delay={0}>
        <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 12, padding: "8px 26px 8px 10px" }}>
          <div style={{ width: 62, height: 62, borderRadius: 31, background: `linear-gradient(160deg, #F5D28A, ${GOLD})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 30, color: "#2A1E05" }}>{years}</span>
          </div>
          <span style={T(36, 700)}>{N("yillik tajriba asosida")}</span>
        </div>
      </Appear>
      {/* book */}
      <div style={{ position: "relative", width: 460, height: 650, perspective: 1600, opacity: Math.min(1, b * 1.5) }}>
        <div style={{ position: "absolute", left: "50%", top: "52%", width: 760, height: 760, marginLeft: -380, marginTop: -380, borderRadius: "50%", background: `radial-gradient(circle, rgba(245,200,110,${glow}) 0%, rgba(232,185,90,0.25) 35%, transparent 65%)`, transform: `scale(${0.6 + b * 0.4})`, filter: "blur(10px)" }} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - b) * 380 + float}px) rotateY(${-55 * (1 - b) + sway}deg) rotateZ(${(1 - b) * -10}deg) scale(${0.6 + b * 0.4})`, transformStyle: "preserve-3d" }}>
          <Img src={staticFile("v11/book.png")} style={{ width: "100%", height: "100%", objectFit: "contain", filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.6))" }} />
          <div style={{ position: "absolute", inset: "4% 6% 4% 14%", overflow: "hidden", borderRadius: 6 }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "26%", background: "linear-gradient(90deg, transparent, rgba(255,240,200,0.45), transparent)", transform: "skewX(-18deg)" }} />
          </div>
        </div>
      </div>
      {/* what's inside */}
      <div style={{ marginTop: -40 }}>
        <Appear delay={infoAt}>
          <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 12, padding: "10px 28px 10px 12px" }}>
            <CheckCircle size={46} k={interpolate(f, [infoAt + 5, infoAt + 14], [0, 1], clamp)} />
            <span style={T(34, 700)}>{N("Tizimlashtirish bo‘yicha barcha ma’lumotlar")}</span>
          </div>
        </Appear>
      </div>
    </div>
  );
};

/* ---------- CTA: press the button below ---------- */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const bounce = Math.abs(Math.sin(f * 0.18)) * 18;
  const tap = 40;
  const press = interpolate(f, [tap - 3, tap, tap + 6], [1, 0.9, 1], clamp);
  const ripple = interpolate(f, [tap, tap + 16], [0, 1], clamp);
  const s = useAppear(6);
  return (
    <Low dur={dur + 12} top={LOW - 20} gap={14}>
      <Appear delay={0}>
        <span style={T(42, 700)}>{N("Ensiklopediyani sotib olish uchun")}</span>
      </Appear>
      <div style={{ position: "relative", opacity: Math.min(1, s * 1.3), transform: `scale(${(0.9 + s * 0.1) * press})` }}>
        <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 16, padding: "16px 40px 16px 16px", background: f >= tap ? `linear-gradient(135deg, ${GOLD}ee, #C9962F)` : undefined }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: f >= tap ? "white" : GOLD, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico size={36} w={2.4} color={f >= tap ? "#8A6418" : "white"}><path d="M6 6h15l-1.5 9h-12z" /><path d="M6 6L5 3H2" /><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /></Ico>
          </div>
          <span style={T(44, 800)}>{N("Pastdagi tugmani bosing")}</span>
        </div>
        {f >= tap ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 140, height: 140, marginLeft: -70, marginTop: -70, borderRadius: 70, border: "3px solid white", opacity: 1 - ripple, transform: `scale(${0.5 + ripple * 2.4})` }} /> : null}
      </div>
      <div style={{ transform: `translateY(${bounce}px)`, opacity: Math.min(1, s * 1.3) }}>
        <Ico size={64} w={2.4}><path d="M12 4v15" /><path d="M5 13l7 7 7-7" /></Ico>
      </div>
    </Low>
  );
};

/* ---------- "Cola va Pepsi"-style interstitial: a hard cut to a full-screen deep-red card ---------- */
export const RedCard: React.FC<{ dur: number; big: number }> = ({ dur, big }) => {
  const f = useCurrentFrame();
  const l1 = interpolate(f, [2, 10], [0, 1], { ...clamp, easing: EASE });
  const l2 = interpolate(f, [big, big + 8], [0, 1], { ...clamp, easing: EASE });
  const l3 = interpolate(f, [big + 14, big + 22], [0, 1], { ...clamp, easing: EASE });
  const drift = interpolate(f, [0, dur], [1.0, 1.06]);
  return (
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 50% 40%, #8E2429 0%, #6B1A1E 55%, #4A1013 100%)", overflow: "hidden" }}>
      {/* soft light texture */}
      <div style={{ position: "absolute", inset: -100, background: "radial-gradient(circle at 30% 20%, rgba(255,255,255,0.10), transparent 40%), radial-gradient(circle at 75% 75%, rgba(0,0,0,0.25), transparent 45%)", transform: `scale(${drift})` }} />
      <div style={{ position: "absolute", top: 760, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <div style={{ ...T(40, 600), fontStyle: "italic", opacity: l1 * 0.9, transform: `translateY(${(1 - l1) * 16}px)` }}>{N("Ya’ni, bu o‘z biznesiga")}</div>
        <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 112, letterSpacing: -3, color: "white", lineHeight: 1, opacity: l2, transform: `scale(${0.9 + l2 * 0.1})`, textShadow: "0 8px 30px rgba(0,0,0,0.35)" }}>{N("TO‘G‘RI TIZIM")}</div>
        <div style={{ background: "rgba(0,0,0,0.28)", borderRadius: 8, padding: "6px 18px", opacity: l3, transform: `translateY(${(1 - l3) * 12}px)` }}>
          <span style={{ ...T(36, 600), textShadow: "none" }}>{N("qura olmaganidan kelib chiqadi")}</span>
        </div>
      </div>
    </div>
  );
};
