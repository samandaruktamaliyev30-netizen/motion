import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { AdcGlass } from "../v11/Scenes";
import { AMBER, card, Check, cl, Cursor, DeepBg, GREEN, Grow, Icon, INK, k, LightBg, MUTED, Pill, sp, T, VIOLET, VIOLET2 } from "../v18/kit";
import { FULL, HOOK, LOW, M, t56 } from "./timeline";

/* Light app-UI family (v17/v18) with a few new ideas: a "claim" card for the other studio's video,
   a receipt that keeps adding items, a problems meter that drops, and object-type tiles. */
const F = (p: string) => staticFile(`v19/${p}`);
const relF = (frame: number, base: { from: number }) => frame - base.from;
const Low: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);
const Warn: React.FC<{ size?: number }> = ({ size = 30 }) => (
  <Icon size={size} c={AMBER} w={2.4}><path d="M12 3l10 18H2z" /><path d="M12 10v5M12 18v.5" /></Icon>
);
const Clip: React.FC<{ src: string; dur: number; zoom?: [number, number] }> = ({ src, dur, zoom = [1.04, 1.12] }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, dur], zoom, cl);
  return (
    <AbsoluteFill style={{ transform: `scale(${s})` }}>
      <OffthreadVideo src={F(src)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
    </AbsoluteFill>
  );
};

/* ───────── 0. Hook: the other studio's claim, shown as a framed clip (face pixelated) ───────── */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const s = sp(f, 0, 16, 120);
  const tilt = interpolate(f, [0, HOOK], [-6, 2], cl);
  const lbl = sp(f, 6, 14);
  const q = sp(f, Math.round(3.76 * 30), 11, 200);
  return (
    <AbsoluteFill>
      <DeepBg f={f} />
      <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: lbl, transform: `translateY(${(1 - lbl) * -30}px)` }}>
        <Pill style={{ background: "rgba(255,255,255,0.12)", boxShadow: "none" }}>
          <Icon size={30} c="white" w={2}><path d="M7 7h4v4H7zM13 7h4v4h-4z" /><path d="M7 11c0 3-1 5-3 6M13 11c0 3-1 5-3 6" /></Icon>
          <T s={30} w={600} c="rgba(255,255,255,0.85)">{N("Bozordagi va’dalar")}</T>
        </Pill>
      </div>
      <div style={{ position: "absolute", top: 300, left: 80, right: 80, perspective: 1600 }}>
        <div style={{ position: "relative", borderRadius: 36, overflow: "hidden", border: "3px solid rgba(255,255,255,0.25)", boxShadow: "0 40px 90px rgba(0,0,0,0.6)", transform: `translateY(${(1 - s) * 200}px) scale(${0.86 + 0.14 * s}) rotateY(${tilt}deg)`, opacity: Math.min(1, s * 1.5) }}>
          <OffthreadVideo src={F("hook.mp4")} muted style={{ width: "100%", display: "block" }} />
          <div style={{ position: "absolute", left: 22, top: 22 }}>
            <Pill style={{ padding: "8px 18px", background: "rgba(23,22,43,0.6)", boxShadow: "none" }}>
              <div style={{ width: 14, height: 14, borderRadius: 7, background: AMBER }} />
              <T s={24} w={700} c="white">{N("Boshqa studiya")}</T>
            </Pill>
          </div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1570, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: q, transform: `scale(${0.85 + 0.15 * q})` }}>
        <Pill style={{ background: `linear-gradient(135deg, ${AMBER}, #FCD34D)`, padding: "14px 30px" }}>
          <T s={40} w={800}>{N("Rostdanmi?")}</T>
        </Pill>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 1. What "cheap design" often is: only a layout, or a low-quality 3D (light) ───────── */
const PlanSvg: React.FC<{ p: number }> = ({ p }) => (
  <svg viewBox="0 0 200 150" width="100%" height="100%" fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round">
    {["M10 10 H190 V140 H10 Z", "M90 10 V80 H10", "M90 60 H140 V140", "M140 10 V40", "M140 90 H190"].map((d, i) => (
      <path key={i} d={d} strokeDasharray={600} strokeDashoffset={600 * (1 - Math.min(1, Math.max(0, p * 1.6 - i * 0.15)))} />
    ))}
  </svg>
);
export const Arzon: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.arzon;
  const h = sp(f, 0, 14);
  const a = sp(f, relF(t56(4.4), R), 14);
  const b = sp(f, relF(t56(5.85), R), 14);
  const draw = k(f, relF(t56(4.5), R), relF(t56(5.6), R));
  const pix = interpolate(f, [relF(t56(5.9), R), relF(t56(6.4), R)], [1, 14], cl);
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: h, transform: `translateY(${(1 - h) * -30}px)` }}>
        <Pill><T s={28} w={600} c={MUTED}>{N("Arzon dizayn ichida nima bor?")}</T></Pill>
      </div>
      <div style={{ position: "absolute", top: 640, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 30 }}>
        <div style={{ ...card, padding: 22, display: "flex", gap: 24, alignItems: "center", opacity: Math.min(1, a * 1.4), transform: `translateX(${(1 - a) * -120}px)` }}>
          <div style={{ width: 340, height: 250, borderRadius: 20, background: "#F7F5FF", padding: 18, boxSizing: "border-box" }}><PlanSvg p={draw} /></div>
          <div style={{ flex: 1 }}>
            <T s={26} w={700} c={MUTED} style={{ letterSpacing: 2 }}>{N("FAQAT")}</T>
            <div><T s={56} w={800}>{N("Planirovka")}</T></div>
          </div>
        </div>
        <div style={{ ...card, padding: 22, display: "flex", gap: 24, alignItems: "center", opacity: Math.min(1, b * 1.4), transform: `translateX(${(1 - b) * 120}px)` }}>
          <div style={{ position: "relative", width: 340, height: 250, borderRadius: 20, overflow: "hidden" }}>
            <Img src={F("r_kitchen.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: `blur(${(pix - 1) * 0.5}px) saturate(${1 - (pix - 1) * 0.04})`, imageRendering: "pixelated" }} />
          </div>
          <div style={{ flex: 1 }}>
            <Pill style={{ background: "#FFF4E0", boxShadow: "none", padding: "6px 16px" }}><Warn size={26} /><T s={24} w={800} c={AMBER}>{N("sifatsiz")}</T></Pill>
            <div style={{ marginTop: 8 }}><T s={56} w={800}>3D</T></div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 2. Questions pop up during the renovation (below the chin) ───────── */
export const Savol: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const R = M.savol;
  const qs: [number, string][] = [
    [8.6, "Rozetka qayerda bo‘ladi?"],
    [9.1, "Qancha plitka kerak?"],
  ];
  const x = sp(f, relF(t56(9.6), R), 12, 200);
  const out = 1 - k(f, dur - 6, dur);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ width: 860, display: "flex", flexDirection: "column", gap: 16 }}>
        {qs.map(([t, l], i) => {
          const p = sp(f, relF(t56(t), R), 13, 200);
          return (
            <div key={i} style={{ alignSelf: i % 2 ? "flex-end" : "flex-start", opacity: Math.min(1, p * 1.5), transform: `scale(${0.7 + 0.3 * p})`, transformOrigin: i % 2 ? "100% 100%" : "0 100%" }}>
              <div style={{ ...card, borderRadius: 30, borderBottomLeftRadius: i % 2 ? 30 : 8, borderBottomRightRadius: i % 2 ? 8 : 30, padding: "20px 28px", display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, background: "#F1EDFF", display: "flex", alignItems: "center", justifyContent: "center" }}><T s={30} w={800} c={VIOLET}>?</T></div>
                <T s={38} w={700}>{N(l)}</T>
              </div>
            </div>
          );
        })}
        <div style={{ alignSelf: "center", opacity: x, transform: `translateY(${(1 - x) * 30}px) scale(${0.9 + 0.1 * x})` }}>
          <div style={{ padding: "18px 30px", borderRadius: 28, background: `linear-gradient(90deg, ${AMBER}, #FBBF24)`, display: "flex", alignItems: "center", gap: 12, boxShadow: "0 16px 40px rgba(245,158,11,0.4)" }}>
            <T s={44} w={800}>+ {N("Qo‘shimcha xarajatlar")}</T>
          </div>
        </div>
      </div>
    </Low>
  );
};

/* ───────── 3. Receipt: working drawings and the estimate are added on top (deep) ───────── */
export const Chek: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.chek;
  const s = sp(f, 0, 14);
  const rows: [number, string, boolean][] = [
    [10.8, "Arzon dizayn", false],
    [11.24, "Ishchi chizmalar", true],
    [11.86, "Smeta", true],
  ];
  const tot = sp(f, relF(t56(13.25), R), 12, 200);
  const grow = interpolate(f, [relF(t56(11.2), R), relF(t56(13.4), R)], [0.3, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill>
      <DeepBg f={f} />
      <div style={{ position: "absolute", top: 450, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: s }}>
        <Pill style={{ background: "rgba(255,255,255,0.12)", boxShadow: "none" }}><T s={28} w={600} c="rgba(255,255,255,0.85)">{N("Oqibatda")}</T></Pill>
      </div>
      <div style={{ position: "absolute", top: 560, left: 110, right: 110, transform: `translateY(${(1 - s) * 120}px) rotate(${(1 - s) * -4}deg)`, opacity: s }}>
        <div style={{ background: "white", borderRadius: "28px 28px 0 0", padding: "34px 40px 26px", boxShadow: "0 40px 90px rgba(0,0,0,0.45)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <Icon size={42}><path d="M6 2h12v20l-3-2-3 2-3-2-3 2z" /><path d="M9 7h6M9 11h6M9 15h4" /></Icon>
            <T s={44} w={800}>{N("Hisob")}</T>
          </div>
          {rows.map(([t, l, extra], i) => {
            const p = sp(f, relF(t56(t), R), 13);
            return (
              <Grow key={i} p={p} h={90}>
                <div style={{ marginTop: 22, paddingBottom: 18, borderBottom: "2px dashed #E5E2F0", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: Math.min(1, p * 1.4), transform: `translateX(${(1 - p) * 50}px)` }}>
                  <T s={40} w={700} c={extra ? INK : MUTED}>{extra ? "+ " : ""}{N(l)}</T>
                  {extra ? (
                    <Pill style={{ background: "#FFF4E0", boxShadow: "none", padding: "6px 16px" }}><T s={26} w={800} c={AMBER}>{N("alohida")}</T></Pill>
                  ) : (
                    <Check p={sp(f, relF(t56(t), R) + 4, 12, 200)} size={40} c={VIOLET} />
                  )}
                </div>
              </Grow>
            );
          })}
          <Grow p={tot} h={130}>
            <div style={{ marginTop: 26, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <T s={46} w={800}>{N("Jami")}</T>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 90 }}>
                {[0.35, 0.55, 0.8, 1].map((hh, i) => (
                  <div key={i} style={{ width: 30, height: 90 * hh * grow, borderRadius: 8, background: i === 3 ? AMBER : "#F3D9A6" }} />
                ))}
              </div>
            </div>
          </Grow>
        </div>
        {/* torn receipt edge */}
        <svg width="100%" height="26" viewBox="0 0 100 10" preserveAspectRatio="none" style={{ display: "block" }}>
          <path d={`M0 0 ${Array.from({ length: 20 }, (_, i) => `L${i * 5 + 2.5} 10 L${i * 5 + 5} 0`).join(" ")} Z`} fill="white" />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 4. Our goal: a full project that cuts the problems (team B-roll) ───────── */
export const Maqsad: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.maqsad;
  const len = R.to - R.from;
  const clips: [string, number][] = [["t0171.mp4", 52], ["t0169.mp4", 50], ["t0174.mp4", len - 102]];
  let acc = 0;
  const meter = interpolate(f, [relF(t56(18.9), R), relF(t56(19.9), R)], [0.9, 0.18], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const c = sp(f, 4, 14);
  const items: [number, string][] = [
    [19.7, "3D dizayn"],
    [20.0, "Ishchi chizmalar"],
    [20.3, "Smeta"],
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: "#120E33" }}>
      {clips.map(([src, l], i) => {
        const from = acc;
        acc += l;
        return (
          <Sequence key={i} from={from} durationInFrames={l + (i < clips.length - 1 ? 8 : 0)} layout="none">
            <FadeIn first={i === 0}><Clip src={src} dur={l + 8} zoom={[1.03, 1.1]} /></FadeIn>
          </Sequence>
        );
      })}
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(20,16,50,0.15) 20%, rgba(20,16,50,0.6) 100%)" }} />
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
        <div style={{ transform: "scale(0.62)" }}><AdcGlass f={f} /></div>
      </div>
      <div style={{ position: "absolute", top: 900, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, c * 1.4) }}>
        <div style={{ ...card, width: 880, padding: "26px 34px 28px", transform: `translateY(${(1 - c) * 80}px)` }}>
          <T s={30} w={600} c={MUTED}>{N("Maqsadimiz")}</T>
          <div><T s={52} w={800}>{N("To‘liq loyiha")}</T></div>
          <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 16 }}>
            <T s={32} w={700} style={{ width: 230 }}>{N("Muammolar")}</T>
            <div style={{ flex: 1, height: 22, borderRadius: 11, background: "#ECEAF4", overflow: "hidden" }}>
              <div style={{ width: `${meter * 100}%`, height: "100%", borderRadius: 11, background: meter > 0.5 ? `linear-gradient(90deg, #FBBF24, ${AMBER})` : `linear-gradient(90deg, ${GREEN}, #4ADE80)` }} />
            </div>
            <Icon size={40} c={meter > 0.5 ? AMBER : GREEN} w={2.6}><path d="M12 5v14M5 12l7 7 7-7" /></Icon>
          </div>
          <div style={{ marginTop: 18, display: "flex", gap: 12, flexWrap: "wrap" }}>
            {items.map(([t, l], i) => {
              const p = sp(f, relF(t56(t), R), 12, 200);
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 18px", borderRadius: 24, background: "#F3F0FF", opacity: p, transform: `scale(${0.7 + 0.3 * p})` }}>
                  <Check p={p} size={32} c={VIOLET} />
                  <T s={30} w={700}>{N(l)}</T>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
const FadeIn: React.FC<{ first?: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const f = useCurrentFrame();
  const o = first ? 1 : interpolate(f, [0, 8], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/* ───────── 5. Who it is for (below the chin): flat, office, commercial + professional team ───────── */
export const Obyekt: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const R = M.obyekt;
  const s = sp(f, 0, 14);
  const tiles: [number, string, React.ReactNode][] = [
    [21.36, "Kvartira", <><path d="M3 11l9-7 9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" /></>],
    [22.06, "Ofis", <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2" /></>],
    [23.04, "Noturar obyekt", <><path d="M3 9l2-5h14l2 5" /><path d="M4 9v11h16V9" /><path d="M3 9h18M9 20v-6h6v6" /></>],
  ];
  const team = sp(f, relF(t56(24.36), R), 12, 200);
  const out = 1 - k(f, dur - 6, dur);
  return (
    <Low style={{ opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ ...card, width: 880, padding: "24px 26px 26px", transform: `translateY(${(1 - s) * 90}px) scale(${0.92 + 0.08 * s})` }}>
        <div style={{ display: "flex", gap: 16 }}>
          {tiles.map(([t, l, ic], i) => {
            const p = sp(f, relF(t56(t), R), 12, 200);
            const on = p > 0.5;
            return (
              <div key={i} style={{ flex: 1, padding: "22px 10px", borderRadius: 24, background: on ? `linear-gradient(135deg, ${VIOLET}, #9B7BFF)` : "#F5F3FB", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, transform: `scale(${0.92 + 0.08 * p})` }}>
                <Icon size={56} c={on ? "white" : VIOLET2} w={1.8}>{ic}</Icon>
                <T s={l.length > 10 ? 28 : 32} w={700} c={on ? "white" : MUTED}>{N(l)}</T>
              </div>
            );
          })}
        </div>
        <Grow p={team} h={96}>
          <div style={{ marginTop: 18, padding: "14px 20px", borderRadius: 22, background: "#ECFDF3", display: "flex", alignItems: "center", gap: 14 }}>
            <Check p={team} size={44} />
            <T s={36} w={800}>{N("Professional jamoa")}</T>
            <div style={{ flex: 1 }} />
            <T s={30} w={800} c={VIOLET}>A.D.C</T>
          </div>
        </Grow>
      </div>
    </Low>
  );
};

/* ───────── 6. CTA (full, light): button with a click ───────── */
export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.cta;
  const s = sp(f, 0, 14);
  const click = relF(t56(28.4), R);
  const cur = interpolate(f, [8, click], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const press = f >= click && f < click + 5;
  const ring = interpolate(f, [click, click + 18], [0, 1], cl);
  const done = sp(f, click + 6, 12, 200);
  const arrow = sp(f, 4, 10, 200);
  const bob = Math.sin(f / 5) * 8;
  return (
    <AbsoluteFill>
      <LightBg f={f} />
      <div style={{ position: "absolute", top: 520, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: k(f, 2, 12) }}>
        <Pill><div style={{ width: 14, height: 14, borderRadius: 7, background: VIOLET }} /><T s={30} w={700} c={VIOLET}>A.D.C Studio</T></Pill>
      </div>
      <div style={{ position: "absolute", top: 640, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: s, transform: `translateY(${(1 - s) * 40}px)` }}>
        <T s={74} w={800} style={{ letterSpacing: -2, textAlign: "center" }}>{N("Professional")}</T>
        <T s={74} w={800} c={VIOLET} style={{ letterSpacing: -2 }}>{N("interyer dizayn")}</T>
      </div>
      <div style={{ position: "absolute", top: 940, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ position: "relative", transform: `scale(${(0.9 + 0.1 * sp(f, 6, 14)) * (press ? 0.95 : 1)})` }}>
          <div style={{ position: "absolute", inset: -12 - 28 * ring, borderRadius: 70, border: `3px solid rgba(108,77,246,${0.8 * (1 - ring)})` }} />
          <div style={{ ...card, borderRadius: 60, padding: "30px 52px", display: "flex", alignItems: "center", gap: 20, background: `linear-gradient(135deg, ${VIOLET}, #8B6BFF)`, border: "1.5px solid rgba(255,255,255,0.5)" }}>
            {done > 0.05 ? (
              <Check p={done} size={58} c="rgba(255,255,255,0.25)" />
            ) : (
              <Icon size={58} c="white" w={2}><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /><path d="M8 9h8M8 13h5" /></Icon>
            )}
            <T s={54} w={800} c="white">{N("Bepul konsultatsiya")}</T>
          </div>
          <Cursor x={interpolate(cur, [0, 1], [780, 540])} y={interpolate(cur, [0, 1], [240, 80])} press={press} o={k(f, 8, 14)} />
        </div>
        <div style={{ marginTop: 60, opacity: Math.min(1, arrow * 1.4), transform: `translateY(${bob * arrow}px)` }}>
          <Pill><T s={34} w={700} c={INK}>{N("Pastdagi tugmani bosing")}</T><Icon size={38} c={VIOLET} w={2.6}><path d="M12 5v14M5 12l7 7 7-7" /></Icon></Pill>
        </div>
      </div>
    </AbsoluteFill>
  );
};
