import React from "react";
import { Easing, Img, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { at, LOW, M } from "./timeline";

/* Apple-like "liquid glass": translucent, heavily blurred, bright hairline edge, soft depth. */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const sp = (f: number, d = 0, damping = 15, stiffness = 170) =>
  spring({ frame: f - d, fps: 30, config: { damping, stiffness, mass: 0.8 } });
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: Easing.bezier(0.2, 0.9, 0.2, 1) });
const io = (f: number, dur: number, inn = 8, out = 8) => Math.min(k(f, 0, inn), 1 - interpolate(f, [dur - out, dur], [0, 1], cl));
const rel = (sec: number, base: { from: number }) => at(sec) - base.from;

const GREEN = "#30D158";
const ORANGE = "#FF9F0A";
const BLUE = "#0A84FF";

export const glass = (radius = 44): React.CSSProperties => ({
  position: "relative",
  borderRadius: radius,
  background: "linear-gradient(160deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.06) 45%, rgba(255,255,255,0.14) 100%), rgba(16,16,20,0.34)",
  backdropFilter: "blur(28px) saturate(1.8) brightness(1.05)",
  border: "1.2px solid rgba(255,255,255,0.5)",
  boxShadow: "inset 0 1.5px 0 rgba(255,255,255,0.7), inset 0 -1px 0 rgba(255,255,255,0.15), 0 24px 60px rgba(0,0,0,0.28)",
  overflow: "hidden",
});
/** moving specular highlight inside a glass element */
const Sheen: React.FC<{ f: number; delay?: number }> = ({ f, delay = 0 }) => {
  const x = interpolate(f - delay, [0, 26], [-60, 160], cl);
  return <div style={{ position: "absolute", top: 0, bottom: 0, left: `${x}%`, width: "30%", background: "linear-gradient(100deg, transparent, rgba(255,255,255,0.28), transparent)", transform: "skewX(-18deg)", pointerEvents: "none" }} />;
};
const T: React.FC<{ s: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, w = 600, c = "white", children, style }) => (
  <span style={{ fontFamily: INTER, fontWeight: w, fontSize: s, color: c, letterSpacing: -s * 0.02, lineHeight: 1.15, ...style }}>{children}</span>
);
const Ico: React.FC<{ size: number; color: string; w?: number; children: React.ReactNode }> = ({ size, color, w = 2.2, children }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

/* ───────── 1. Hook: three office photos — glass cover-flow carousel ───────── */
const PHOTOS = ["o1.jpg", "o2.jpg", "o3.jpg"];
const CW = 560;
const CH = 760;
export const Photos: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const out = interpolate(f, [dur - 10, dur], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) });
  const enter = sp(f, -3, 16, 120);
  // carousel position: glides to the next photo on the beat of the words
  const idx = sp(f, 26, 18, 110) + sp(f, 52, 18, 110);
  const tag = rel(2.3, M.photos);
  const no = rel(3.16, M.photos);
  const t = sp(f, tag, 15);
  const dim = k(f, no, no + 8);
  return (
    <div style={{ position: "absolute", top: LOW - 20, left: 0, right: 0, height: 880, perspective: 1600, opacity: (1 - out) * Math.min(1, enter * 1.4), transform: `translateY(${(1 - enter) * 120 + out * 50}px)`, filter: out > 0 ? `blur(${out * 8}px)` : undefined }}>
      {PHOTOS.map((src, i) => {
        const r = i - idx; // 0 = centre
        const ar = Math.min(Math.abs(r), 1.6);
        if (Math.abs(r) > 1.7) return null;
        const x = 540 - CW / 2 + r * 470;
        const sc = 1 - 0.2 * ar;
        const rotY = -Math.max(-1, Math.min(1, r)) * 32;
        const op = 1 - 0.45 * Math.min(ar, 1) - Math.max(0, ar - 1) * 1.5;
        const centre = 1 - Math.min(ar, 1);
        return (
          <div key={src} style={{ position: "absolute", left: x, top: 20, width: CW, height: CH, zIndex: 10 - Math.round(ar * 3), opacity: op, transform: `rotateY(${rotY}deg) scale(${sc})`, filter: `blur(${ar * 3}px) saturate(${1 - dim * 0.55}) brightness(${1 - dim * 0.15 - ar * 0.12})` }}>
            <div style={{ ...glass(52), width: "100%", height: "100%", padding: 12, boxSizing: "border-box", boxShadow: `inset 0 1.5px 0 rgba(255,255,255,0.7), 0 ${20 + 20 * centre}px ${50 + 30 * centre}px rgba(0,0,0,${0.25 + 0.15 * centre})` }}>
              <div style={{ width: "100%", height: "100%", borderRadius: 42, overflow: "hidden" }}>
                <Img src={staticFile(`v13/${src}`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.14 - 0.1 * interpolate(f, [i * 26, i * 26 + 70], [0, 1], cl)})` }} />
              </div>
              {/* glass specular edge */}
              <div style={{ position: "absolute", inset: 0, borderRadius: 52, background: "linear-gradient(135deg, rgba(255,255,255,0.28) 0%, transparent 22%, transparent 78%, rgba(255,255,255,0.12) 100%)", pointerEvents: "none" }} />
            </div>
          </div>
        );
      })}
      {/* page dots */}
      <div style={{ position: "absolute", top: CH + 34, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 12, opacity: 1 - t }}>
        {PHOTOS.map((_, i) => {
          const on = 1 - Math.min(1, Math.abs(i - idx));
          return <div key={i} style={{ width: 14 + on * 22, height: 14, borderRadius: 7, background: `rgba(255,255,255,${0.4 + 0.6 * on})` }} />;
        })}
      </div>
      {/* "qimmat mebel … yetmaydi" */}
      <div style={{ position: "absolute", top: CH - 50, left: 0, right: 0, display: "flex", justifyContent: "center", zIndex: 20 }}>
        <div style={{ ...glass(999), padding: "20px 38px", display: "flex", alignItems: "center", gap: 16, transform: `translateY(${(1 - t) * 40}px) scale(${0.85 + 0.15 * t})`, opacity: Math.min(1, t * 1.5), background: "linear-gradient(160deg, rgba(20,20,24,0.6), rgba(20,20,24,0.4))" }}>
          <Ico size={46} color={dim > 0.5 ? ORANGE : "white"} w={2.4}>
            {dim > 0.5 ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8zM7.5 7.5h.01" />}
          </Ico>
          <T s={46} w={700}>{N("Qimmat mebel")}</T>
          <T s={46} w={500} c="rgba(255,255,255,0.75)" style={{ opacity: dim, width: `${dim * 230}px`, overflow: "hidden", whiteSpace: "nowrap", display: "inline-block" }}>{N("yetmaydi")}</T>
        </div>
      </div>
    </div>
  );
};

/* ───────── 2. Problems list ───────── */
export const Problems: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur);
  const s = sp(f, 0);
  const rows = [
    { t: "Mebel noto‘g‘ri joylashadi", at: rel(8.3, M.problems) },
    { t: "Ortiqcha detallar ko‘payadi", at: rel(9.54, M.problems) },
    { t: "Ish jarayoniga xalal beradi", at: rel(11.64, M.problems) },
  ];
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ ...glass(48), width: 900, padding: "30px 36px 20px", boxSizing: "border-box", transform: `translateY(${(1 - s) * 80}px) scale(${0.92 + 0.08 * s})`, filter: `blur(${(1 - Math.min(1, s)) * 8}px)` }}>
        <T s={30} w={600} c="rgba(255,255,255,0.7)" style={{ letterSpacing: 2 }}>{N("MASALAN")}</T>
        {rows.map((r, i) => {
          const q = sp(f, r.at, 14);
          return (
            <div key={r.t} style={{ display: "flex", alignItems: "center", gap: 22, padding: "18px 0", borderTop: i ? "1px solid rgba(255,255,255,0.18)" : "none", marginTop: i ? 0 : 10, opacity: Math.min(1, q * 1.6), transform: `translateX(${(1 - q) * 60}px)` }}>
              <div style={{ width: 62, height: 62, borderRadius: 18, background: "rgba(255,159,10,0.22)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q})` }}>
                <Ico size={38} color={ORANGE} w={2.4}><path d="M12 3.5 2.8 19.5h18.4z" /><path d="M12 9.5v4.5M12 16.8v.2" /></Ico>
              </div>
              <T s={44} w={600}>{N(r.t)}</T>
            </div>
          );
        })}
        <Sheen f={f} delay={4} />
      </div>
    </div>
  );
};

const Viz: React.FC<{ t: number }> = ({ t }) => {
  const c = sp(t, 0, 16, 140);
  const scan = interpolate(t, [10, 40], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const W = 860;
  const H = 540;
  const rotY = interpolate(t, [0, 60], [-16, 6], { ...cl, easing: Easing.out(Easing.sin) });
  const tag = k(t, 36, 46);
  const corner = (pos: React.CSSProperties, rot: number) => (
    <div style={{ position: "absolute", width: 46, height: 46, borderTop: "4px solid white", borderLeft: "4px solid white", borderRadius: "14px 0 0 0", transform: `rotate(${rot}deg)`, opacity: 0.9, ...pos }} />
  );
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", justifyContent: "center", perspective: 1400 }}>
      <div style={{ ...glass(50), padding: 12, opacity: Math.min(1, c * 1.5), transform: `translateY(${(1 - c) * 120}px) rotateY(${rotY}deg) rotateX(${(1 - c) * 18}deg) scale(${0.86 + 0.14 * c})`, filter: c < 0.98 ? `blur(${(1 - c) * 8}px)` : undefined }}>
        <div style={{ position: "relative", width: W, height: H, borderRadius: 40, overflow: "hidden" }}>
          <Img src={staticFile("v13/o1_sketch.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 58%", transform: `scale(${1.08 - 0.06 * k(t, 0, 60)})` }} />
          <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 ${(1 - scan) * 100}% 0 0)` }}>
            <Img src={staticFile("v13/o1.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 58%", transform: `scale(${1.08 - 0.06 * k(t, 0, 60)})` }} />
          </div>
          {scan > 0 && scan < 1 && (
            <div style={{ position: "absolute", top: 0, bottom: 0, left: `${scan * 100}%`, width: 6, marginLeft: -3, background: "white", boxShadow: "0 0 30px 10px rgba(140,200,255,0.7)" }} />
          )}
          {corner({ left: 22, top: 22 }, 0)}
          {corner({ right: 22, top: 22 }, 90)}
          {corner({ right: 22, bottom: 22 }, 180)}
          {corner({ left: 22, bottom: 22 }, 270)}
          <div style={{ position: "absolute", left: 30, bottom: 30, ...glass(999), padding: "10px 24px", background: "rgba(20,20,24,0.45)", opacity: tag, transform: `translateY(${(1 - tag) * 20}px)` }}>
            <T s={30} w={700}>{N("3D vizualizatsiya")}</T>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ───────── 3. Process: 1 o'lchov → 2 tahlil → 3 3D vizualizatsiya ───────── */
export const Process: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 8, 8);
  const steps = [
    { t: "O‘lchov", at: rel(17.62, M.process) },
    { t: "Tahlil", at: rel(19.42, M.process) },
    { t: "3D vizualizatsiya", at: rel(21.32, M.process) },
  ];
  const active = steps.filter((s) => f >= s.at).length - 1;
  const r3 = steps[2].at;
  return (
    <div style={{ position: "absolute", inset: 0, opacity: p }}>
      {/* 3D visualisation: blueprint sketch turns into the real render under a scan line */}
      {f >= r3 && <Viz t={f - r3} />}
      {/* step tracker */}
      <div style={{ position: "absolute", top: 1655, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ ...glass(999), padding: 10, display: "flex", gap: 8, background: "linear-gradient(160deg, rgba(20,20,24,0.5), rgba(20,20,24,0.3))", transform: `translateY(${(1 - sp(f, 0)) * 80}px)` }}>
          {steps.map((s, i) => {
            const on = i === active;
            const done = i < active;
            const q = k(f, s.at, s.at + 10);
            return (
              <div key={s.t} style={{ display: "flex", alignItems: "center", gap: 12, padding: "16px 26px", borderRadius: 999, background: on ? `rgba(255,255,255,${0.9 * q})` : "transparent" }}>
                <div style={{ width: 40, height: 40, borderRadius: 20, background: done ? GREEN : on ? BLUE : "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {done ? (
                    <Ico size={26} color="white" w={3.2}><path d="M5 12.5l4.5 4.5L19 7.5" /></Ico>
                  ) : (
                    <T s={24} w={700}>{i + 1}</T>
                  )}
                </div>
                <T s={32} w={on ? 700 : 600} c={on && q > 0.5 ? "#111" : "rgba(255,255,255,0.85)"} style={{ whiteSpace: "nowrap" }}>{N(s.t)}</T>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ───────── 4. Everything planned in advance: iOS-style switches ───────── */
export const Checks: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur);
  const s = sp(f, 0);
  const rows = [
    { t: "Mebel joylashuvi", at: 2, icon: <path d="M4 18v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5M4 18h16M6 11V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3M6 18v2M18 18v2" /> },
    { t: "Yoritish", at: rel(24.56, M.checks), icon: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z" /> },
    { t: "Rozetkalar", at: rel(25.42, M.checks), icon: <><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M9.5 10v3M14.5 10v3" /></> },
  ];
  const foot = rel(26.24, M.checks);
  const fq = sp(f, foot, 14);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ ...glass(48), width: 860, padding: "14px 34px", boxSizing: "border-box", transform: `translateY(${(1 - s) * 80}px) scale(${0.92 + 0.08 * s})` }}>
        {rows.map((r, i) => {
          const on = k(f, r.at + 4, r.at + 12);
          return (
            <div key={r.t} style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 0", borderTop: i ? "1px solid rgba(255,255,255,0.18)" : "none" }}>
              <Ico size={46} color="white" w={2}>{r.icon}</Ico>
              <T s={44} w={600} style={{ flex: 1 }}>{N(r.t)}</T>
              {/* switch */}
              <div style={{ width: 110, height: 64, borderRadius: 32, background: interpolate(on, [0, 1], [0, 1]) > 0.5 ? GREEN : "rgba(255,255,255,0.25)", position: "relative", transition: "none" }}>
                <div style={{ position: "absolute", top: 4, left: 4 + on * 46, width: 56, height: 56, borderRadius: 28, background: "white", boxShadow: "0 3px 8px rgba(0,0,0,0.25)" }} />
              </div>
            </div>
          );
        })}
        <Sheen f={f} delay={6} />
      </div>
      <div style={{ marginTop: 18, ...glass(999), padding: "16px 34px", display: "flex", alignItems: "center", gap: 14, opacity: Math.min(1, fq * 1.6), transform: `scale(${0.8 + 0.2 * fq})`, background: "linear-gradient(160deg, rgba(48,209,88,0.45), rgba(48,209,88,0.25))" }}>
        <Ico size={40} color="white" w={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></Ico>
        <T s={40} w={700}>{N("Hammasi oldindan hisoblanadi")}</T>
      </div>
    </div>
  );
};

/* ───────── 5. CTA ───────── */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const p = io(f, dur, 8, 12);
  const s = sp(f, 0);
  const click = rel(30.78, M.cta);
  const press = interpolate(f, [click - 3, click, click + 7], [1, 0.94, 1], cl);
  const pressed = f >= click;
  const b = sp(f, 12, 13);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: p }}>
      <div style={{ ...glass(52), width: 880, padding: "34px 40px 36px", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - s) * 80}px) scale(${0.92 + 0.08 * s})` }}>
        <T s={30} w={600} c="rgba(255,255,255,0.75)" style={{ letterSpacing: 3 }}>A.D.C · INTERYER</T>
        <T s={56} w={700} style={{ textAlign: "center", marginTop: 10 }}>{N("Ofisingizni noldan")}<br />{N("dizayn qilamiz")}</T>
        <div style={{ marginTop: 26, padding: "26px 50px", borderRadius: 999, background: pressed ? BLUE : "white", display: "flex", alignItems: "center", gap: 14, transform: `scale(${b * press})`, boxShadow: pressed ? "0 0 40px rgba(10,132,255,0.6)" : "0 10px 30px rgba(0,0,0,0.25)" }}>
          <T s={44} w={700} c={pressed ? "white" : "#111"}>{N("Konsultatsiyaga yozilish")}</T>
          <Ico size={40} color={pressed ? "white" : "#111"} w={2.6}><path d="M5 12h14M13 6l6 6-6 6" /></Ico>
        </div>
        <Sheen f={f} delay={4} />
      </div>
      <div style={{ marginTop: 20, display: "flex", flexDirection: "column", alignItems: "center", opacity: k(f, click + 6, click + 16) }}>
        {[0, 1, 2].map((i) => (
          <svg key={i} width={60} height={34} viewBox="0 0 24 14" style={{ marginTop: -6, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(f * 0.25 - i * 0.9)) }}>
            <path d="M3 3l9 8 9-8" fill="none" stroke="white" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ))}
        <T s={30} w={600} c="rgba(255,255,255,0.9)" style={{ marginTop: 4, letterSpacing: 2, textShadow: "0 2px 8px rgba(0,0,0,0.5)" }}>{N("PASTDAGI TUGMANI BOSING")}</T>
      </div>
      {/* finger tap */}
      <div style={{ position: "absolute", left: 700, top: 300, width: 70, height: 70, borderRadius: 35, background: "rgba(255,255,255,0.55)", border: "2px solid white", opacity: k(f, click - 14, click - 6) * (1 - k(f, click + 8, click + 16)), transform: `translate(${(1 - k(f, click - 14, click - 2)) * 120}px, ${(1 - k(f, click - 14, click - 2)) * 140}px) scale(${pressed && f < click + 6 ? 0.8 : 1})` }} />
    </div>
  );
};
