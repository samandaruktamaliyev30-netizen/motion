import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { Appear, CheckCircle, glass, Ico, Low, T, useAppear } from "../v8/Motion";
import { LOW } from "./timeline";

// Same Apple-glass family as the other Bobodost edits; one blue accent.
const BLUE = "#0A84FF";
const INK = "#111317";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

/* ---------- title (new style for this video): typewriter "SIZ BIZNES" with a blinking caret,
   then "EGASIMISIZ?" flips in (3D) on a white tag; exits like a closing shutter ---------- */
export const Title: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line1 = "SIZ BIZNES";
  const typed = Math.max(0, Math.min(line1.length, Math.floor((f - 2) / 1.6)));
  const typingDone = 2 + line1.length * 1.6;
  const flip = spring({ frame: f - typingDone, fps, config: { damping: 13, stiffness: 160 } });
  const q = spring({ frame: f - typingDone - 8, fps, config: { damping: 7, stiffness: 260 } });
  const caret = Math.floor(f / 7) % 2 === 0;
  const outAt = dur - 9;
  const shut = interpolate(f, [outAt, outAt + 9], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });
  const back = Math.min(interpolate(f, [0, 6], [0, 1], clamp), shut);
  return (
    <>
      <div style={{ position: "absolute", left: 0, right: 0, top: LOW - 120, bottom: 0, background: "linear-gradient(180deg, transparent, rgba(4,6,12,0.5) 35%, rgba(4,6,12,0.62))", opacity: back }} />
      <div style={{ position: "absolute", top: LOW - 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `scaleY(${shut})`, opacity: shut }}>
        <div style={{ display: "flex", alignItems: "center", fontFamily: INTER, fontWeight: 900, fontSize: 96, letterSpacing: 2, color: "white", textShadow: "0 6px 24px rgba(0,0,0,0.55)", height: 110 }}>
          {line1.slice(0, typed)}
          <span style={{ display: "inline-block", width: 8, height: 86, marginLeft: 8, background: "white", opacity: f < typingDone + 4 && caret ? 1 : 0, borderRadius: 2 }} />
        </div>
        <div style={{ perspective: 900 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              background: "white",
              borderRadius: 18,
              padding: "8px 30px 12px",
              boxShadow: "0 16px 40px rgba(0,0,0,0.45)",
              transformOrigin: "50% 0%",
              transform: `rotateX(${(1 - flip) * -95}deg)`,
              opacity: f < typingDone ? 0 : Math.min(1, flip * 1.6),
            }}
          >
            <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 104, letterSpacing: -2, color: INK }}>EGASIMISIZ</span>
            <span style={{ display: "inline-block", fontFamily: INTER, fontWeight: 900, fontSize: 104, color: BLUE, transform: `scale(${f < typingDone + 8 ? 0 : q}) rotate(${(1 - q) * 30}deg)` }}>?</span>
          </div>
        </div>
      </div>
    </>
  );
};

/* ---------- "Biznes egasi | Xodim" toggle (reference "Biznes egasi yoki xodim?") ---------- */
export const Who: React.FC<{ dur: number; switchAt: number }> = ({ dur, switchAt }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [switchAt, switchAt + 8], [0, 1], { ...clamp, easing: EASE });
  const pill = (label: string, on: number) => (
    <div style={{ position: "relative", padding: "14px 34px", borderRadius: 16, overflow: "hidden", background: "rgba(255,255,255,0.95)", boxShadow: "0 8px 20px rgba(0,0,0,0.3)" }}>
      <div style={{ position: "absolute", inset: 0, background: BLUE, opacity: on }} />
      <span style={{ position: "relative", fontFamily: INTER, fontWeight: 800, fontSize: 48, color: on > 0.5 ? "white" : INK }}>{N(label)}</span>
    </div>
  );
  return (
    <Low dur={dur} top={LOW} gap={16}>
      <Appear delay={0}>
        <div style={{ display: "flex", gap: 16 }}>
          {pill("Biznes egasi", 1 - k)}
          {pill("Xodim", k)}
        </div>
      </Appear>
      <Appear delay={4}>
        <span style={{ ...T(36, 600), opacity: 0.9 }}>{N(f < switchAt ? "Siz kimsiz?" : "eng ko‘p ishlaydigan xodim?")}</span>
      </Appear>
    </Low>
  );
};

/* ---------- three questions (Xodimlar? Savdolar? Hisobotlar?) ---------- */
export const Check: React.FC<{ dur: number; at: [number, number, number] }> = ({ dur, at: times }) => {
  const rows = ["Xodimlar o‘z vazifasini qiladimi?", "Savdolar nazorat qilinadimi?", "Moliyaviy hisobotlar tayyormi?"];
  return (
    <Low dur={dur} top={LOW - 40} gap={12}>
      <Appear delay={0}>
        <div style={{ ...glass(999), padding: "8px 26px" }}><span style={T(32, 700)}>{N("Siz bir hafta yo‘q bo‘lsangiz…")}</span></div>
      </Appear>
      {rows.map((t, i) => (
        <Appear key={i} delay={times[i]}>
          <div style={{ ...glass(24), width: 860, display: "flex", alignItems: "center", gap: 18, padding: "14px 24px" }}>
            <div style={{ width: 54, height: 54, borderRadius: 27, background: BLUE, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontFamily: INTER, fontWeight: 900, fontSize: 34, color: "white", marginTop: -3 }}>?</span>
            </div>
            <span style={{ ...T(38, 700), whiteSpace: "normal" }}>{N(t)}</span>
          </div>
        </Appear>
      ))}
    </Low>
  );
};

/* ---------- "aniq vazifalar, mas'uliyat, nazorat va boshqaruv tizimi" → mechanism (over B-roll) ---------- */
export const Pillars: React.FC<{ dur: number; at: [number, number, number, number]; mech: number }> = ({ dur, at: times, mech }) => {
  const f = useCurrentFrame();
  const labels = ["Aniq vazifalar", "Mas’uliyat", "Nazorat", "Boshqaruv tizimi"];
  const gear = interpolate(f, [mech, mech + 60], [0, 180]);
  return (
    <Low dur={dur} top={LOW - 60} gap={14}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 420px)", gap: 14 }}>
        {labels.map((l, i) => {
          const k = interpolate(f, [times[i] + 5, times[i] + 14], [0, 1], clamp);
          return (
            <Appear key={i} delay={times[i]}>
              <div style={{ ...glass(24), display: "flex", alignItems: "center", gap: 14, padding: "16px 22px", background: "linear-gradient(135deg, rgba(10,14,24,0.55), rgba(10,14,24,0.35))" }}>
                <CheckCircle size={50} k={k} />
                <span style={T(38, 700)}>{N(l)}</span>
              </div>
            </Appear>
          );
        })}
      </div>
      <Appear delay={mech}>
        <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 14, padding: "10px 30px 10px 12px", background: `linear-gradient(135deg, ${BLUE}dd, ${BLUE}aa)` }}>
          <div style={{ transform: `rotate(${gear}deg)` }}>
            <Ico size={52} w={1.8}>
              <circle cx="12" cy="12" r="3.2" />
              <circle cx="12" cy="12" r="7" />
              <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8" />
            </Ico>
          </div>
          <span style={T(42, 800)}>{N("= ishlaydigan mexanizm")}</span>
        </div>
      </Appear>
    </Low>
  );
};

/* ---------- the book: swings in (3D), floats, light sweep; the two title lines appear as spoken ---------- */
export const Book: React.FC<{ dur: number; l1: number; l2: number }> = ({ dur, l1, l2 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const b = spring({ frame: f, fps, config: { damping: 14, stiffness: 85, mass: 1.1 } });
  const float = Math.sin(f * 0.07) * 7;
  const sway = Math.sin(f * 0.045) * 7;
  const shine = interpolate(f, [16, 50], [-60, 170], clamp);
  const out = interpolate(f, [dur - 8, dur], [0, 1], clamp);
  const W = 430;
  const H = Math.round((W * 1430) / 1003);
  return (
    <div style={{ position: "absolute", top: LOW - 140, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 8, opacity: 1 - out, filter: `blur(${out * 10}px)` }}>
      <div style={{ position: "relative", width: W, height: H, perspective: 1600, opacity: Math.min(1, b * 1.5) }}>
        {/* soft warm glow + floor shadow */}
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 760, height: 760, marginLeft: -380, marginTop: -380, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,140,0.45) 0%, rgba(255,200,120,0.15) 40%, transparent 66%)", filter: "blur(12px)", transform: `scale(${0.6 + b * 0.4})` }} />
        <div style={{ position: "absolute", left: "12%", right: "12%", bottom: -26, height: 40, borderRadius: "50%", background: "rgba(0,0,0,0.45)", filter: "blur(16px)", transform: `scaleX(${0.85 + float * 0.01})` }} />
        <div style={{ position: "absolute", inset: 0, transform: `translateY(${(1 - b) * 420 + float}px) rotateY(${-60 * (1 - b) + sway - 8}deg) rotateX(${(1 - b) * 12 + 3}deg) scale(${0.6 + b * 0.4})`, transformStyle: "preserve-3d" }}>
          {/* spine thickness */}
          <div style={{ position: "absolute", top: 6, bottom: 6, left: -16, width: 18, background: "linear-gradient(90deg, #3a2a1f, #6b4c37)", borderRadius: "4px 0 0 4px", transform: "rotateY(-70deg)", transformOrigin: "right center" }} />
          <Img src={staticFile("v12/book.png")} style={{ width: "100%", height: "100%", objectFit: "contain", filter: "drop-shadow(0 30px 40px rgba(0,0,0,0.55))" }} />
          <div style={{ position: "absolute", inset: "1% 1% 1% 1%", overflow: "hidden", borderRadius: 8 }}>
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "24%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "skewX(-18deg)" }} />
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 20 }}>
        <Appear delay={l1}>
          <div style={{ ...glass(999), padding: "10px 26px", background: "linear-gradient(135deg, rgba(10,14,24,0.6), rgba(10,14,24,0.4))" }}><span style={T(36, 800)}>{N("Biznes bu san’at")}</span></div>
        </Appear>
        <Appear delay={l2}>
          <div style={{ ...glass(999), padding: "10px 26px", background: "linear-gradient(135deg, rgba(10,14,24,0.6), rgba(10,14,24,0.4))" }}><span style={T(36, 800)}>{N("biznes bu tizim")}</span></div>
        </Appear>
      </div>
    </div>
  );
};

/* ---------- CTA: small book + "Pastdagi tugmani bosing" ---------- */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const tap = 42;
  const press = interpolate(f, [tap - 3, tap, tap + 6], [1, 0.9, 1], clamp);
  const ripple = interpolate(f, [tap, tap + 16], [0, 1], clamp);
  const bounce = Math.abs(Math.sin(f * 0.18)) * 16;
  const s = useAppear(6);
  return (
    <Low dur={dur + 12} top={LOW - 40} gap={14}>
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <Appear delay={0}>
          <Img src={staticFile("v12/book.png")} style={{ width: 120, height: 171, objectFit: "contain", filter: "drop-shadow(0 12px 20px rgba(0,0,0,0.5))", transform: "rotate(-6deg)" }} />
        </Appear>
        <Appear delay={3}>
          <span style={{ ...T(42, 700), whiteSpace: "normal", maxWidth: 560, lineHeight: 1.15 }}>{N("Kitobni sotib olish uchun")}</span>
        </Appear>
      </div>
      <div style={{ position: "relative", opacity: Math.min(1, s * 1.3), transform: `scale(${(0.9 + s * 0.1) * press})` }}>
        <div style={{ ...glass(999), display: "flex", alignItems: "center", gap: 16, padding: "16px 40px 16px 16px", background: f >= tap ? `linear-gradient(135deg, ${BLUE}ee, ${BLUE}bb)` : undefined }}>
          <div style={{ width: 64, height: 64, borderRadius: 32, background: f >= tap ? "white" : BLUE, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Ico size={36} w={2.4} color={f >= tap ? BLUE : "white"}><path d="M6 6h15l-1.5 9h-12z" /><path d="M6 6L5 3H2" /><circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /></Ico>
          </div>
          <span style={T(44, 800)}>{N("Pastdagi tugmani bosing")}</span>
        </div>
        {f >= tap ? <div style={{ position: "absolute", left: "50%", top: "50%", width: 140, height: 140, marginLeft: -70, marginTop: -70, borderRadius: 70, border: "3px solid white", opacity: 1 - ripple, transform: `scale(${0.5 + ripple * 2.4})` }} /> : null}
      </div>
      <div style={{ transform: `translateY(${bounce}px)`, opacity: Math.min(1, s * 1.3) }}>
        <Ico size={60} w={2.4}><path d="M12 4v15" /><path d="M5 13l7 7 7-7" /></Ico>
      </div>
    </Low>
  );
};
