import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER, StyleCaptions } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { BEBAS } from "../med/ui";
import { glass, Glyph, AppIcon, Touch, pressK } from "../v45/Sovun45";
import { Plane, Heart, Hand } from "../v40/Kanal40";

/**
 * v47 — "Is gazi" (27.mp4). Style: iOS emergency-alert cards (light frosted glass, red alert header).
 * 0–10.9 s: black & white skit (user + teacher); hard cut to colour on the music drop.
 * SMS screen-recording shown inside a phone when the teacher mentions the ministry's SMS.
 */
const F = (p: string) => staticFile(`v47/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const RED = "#e5383b";
const INK = "#1c1c1e";
const SUB = "#6e6e73";
const CARD_TOP = 790; // chin ≤ ~700
const CAP_TOP = 1060; // user: lower

// ── cuts ──────────────────────────────────────────────────────────────────────
const START = 0.4;
const BW_END = 10.933; // hard cut in the footage: end of black & white part
const END_SRC = 56.9;
const SIL: [number, number][] = [[15.93, 16.34], [28.45, 28.94], [31.71, 32.53], [40.39, 40.9]];
const KEEP: [number, number][] = (() => {
  const k: [number, number][] = [];
  let a = START;
  for (const [s, e] of SIL) {
    k.push([a, s + 0.1]);
    a = e - 0.1;
  }
  k.push([a, END_SRC]);
  return k;
})();
const CLIPS = (() => {
  let out = 0;
  return KEEP.map(([a, b]) => {
    const len = Math.round((b - a) * FPS);
    const c = { a, b, out, len };
    out += len;
    return c;
  });
})();
export const GAZ47_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return GAZ47_DURATION;
};
const CUT = at(BW_END);

// ── window helper ─────────────────────────────────────────────────────────────
const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const show = f >= A && f < B;
  const k = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 160 } });
  const out = interpolate(f, [B - 7, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return { f, A, B, show, k, out, t: f - A };
};
const wrapStyle = (k: number, out: number): React.CSSProperties => ({
  position: "absolute",
  top: CARD_TOP,
  left: 70,
  right: 70,
  fontFamily: INTER,
  opacity: Math.min(1, k * 1.6) * (1 - out),
  transform: `translateY(${(1 - k) * 160 + out * 40}px) scale(${0.92 + 0.08 * k})`,
  transformOrigin: "50% 0%",
});

// light frosted iOS-notification glass
const panel = (r = 46): React.CSSProperties => ({
  background: "linear-gradient(160deg, rgba(252,252,255,0.86), rgba(238,238,244,0.80))",
  backdropFilter: "blur(30px) saturate(180%)",
  WebkitBackdropFilter: "blur(30px) saturate(180%)",
  border: "1.5px solid rgba(255,255,255,0.95)",
  borderRadius: r,
  boxShadow: "0 26px 70px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,1)",
});

// alert header: red ⚠ app icon + label + "hozir"
const AlertHead: React.FC<{ f: number; label: string }> = ({ f, label }) => {
  const pulse = 1 + Math.max(0, Math.sin(f / 4)) * 0.08;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
      <div style={{ width: 54, height: 54, borderRadius: 14, background: `linear-gradient(180deg, #ff6b6b, ${RED})`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pulse})`, boxShadow: "0 6px 16px rgba(229,56,59,0.45)" }}>
        <svg width={34} height={34} viewBox="0 0 24 24"><path d="M12 3 22 20H2Z" fill="white" /><rect x={11} y={9} width={2} height={6} rx={1} fill={RED} /><circle cx={12} cy={17.2} r={1.2} fill={RED} /></svg>
      </div>
      <div style={{ flex: 1, fontWeight: 700, fontSize: 26, letterSpacing: 1.5, color: SUB }}>{N(label)}</div>
      <div style={{ fontWeight: 500, fontSize: 24, color: SUB }}>{N("hozir")}</div>
    </div>
  );
};

// ── 1) 18 kishi (B&W intro) ───────────────────────────────────────────────────
const Count18 = () => {
  const { f, show, k, out, t } = useWin(7.2, BW_END);
  if (!show) return null;
  const n = Math.round(interpolate(t, [4, 26], [0, 18], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const hit = t >= 26 ? spring({ frame: t - 26, fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={wrapStyle(k, out)}>
      <div style={{ ...panel(), padding: "26px 40px 34px" }}>
        <AlertHead f={f} label="FAVQULODDA HOLAT" />
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <div style={{ fontWeight: 800, fontSize: 210, lineHeight: 0.9, color: RED, letterSpacing: -8, minWidth: 250, textAlign: "center", transform: `scale(${1 + Math.sin(Math.min(1, hit) * Math.PI) * 0.12})` }}>{n}</div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 64, color: INK, lineHeight: 1 }}>{N("kishi")}</div>
            <div style={{ fontWeight: 600, fontSize: 36, color: INK, marginTop: 10, lineHeight: 1.2 }}>{N("bir kunda is gazidan")}</div>
            <div style={{ fontWeight: 600, fontSize: 36, color: RED, lineHeight: 1.2 }}>{N("zaharlanib o'ldi")}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── 2) ~20 odam / 2 kun ───────────────────────────────────────────────────────
const TwoDays = () => {
  const { f, show, k, out, t } = useWin(12.4, 15.95);
  if (!show) return null;
  const d1 = spring({ frame: t - 6, fps: FPS, config: { damping: 12, stiffness: 200 } });
  const d2 = spring({ frame: t - 14, fps: FPS, config: { damping: 12, stiffness: 200 } });
  const people = Array.from({ length: 20 }, (_, i) => i);
  return (
    <div style={wrapStyle(k, out)}>
      <div style={{ ...panel(), padding: "26px 40px 34px" }}>
        <AlertHead f={f} label="STATISTIKA" />
        <div style={{ display: "flex", alignItems: "center", gap: 26 }}>
          {[d1, d2].map((d, i) => (
            <div key={i} style={{ width: 118, borderRadius: 22, overflow: "hidden", background: "white", boxShadow: "0 8px 20px rgba(0,0,0,0.15)", transform: `scale(${d}) rotate(${(1 - d) * -12}deg)` }}>
              <div style={{ background: RED, color: "white", fontWeight: 700, fontSize: 22, textAlign: "center", padding: "6px 0" }}>{N(i ? "2-KUN" : "1-KUN")}</div>
              <div style={{ fontWeight: 800, fontSize: 64, color: INK, textAlign: "center", padding: "6px 0 10px" }}>{i + 1}</div>
            </div>
          ))}
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 84, color: RED, lineHeight: 1, letterSpacing: -2 }}>~20</div>
            <div style={{ fontWeight: 700, fontSize: 40, color: INK, lineHeight: 1.15 }}>{N("odam zaharlangan")}</div>
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 24, justifyContent: "center" }}>
          {people.map((i) => {
            const p = interpolate(t, [18 + i * 1.6, 24 + i * 1.6], [0, 1], clamp);
            return (
              <svg key={i} width={40} height={52} viewBox="0 0 20 26" style={{ opacity: 0.25 + 0.75 * p, transform: `translateY(${(1 - p) * 10}px)` }}>
                <circle cx={10} cy={6} r={5} fill={p > 0.5 ? RED : "#c7c7cc"} />
                <path d="M2 25c0-6 3.5-11 8-11s8 5 8 11Z" fill={p > 0.5 ? RED : "#c7c7cc"} />
              </svg>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ── 3) SMS phone ──────────────────────────────────────────────────────────────
const SMS_A = 19.3, SMS_B = 24.3;
const SmsPhone = () => {
  const { f, show, k, out, A } = useWin(SMS_A, SMS_B);
  if (!show) return null;
  const rate = 6.1 / ((at(SMS_B) - A) / FPS);
  const W = 470, H = 836;
  return (
    <div style={{ position: "absolute", top: CARD_TOP - 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: INTER, opacity: Math.min(1, k * 1.6) * (1 - out), transform: `translateY(${(1 - k) * 260 + out * 40}px) rotate(${(1 - k) * 6}deg)` }}>
      <div style={{ position: "relative", width: W, height: H, borderRadius: 66, background: "#0b0b0d", padding: 14, boxShadow: "0 30px 80px rgba(0,0,0,0.55), inset 0 0 0 3px #3a3a3e" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 54, overflow: "hidden", background: "#111" }}>
          <Sequence from={A} layout="none">
            <Video src={F("sms.mp4")} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </Sequence>
          <div style={{ position: "absolute", top: 12, left: "50%", width: 130, height: 36, marginLeft: -65, borderRadius: 18, background: "black" }} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 70, right: 120, ...panel(26), padding: "12px 20px", display: "flex", alignItems: "center", gap: 12, transform: `scale(${spring({ frame: f - A - 10, fps: FPS, config: { damping: 11, stiffness: 200 } })})` }}>
        <AppIcon s={46} g={["#66e07a", "#2fb34a"]}><svg width={28} height={28} viewBox="0 0 24 24"><path d="M12 4C7 4 3 7.2 3 11.2c0 2.3 1.3 4.3 3.3 5.6L5.6 20l3.6-2c.9.2 1.8.3 2.8.3 5 0 9-3.2 9-7.2S17 4 12 4Z" fill="white" /></svg></AppIcon>
        <div style={{ fontWeight: 700, fontSize: 28, color: INK }}>{N("FVV SMS-lari")}</div>
      </div>
    </div>
  );
};

// ── 4) 90% ignore ─────────────────────────────────────────────────────────────
const Ninety = () => {
  const { f, show, k, out, t } = useWin(SMS_B, 28.55);
  if (!show) return null;
  const p = interpolate(t, [6, 34], [0, 0.9], { ...clamp, easing: Easing.out(Easing.cubic) });
  const R = 92, C = 2 * Math.PI * R;
  return (
    <div style={wrapStyle(k, out)}>
      <div style={{ ...panel(), padding: "26px 40px 34px" }}>
        <AlertHead f={f} label="E'TIBORSIZLIK" />
        <div style={{ display: "flex", alignItems: "center", gap: 34 }}>
          <div style={{ position: "relative", width: 230, height: 230 }}>
            <svg width={230} height={230} viewBox="0 0 230 230" style={{ transform: "rotate(-90deg)" }}>
              <circle cx={115} cy={115} r={R} stroke="#e5e5ea" strokeWidth={26} fill="none" />
              <circle cx={115} cy={115} r={R} stroke={RED} strokeWidth={26} fill="none" strokeLinecap="round" strokeDasharray={`${C * p} ${C}`} />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 70, color: INK, letterSpacing: -2 }}>{Math.round(p * 100)}%</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 46, color: INK, lineHeight: 1.1 }}>{N("odamlar")}</div>
            <div style={{ fontWeight: 600, fontSize: 36, color: SUB, lineHeight: 1.25, marginTop: 6 }}>{N("bu SMS-larga e'tibor bermaydi")}</div>
            <div style={{ marginTop: 16, display: "inline-flex", alignItems: "center", gap: 10, background: "rgba(229,56,59,0.12)", color: RED, fontWeight: 700, fontSize: 28, padding: "8px 18px", borderRadius: 16 }}>
              <svg width={26} height={26} viewBox="0 0 24 24"><path d="M3 6h18v12H3Z" fill="none" stroke={RED} strokeWidth={2.2} /><path d="m3 6 9 7 9-7" fill="none" stroke={RED} strokeWidth={2.2} /></svg>
              {N("o'qilmagan")}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── 5) properties: zaharli · rangsiz · ta'msiz · hidsiz ───────────────────────
const slash = <path d="M4 20 20 4" stroke={RED} strokeWidth={2.6} strokeLinecap="round" />;
const PROPS: [number, string, React.ReactNode][] = [
  [28.85, "ZAHARLI", <g key="s"><path d="M12 3c-4.4 0-7 2.8-7 6.4 0 2.2 1 3.6 2.4 4.4V17h9.2v-3.2c1.4-.8 2.4-2.2 2.4-4.4C19 5.8 16.4 3 12 3Z" fill={INK} /><circle cx={9.2} cy={9.6} r={1.8} fill="white" /><circle cx={14.8} cy={9.6} r={1.8} fill="white" /><path d="M10 17v3M12 17v3M14 17v3" stroke={INK} strokeWidth={1.4} /></g>],
  [29.7, "RANGSIZ", <g key="r"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" fill="none" stroke={INK} strokeWidth={2} /><circle cx={12} cy={12} r={3.2} fill={INK} />{slash}</g>],
  [30.38, "TA'MSIZ", <g key="t"><path d="M12 3.2c3.2 4.2 6 7.6 6 11a6 6 0 0 1-12 0c0-3.4 2.8-6.8 6-11Z" fill="none" stroke={INK} strokeWidth={2} />{slash}</g>],
  [31.0, "HIDSIZ", <g key="h"><path d="M5 8c2-2 4 2 6 0s4 2 6 0M5 12.5c2-2 4 2 6 0s4 2 6 0M5 17c2-2 4 2 6 0s4 2 6 0" fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />{slash}</g>],
];
const Props = () => {
  const { f, show, k, out } = useWin(28.85, 31.72);
  if (!show) return null;
  return (
    <div style={wrapStyle(k, out)}>
      <div style={{ ...panel(), padding: "26px 34px 34px" }}>
        <AlertHead f={f} label="IS GAZI · CO" />
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
          {PROPS.map(([tt, label, icon], i) => {
            const p = spring({ frame: f - at(tt), fps: FPS, config: { damping: 11, stiffness: 210 } });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, padding: "20px 22px", borderRadius: 28, background: i === 0 ? "rgba(229,56,59,0.12)" : "rgba(120,120,128,0.10)", transform: `scale(${p})`, opacity: Math.min(1, p * 1.5) }}>
                <svg width={70} height={70} viewBox="0 0 24 24">{icon}</svg>
                <div style={{ fontWeight: 800, fontSize: 40, color: i === 0 ? RED : INK, letterSpacing: 0.5 }}>{N(label)}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ── 6) CO vs O2 race to haemoglobin ───────────────────────────────────────────
const Atom: React.FC<{ l: string; c: string; r: number }> = ({ l, c, r }) => (
  <div style={{ width: r * 2, height: r * 2, borderRadius: r, background: `radial-gradient(circle at 35% 30%, rgba(255,255,255,0.7), ${c} 55%)`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: r * 0.9, color: "white", boxShadow: "0 6px 14px rgba(0,0,0,0.25)", marginLeft: -r * 0.35 }}>{l}</div>
);
const Blood = () => {
  const { f, show, k, out, t } = useWin(32.55, 37.5);
  if (!show) return null;
  // CO arrives from the right fast and docks; O2 from the left slower, gets blocked and bounces
  const co = interpolate(t, [10, 30], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const o2in = interpolate(t, [10, 38], [1, 0.28], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const bounce = t > 38 ? spring({ frame: t - 38, fps: FPS, config: { damping: 10, stiffness: 120 } }) : 0;
  const o2 = o2in + bounce * 0.5;
  const docked = t >= 30;
  const shake = docked ? Math.sin(t * 1.7) * 2 : 0;
  const line2 = spring({ frame: f - at(35.66), fps: FPS, config: { damping: 14, stiffness: 160 } });
  return (
    <div style={wrapStyle(k, out)}>
      <div style={{ ...panel(), padding: "26px 34px 30px" }}>
        <AlertHead f={f} label="QONDA NIMA BO'LADI?" />
        <div style={{ position: "relative", height: 300 }}>
          {/* red blood cell */}
          <div style={{ position: "absolute", left: "50%", top: 40, width: 240, height: 220, marginLeft: -120, borderRadius: "50%", background: "radial-gradient(ellipse at 50% 50%, #ff8f8f 0 28%, #d92b2b 60%, #a51616 100%)", boxShadow: docked ? "0 0 0 8px rgba(120,120,128,0.25)" : "0 10px 26px rgba(165,22,22,0.35)", transform: `translateX(${shake}px)` }}>
            <div style={{ position: "absolute", bottom: -44, left: 0, right: 0, textAlign: "center", fontWeight: 700, fontSize: 24, color: SUB }}>{N("gemoglobin")}</div>
          </div>
          {/* O2 from left */}
          <div style={{ position: "absolute", top: 120, left: `calc(50% - 120px - ${o2 * 300}px)`, display: "flex", opacity: 1 - bounce * 0.35 }}>
            <Atom l="O" c="#3d8fd6" r={34} /><Atom l="O" c="#3d8fd6" r={34} />
          </div>
          {/* CO from right */}
          <div style={{ position: "absolute", top: 110, left: `calc(50% + 60px + ${co * 300}px)`, display: "flex" }}>
            <Atom l="C" c="#3a3a3c" r={38} /><Atom l="O" c={RED} r={34} />
          </div>
          {docked ? <div style={{ position: "absolute", left: "50%", top: 6, marginLeft: -30, transform: `scale(${spring({ frame: t - 30, fps: FPS, config: { damping: 8, stiffness: 260 } })})` }}><svg width={60} height={60} viewBox="0 0 24 24"><circle cx={12} cy={12} r={11} fill={RED} /><path d="M7 7l10 10M17 7 7 17" stroke="white" strokeWidth={2.6} strokeLinecap="round" /></svg></div> : null}
        </div>
        <div style={{ fontWeight: 800, fontSize: 40, color: INK, textAlign: "center", lineHeight: 1.15 }}>{N("CO kisloroddan tezroq birikadi")}</div>
        <div style={{ fontWeight: 700, fontSize: 34, color: RED, textAlign: "center", marginTop: 8, opacity: line2, transform: `translateY(${(1 - line2) * 20}px)` }}>{N("→ organizm kislorodsiz qoladi")}</div>
      </div>
    </div>
  );
};

// ── 7) who is at risk ─────────────────────────────────────────────────────────
const RISK: [number, string, string, boolean][] = [
  [44.5, "Yosh bolalar", "child", false],
  [46.06, "Yosh kelinlar", "woman", false],
  [47.66, "Alomatlarini sezmaydi", "eye", true],
  [49.1, "Uxlayotgan paytda ketib qoladi", "moon", true],
];
const RiskIcon: React.FC<{ k: string; c: string }> = ({ k, c }) => (
  <svg width={46} height={46} viewBox="0 0 24 24">
    {k === "child" ? <><circle cx={12} cy={7} r={4} fill={c} /><path d="M5 21c0-5 3-8 7-8s7 3 7 8Z" fill={c} /></> : null}
    {k === "woman" ? <><circle cx={12} cy={6.5} r={3.8} fill={c} /><path d="M12 11c-3 0-5 2.5-6 10h12c-1-7.5-3-10-6-10Z" fill={c} /></> : null}
    {k === "eye" ? <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" fill="none" stroke={c} strokeWidth={2.2} /><circle cx={12} cy={12} r={3.2} fill={c} /><path d="M4 20 20 4" stroke={c} strokeWidth={2.4} strokeLinecap="round" /></> : null}
    {k === "moon" ? <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z" fill={c} /> : null}
  </svg>
);
const Risk = () => {
  const { f, show, k, out } = useWin(42.45, 50.2);
  if (!show) return null;
  return (
    <div style={wrapStyle(k, out)}>
      <div style={{ ...panel(), padding: "26px 34px 30px" }}>
        <AlertHead f={f} label="KIMLAR XAVF OSTIDA?" />
        <div style={{ fontWeight: 800, fontSize: 44, color: INK, marginBottom: 18 }}>{N("Uyda, uxlayotgan paytda:")}</div>
        {RISK.map(([tt, label, ic, bad], i) => {
          const p = spring({ frame: f - at(tt), fps: FPS, config: { damping: 14, stiffness: 190 } });
          const col = bad ? RED : INK;
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 20, padding: "14px 0", borderTop: i ? "1px solid rgba(60,60,67,0.15)" : "none", opacity: Math.min(1, p * 1.5), transform: `translateX(${(1 - p) * -60}px)` }}>
              <div style={{ width: 70, height: 70, borderRadius: 20, background: bad ? "rgba(229,56,59,0.12)" : "rgba(120,120,128,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <RiskIcon k={ic} c={col} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 40, color: col }}>{N(label)}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── ending: share sheet + subscribe widget (same as v46) ─────────────────────
const SHARE_A = 52.57, SUB_A = 55.45;
const PEOPLE: [string, [string, string], string][] = [["A", ["#64d2ff", "#0a84ff"], "Akmal"], ["D", ["#ff8fab", "#ff375f"], "Dilnoza"], ["S", ["#5be0c8", "#20a8a0"], "Sardor"], ["M", ["#bf8cff", "#7d5cff"], "Madina"]];
const Share = () => {
  const f = useCurrentFrame();
  const A = at(SHARE_A), B = at(SUB_A);
  if (f < A || f >= B) return null;
  const inK = spring({ frame: f - A, fps: FPS, config: { damping: 16, stiffness: 150 } });
  const out = interpolate(f, [B - 6, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const taps = [A + 22, A + 38, A + 54];
  return (
    <div style={{ position: "absolute", top: CARD_TOP + 20, left: 80, right: 80, fontFamily: INTER, opacity: Math.min(1, inK * 1.5) * (1 - out), transform: `translateY(${(1 - inK) * 200 + out * 60}px)` }}>
      <div style={{ ...glass(48), padding: "26px 30px 34px" }}>
        <div style={{ width: 90, height: 8, borderRadius: 4, background: "rgba(255,255,255,0.35)", margin: "0 auto 22px" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 18, paddingBottom: 22, borderBottom: "1px solid rgba(255,255,255,0.14)" }}>
          <AppIcon s={80} g={["#ff8a80", "#e0344a"]}><Glyph k="bell" s={46} /></AppIcon>
          <div>
            <div style={{ fontWeight: 700, fontSize: 36, color: "white" }}>{N("Is gazidan ehtiyot bo'ling!")}</div>
            <div style={{ fontWeight: 500, fontSize: 27, color: "rgba(255,255,255,0.7)" }}>{N("Tanishlaringizga yuboring")}</div>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 26 }}>
          {PEOPLE.map(([ini, gr, name], i) => {
            const k = spring({ frame: f - A - 4 - i * 2, fps: FPS, config: { damping: 12, stiffness: 190 } });
            const ti = i < 3 ? taps[i] : 1e9;
            const sent = f >= ti + 3;
            const sk = sent ? spring({ frame: f - ti - 3, fps: FPS, config: { damping: 9, stiffness: 240 } }) : 0;
            return (
              <div key={ini} style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, transform: `scale(${k * pressK(f - ti)})` }}>
                <div style={{ width: 128, height: 128, borderRadius: 64, background: `linear-gradient(180deg, ${gr[0]}, ${gr[1]})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 56, color: "white", boxShadow: "0 8px 20px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.45)" }}>{ini}</div>
                <div style={{ fontWeight: 600, fontSize: 26, color: "rgba(255,255,255,0.9)" }}>{name}</div>
                {sent ? <div style={{ position: "absolute", right: -4, top: -4, width: 46, height: 46, borderRadius: 23, background: "#30d158", border: "3px solid rgba(20,22,28,0.8)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sk})` }}><Glyph k="check" s={28} /></div> : null}
                <Touch t={f - ti} x={64} y={64} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
const Subscribe = () => {
  const f = useCurrentFrame();
  const A = at(SUB_A);
  if (f < A) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [8, 16, 26];
  const cx = interpolate(t, [2, TAP[0], TAP[0] + 3, TAP[1], TAP[1] + 3, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [2, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 6 ? 1 - Math.sin((d / 6) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: CARD_TOP + 40, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%", fontFamily: INTER }}>
      <div style={{ width: 200, height: 200, borderRadius: 100, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={F("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -14, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={56} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={60} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 32, color: "white", padding: "14px 26px", borderRadius: 14, minWidth: 250, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 4, TAP[2] + 10, TAP[2] + 16], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions (house style) ────────────────────────────────────────────────────
const CH: [number, number, string][] = [
  [10.4, 12.4, "Bilasizmi, statistik ma'lumotlarga ko'ra,"],
  [16.2, 17.6, "Bunga sabab nima?"],
  [17.6, 19.3, "Odamlarimizning e'tiborsizligi."],
  [37.5, 40.4, "Hidi yo'qligi uchun uni sezmaysiz."],
  [40.85, 42.45, "Demak, bundan ehtiyot bo'lish kerak."],
  [50.2, 51.4, "Is gazi haqida bilmasangiz,"],
  [51.4, 52.57, "SMS-lar ham befoyda."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: at(a), to: at(b), text }));

// ── camera ────────────────────────────────────────────────────────────────────
const Clip: React.FC<{ i: number; len: number; a: number }> = ({ i, len, a }) => {
  const f = useCurrentFrame();
  const g = f + CLIPS[i].out;
  const bw = g < CUT;
  // drop punch on the cut to colour
  const punch = g >= CUT ? interpolate(g, [CUT, CUT + 10], [0.08, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const z = (bw ? interpolate(g, [0, CUT], [1.04, 1.1], clamp) : interpolate(f, [0, len], i % 2 ? [1.06, 1.02] : [1.0, 1.045], clamp)) + punch;
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 600px" }}>
      <AbsoluteFill style={{ filter: bw ? "grayscale(1) contrast(1.12) brightness(1.02)" : undefined }}>
        <Video src={F("plate.mp4")} muted trimBefore={Math.round(a * FPS)} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
// film grain only during the black & white part
const Grain = () => {
  const f = useCurrentFrame();
  if (f >= CUT) return null;
  const dots = Array.from({ length: 70 }, (_, i) => i);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {dots.map((i) => {
        const x = random(`x${i}-${f}`) * 1080, y = random(`y${i}-${f}`) * 1920, s = 1 + random(`s${i}-${f}`) * 2.5;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: s, background: random(`c${i}-${f}`) > 0.5 ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.35)" }} />;
      })}
      {random(`line${Math.floor(f / 3)}`) > 0.6 ? <div style={{ position: "absolute", top: 0, bottom: 0, left: random(`lx${Math.floor(f / 3)}`) * 1080, width: 2, background: "rgba(255,255,255,0.12)" }} /> : null}
    </AbsoluteFill>
  );
};

// gas tap label + escaping gas wisps while the valve is opened (B&W skit, first ~2 s)
const GAS_A = 3, GAS_B = 56;
const GasTag = () => {
  const f = useCurrentFrame();
  if (f < GAS_A || f >= GAS_B + 8) return null;
  const k = spring({ frame: f - GAS_A, fps: FPS, config: { damping: 11, stiffness: 220 } });
  const out = interpolate(f, [GAS_B, GAS_B + 8], [0, 1], clamp);
  const sx = 330, sy = 1380; // spout tip
  const puffs = Array.from({ length: 40 }, (_, i) => i);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, pointerEvents: "none" }}>
      {puffs.map((i) => {
        const life = 28, t0 = GAS_A - 10 + i * 1.3, tt = f - t0;
        if (tt < 0 || tt > life) return null;
        const p = tt / life;
        const x = sx - 5 + p * (360 + random(`px${i}`) * 140), y = sy + 5 - p * (90 + random(`py${i}`) * 150) + Math.sin(p * 7 + i) * 10 * p;
        const r = 18 + p * 130;
        const o = Math.min(1, p * 6) * (1 - p * p);
        return (
          <React.Fragment key={i}>
            {[1, 0.72, 0.45].map((m, q) => (
              <div key={q} style={{ position: "absolute", left: x - r * m, top: y - r * m, width: r * 2 * m, height: r * 2 * m, borderRadius: r * m, background: "rgba(100,105,112,0.25)", opacity: o }} />
            ))}
          </React.Fragment>
        );
      })}
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <path d={`M ${sx + 230} ${sy + 150} Q ${sx + 120} ${sy + 150} ${sx + 30} ${sy + 30}`} stroke="white" strokeWidth={7} fill="none" strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - k)} style={{ filter: "drop-shadow(0 2px 6px rgba(0,0,0,0.6))" }} />
        <path d={`M ${sx + 30} ${sy + 30} l 4 30 M ${sx + 30} ${sy + 30} l 28 8`} stroke="white" strokeWidth={7} strokeLinecap="round" opacity={k} />
      </svg>
      <div style={{ position: "absolute", left: sx + 240, top: sy + 100, transform: `scale(${k}) rotate(${-4 + Math.sin(f / 3) * 2}deg)`, transformOrigin: "0% 50%", background: "#111", color: "white", border: "5px solid white", borderRadius: 22, padding: "6px 30px 0", fontFamily: BEBAS, fontSize: 110, letterSpacing: 4, boxShadow: "0 12px 30px rgba(0,0,0,0.5)" }}>GAZ</div>
    </AbsoluteFill>
  );
};

const HIDE: [number, number][] = [
  [7.2, BW_END], [12.4, 15.95], [SMS_A, SMS_B], [SMS_B, 28.55], [28.85, 31.72], [32.55, 37.5], [42.45, 50.2], [SHARE_A, 99],
].map(([a, b]) => [at(a), b > 90 ? 1e9 : at(b)]);

export const Gaz47: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    {CLIPS.map((c, i) => (
      <Sequence key={i} from={c.out} durationInFrames={c.len}>
        <Clip i={i} len={c.len} a={c.a} />
      </Sequence>
    ))}
    <Grain />
    <GasTag />
    <Count18 />
    <TwoDays />
    <SmsPhone />
    <Ninety />
    <Props />
    <Blood />
    <Risk />
    <Share />
    <Subscribe />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />
  </AbsoluteFill>
);
