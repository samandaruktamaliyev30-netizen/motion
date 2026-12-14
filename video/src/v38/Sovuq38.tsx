import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { toNewAlphabet } from "../kiut2/alphabet";

// v38 — full re-edit of v37 ("Sovuqda zaryad", kadrlar/14.mp4). The B&W climbing shot is cut; the video opens on
// "Bilasizmi…". New, more "documentary" look: no boxes — big kinetic type and thin HUD call-outs over a dark bottom
// scrim, a round "microscope" view of the ions that freezes, cool colour grade, punch-in zooms on every cut.
const MONT = "Montserrat38";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin-ext.woff2"), weight: "100 900", unicodeRange: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+2020, U+20A0-20AB, U+2113, U+2C60-2C7F, U+A720-A7FF" });

const F = (p: string) => staticFile(`v38/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const ICE = "#9ad8ff";
const WARM = "#ff8a6b";
const GOOD = "#5fe3a1";
const LOW = "#ff5b6b";
const DIM = "rgba(255,255,255,0.62)";
const TOP = 1150; // chin ≤ ~1035 in every shot
const CAP_TOP = 1245;
const SHADOW = "0 3px 8px rgba(4,10,24,0.85), 0 10px 30px rgba(4,10,24,0.6)";

// ── cuts ──────────────────────────────────────────────────────────────────────
const START = 1.9; // drop the B&W climbing shot
const SHOT1 = 2.33; // first real frame of the talking shot
const END_SRC = 48.66;
const SIL: [number, number][] = [[17.528, 17.975], [23.276, 23.7], [37.382, 37.788], [39.346, 39.795]];
const KEEP: [number, number][] = (() => {
  const k: [number, number][] = [];
  let a = START;
  for (const [s, e] of SIL) {
    k.push([a, s + 0.12]);
    a = e - 0.12;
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
export const SOVUQ38_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return SOVUQ38_DURATION;
};
// moments that get a punch-in (camera cuts + cuts in the talk + the question)
const PUNCH = [6.77, 11.74, 19.18, 26.52, 32.34, 37.97, 40.56, 44.27];
export const SFX_WHOOSH = [2.94, 6.72, 11.74, 19.18, 26.52, 33.7, 40.56, 45.5];
export const SFX_POP = [3.88, 8.96, 12.6, 14.42, 17.32, 20.64, 22.22, 28.18, 29.38, 30.82, 43.0];
export const toOut = (t: number) => at(t) / FPS;

const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 16, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  return { f, A, B, show: f >= A && f < B, inP, out };
};
const Pop: React.FC<{ t: number; children: React.ReactNode; style?: React.CSSProperties; dx?: number }> = ({ t, children, style, dx = 0 }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 12, stiffness: 190 } });
  if (f < at(t)) return null;
  return <div style={{ ...style, opacity: Math.min(1, k * 1.5), transform: `translate(${(1 - k) * dx}px, ${(1 - k) * 18}px)` }}>{children}</div>;
};
// big kinetic word: slides up out of a mask
const Rise: React.FC<{ t: number; children: React.ReactNode; size: number; col?: string; w?: number }> = ({ t, children, size, col = "white", w = 900 }) => {
  const f = useCurrentFrame();
  const k = interpolate(f - at(t), [0, 9], [0, 1], { ...clamp, easing: EASE });
  if (f < at(t)) return null;
  return (
    <div style={{ overflow: "hidden", lineHeight: 1.02, paddingBottom: 4 }}>
      <div style={{ fontSize: size, fontWeight: 900, color: col, letterSpacing: -1.5, transform: `translateY(${(1 - k) * 105}%)`, textShadow: SHADOW, maxWidth: w }}>{children}</div>
    </div>
  );
};
// HUD label: dot + thin line + small caps text
const Hud: React.FC<{ t: number; children: React.ReactNode; col?: string; line?: number; right?: boolean }> = ({ t, children, col = ICE, line = 60, right }) => {
  const f = useCurrentFrame();
  const k = interpolate(f - at(t), [0, 10], [0, 1], { ...clamp, easing: EASE });
  if (f < at(t)) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, flexDirection: right ? "row-reverse" : "row", opacity: Math.min(1, k * 2) }}>
      <div style={{ width: 12, height: 12, borderRadius: 6, background: col, boxShadow: `0 0 12px ${col}` }} />
      <div style={{ width: line * k, height: 2, background: col, opacity: 0.8 }} />
      <div style={{ fontSize: 28, fontWeight: 800, color: col, letterSpacing: 1.2, textTransform: "uppercase", whiteSpace: "nowrap", textShadow: SHADOW, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>{children}</div>
    </div>
  );
};
const Flake: React.FC<{ s: number; o?: number; col?: string }> = ({ s, o = 1, col = "white" }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{ opacity: o }}>
    <g stroke={col} strokeWidth={1.8} strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2M3 10.5l3-.8-1-3M21 13.5l-3 .8 1 3M3 13.5l3 .8-1 3M21 10.5l-3-.8 1-3" />
    </g>
  </svg>
);
const Battery: React.FC<{ w: number; level: number; col: string; ghost?: number }> = ({ w, level, col, ghost }) => {
  const h = w * 0.46;
  return (
    <div style={{ position: "relative", width: w + w * 0.06, height: h }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, borderRadius: h * 0.22, border: `${w * 0.025}px solid rgba(255,255,255,0.92)`, boxSizing: "border-box", padding: w * 0.025 }}>
        {ghost !== undefined ? (
          <div style={{ position: "absolute", left: w * 0.05, top: w * 0.05, bottom: w * 0.05, width: `calc(${ghost * 100}% - ${w * 0.1 * ghost}px)`, borderRadius: h * 0.12, border: `3px dashed ${GOOD}`, boxSizing: "border-box" }} />
        ) : null}
        <div style={{ height: "100%", width: `${Math.max(0.02, level) * 100}%`, borderRadius: h * 0.12, background: col, boxShadow: `0 0 24px ${col}` }} />
      </div>
      <div style={{ position: "absolute", right: 0, top: h * 0.32, width: w * 0.06, height: h * 0.36, borderRadius: "0 8px 8px 0", background: "rgba(255,255,255,0.92)" }} />
    </div>
  );
};
// bottom scrim that fades in under every graphic
const Scrim = () => {
  const f = useCurrentFrame();
  const wins: [number, number][] = [[2.9, 6.66], [6.72, 11.62], [11.74, 26.4], [26.52, 32.3], [33.7, 37.3], [40.56, 44.15], [45.5, 99]];
  let o = 0;
  for (const [a, b] of wins) o = Math.max(o, interpolate(f, [at(a) - 4, at(a) + 6, at(b) - 6, at(b)], [0, 1, 1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o, background: "linear-gradient(to bottom, rgba(4,10,22,0) 52%, rgba(4,10,22,0.55) 64%, rgba(4,10,22,0.82) 100%)" }} />;
};

// ── 1. headline: SOVUQDA / ZARYAD 100→12% / TEZ TUGAYDI ───────────────────────
const Intro = () => {
  const { f, show, out } = useWin(2.9, 6.66);
  if (!show) return null;
  const Z = at(3.88);
  const lvl = interpolate(f, [Z, Z + 32], [1, 0.12], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const col = lvl > 0.5 ? GOOD : lvl > 0.25 ? WARM : LOW;
  const temp = Math.round(interpolate(f, [at(2.94), at(2.94) + 40], [4, -12], clamp));
  return (
    <div style={{ position: "absolute", top: TOP, left: 70, right: 70, fontFamily: MONT, opacity: 1 - out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <Pop t={2.94}><Flake s={64} col={ICE} /></Pop>
        <Rise t={2.94} size={96} col={ICE}>{N("SOVUQDA")}</Rise>
        <Pop t={3.1} style={{ marginLeft: "auto", fontSize: 54, fontWeight: 800, color: ICE, textShadow: SHADOW }}>{temp}°</Pop>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 24, marginTop: 10 }}>
        <Rise t={3.88} size={96}>{N("ZARYAD")}</Rise>
        {f >= Z ? (
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginLeft: "auto" }}>
            <Battery w={150} level={lvl} col={col} />
            <div style={{ fontSize: 60, fontWeight: 900, color: col, minWidth: 140, textAlign: "right", fontVariantNumeric: "tabular-nums", textShadow: SHADOW }}>{Math.round(lvl * 100)}%</div>
          </div>
        ) : null}
      </div>
      <Rise t={4.14} size={96} col={LOW}>{N("TEZ TUGAYDI")}</Rise>
      <div style={{ marginTop: 22 }}>
        <Hud t={4.95} col={WARM}>{N("faqat iPhone muammosi emas")}</Hud>
      </div>
    </div>
  );
};

// ── 2. Li-ion cell with call-outs ─────────────────────────────────────────────
const Cell = () => {
  const { f, A, show, inP, out } = useWin(6.72, 11.62);
  if (!show) return null;
  const fill = interpolate(f, [at(9.86), at(9.86) + 30], [0.25, 1], { ...clamp, easing: EASE });
  const shine = ((f - A) * 6) % 400;
  return (
    <div style={{ position: "absolute", top: TOP + 10, left: 0, right: 0, fontFamily: MONT, opacity: 1 - out }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 40 }}>
        {/* the cell, lying on its side */}
        <div style={{ position: "relative", width: 380, height: 170, transform: `translateX(${(1 - inP) * -200}px)`, opacity: inP }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "linear-gradient(180deg, #5c6d86 0%, #d9e3ef 28%, #7b8aa1 60%, #2f3a4c 100%)", overflow: "hidden", boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>
            <div style={{ position: "absolute", left: 18, top: 18, bottom: 18, width: `calc(${fill * 100}% - 36px)`, borderRadius: 20, background: `linear-gradient(180deg, ${GOOD}, #2aa86f)`, opacity: 0.9 }} />
            <div style={{ position: "absolute", top: 0, bottom: 0, left: shine - 60, width: 50, background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.45), rgba(255,255,255,0))", transform: "skewX(-20deg)" }} />
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 58, fontWeight: 900, color: "#0e1726" }}>
              Li<sup style={{ fontSize: 30 }}>+</sup>
            </div>
          </div>
          <div style={{ position: "absolute", right: -18, top: 55, width: 20, height: 60, borderRadius: "0 10px 10px 0", background: "#c7d2e0" }} />
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Rise t={8.96} size={62}>{N("LITIY-ION")}</Rise>
          <Hud t={9.86} col={GOOD} line={30}>{N("qayta zaryadlanadi")}</Hud>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 24 }}>
        <Hud t={7.5} col={DIM} line={30}>{N("hozirgi telefonlar batareyasi")}</Hud>
      </div>
    </div>
  );
};

// ── 3+4. microscope view: ions in the electrolyte, then it freezes ────────────
const COLD_T = 19.18;
const Scope = () => {
  const { f, A, show, inP, out } = useWin(11.74, 26.4);
  if (!show) return null;
  const C = at(COLD_T);
  const cold = interpolate(f, [C, C + 45], [0, 1], { ...clamp, easing: EASE });
  const fast = 7, slow = 1.1;
  const before = Math.max(0, Math.min(f, C) - A);
  const x = Math.max(0, f - C);
  const after = x < 45 ? fast * x - ((fast - slow) * x * x) / 90 : fast * 45 - ((fast - slow) * 45) / 2 + slow * (x - 45);
  const p = before * fast + after;
  const D = 440, R = D / 2;
  const ions = new Array(22).fill(0).map((_, i) => {
    const y = 40 + random(`y${i}`) * (D - 80);
    const off = random(`x${i}`) * D;
    const wob = Math.sin((p + i * 40) / 30) * 8 * (1 - cold * 0.8);
    const xx = ((off + p * (0.75 + random(`s${i}`) * 0.5)) % (D + 60)) - 30;
    return { x: xx, y: y + wob };
  });
  const speed = Math.round(interpolate(cold, [0, 1], [100, 18]));
  const temp = Math.round(interpolate(cold, [0, 1], [20, -12]));
  const liquid = `radial-gradient(circle at 40% 35%, rgba(${Math.round(interpolate(cold, [0, 1], [70, 185]))},${Math.round(interpolate(cold, [0, 1], [150, 222]))},${Math.round(interpolate(cold, [0, 1], [230, 255]))},0.9) 0%, rgba(${Math.round(interpolate(cold, [0, 1], [18, 90]))},${Math.round(interpolate(cold, [0, 1], [52, 120]))},${Math.round(interpolate(cold, [0, 1], [110, 170]))},0.95) 100%)`;
  return (
    <div style={{ position: "absolute", top: TOP - 20, left: 0, right: 0, fontFamily: MONT, opacity: 1 - out }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 34 }}>
        <div style={{ position: "relative", width: D, height: D, transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.4) }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: R, background: liquid, overflow: "hidden", boxShadow: `0 0 0 6px rgba(255,255,255,0.85), 0 0 0 14px rgba(255,255,255,0.12), 0 0 60px rgba(79,168,232,${0.5 - cold * 0.2})` }}>
            {ions.map((d, i) => (
              <div key={i} style={{ position: "absolute", left: d.x - 19, top: d.y - 19, width: 38, height: 38, borderRadius: 19, background: "white", color: "#1d4f86", fontSize: 19, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `${-18 * (1 - cold)}px 0 18px rgba(255,255,255,${0.6 * (1 - cold)})` }}>
                Li<sup style={{ fontSize: 11 }}>+</sup>
              </div>
            ))}
            {/* frost */}
            <div style={{ position: "absolute", inset: 0, opacity: cold, background: "radial-gradient(circle, rgba(255,255,255,0) 40%, rgba(235,248,255,0.75) 100%)" }} />
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} style={{ position: "absolute", left: R + Math.cos(i * 0.9) * (R - 50) - 22, top: R + Math.sin(i * 0.9) * (R - 50) - 22, opacity: cold * 0.8, transform: `rotate(${i * 25}deg) scale(${0.6 + cold * 0.6})` }}>
                <Flake s={44} />
              </div>
            ))}
            {/* crosshair */}
            <div style={{ position: "absolute", left: R - 1, top: 20, bottom: 20, width: 2, background: "rgba(255,255,255,0.18)" }} />
            <div style={{ position: "absolute", top: R - 1, left: 20, right: 20, height: 2, background: "rgba(255,255,255,0.18)" }} />
          </div>
        </div>
        {/* gauges */}
        <div style={{ display: "flex", flexDirection: "column", gap: 26, width: 330 }}>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: DIM, letterSpacing: 2 }}>{N("HARORAT")}</div>
            <div style={{ fontSize: 64, fontWeight: 900, color: cold > 0.3 ? ICE : "white", fontVariantNumeric: "tabular-nums", textShadow: SHADOW }}>{temp > 0 ? `+${temp}` : temp}°C</div>
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: DIM, letterSpacing: 2 }}>{N("IONLAR TEZLIGI")}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 8 }}>
              <div style={{ flex: 1, height: 14, borderRadius: 7, background: "rgba(255,255,255,0.15)", overflow: "hidden" }}>
                <div style={{ width: `${speed}%`, height: "100%", borderRadius: 7, background: speed > 50 ? GOOD : LOW }} />
              </div>
              <div style={{ fontSize: 34, fontWeight: 900, color: speed > 50 ? GOOD : LOW, width: 92, textAlign: "right", fontVariantNumeric: "tabular-nums" }}>{speed}%</div>
            </div>
          </div>
        </div>
      </div>
      {/* call-outs under the scope */}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 12, marginTop: 26, paddingLeft: 90, minHeight: 130 }}>
        {cold < 0.01 ? (
          <>
            <Hud t={12.6} col="white">{N("Li⁺ ionlari")}</Hud>
            <Hud t={14.42} col={ICE}>{N("elektrolit")}</Hud>
            <Hud t={17.32} col={GOOD}>{N("suyuq · tokni o'tkazadi")}</Hud>
          </>
        ) : (
          <>
            <Hud t={20.64} col={ICE}>{N("qovushqoqlik ↑")}</Hud>
            <Hud t={22.22} col={ICE}>{N("quyuqlashadi")}</Hud>
            <Hud t={24.2} col={LOW}>{N("ionlar sekinlashadi")}</Hud>
          </>
        )}
      </div>
    </div>
  );
};

// ── 5. screen vs reality ──────────────────────────────────────────────────────
const Reality = () => {
  const { f, A, show, out } = useWin(26.52, 32.3);
  if (!show) return null;
  const shown = interpolate(f - A, [6, 40], [0.6, 0.15], { ...clamp, easing: EASE });
  const real = f >= at(28.18) ? interpolate(f, [at(28.18), at(28.18) + 16], [0, 0.6], { ...clamp, easing: EASE }) : 0;
  const Bar: React.FC<{ label: string; v: number; col: string; dashed?: boolean }> = ({ label, v, col, dashed }) => (
    <div style={{ marginTop: 14 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, fontWeight: 800, color: DIM, letterSpacing: 1.5 }}>
        <span>{label}</span>
        <span style={{ color: col, fontSize: 40, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{Math.round(v * 100)}%</span>
      </div>
      <div style={{ height: 30, borderRadius: 15, background: "rgba(255,255,255,0.12)", marginTop: 8, overflow: "hidden" }}>
        <div style={{ width: `${v * 100}%`, height: "100%", borderRadius: 15, background: dashed ? `repeating-linear-gradient(-45deg, ${col}, ${col} 12px, rgba(95,227,161,0.55) 12px, rgba(95,227,161,0.55) 24px)` : col }} />
      </div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: TOP, left: 80, right: 80, fontFamily: MONT, opacity: 1 - out }}>
      <Rise t={26.6} size={72}>{N("ZARYAD YO'QOLMAYDI")}</Rise>
      <Bar label={N("EKRANDA")} v={shown} col={shown > 0.3 ? WARM : LOW} />
      {f >= at(28.18) ? <Bar label={N("ASLIDA")} v={real} col={GOOD} dashed /> : null}
      <div style={{ display: "flex", gap: 28, marginTop: 22 }}>
        <Hud t={29.38} col={WARM} line={24}>{N("berilishi sekin")}</Hud>
        <Hud t={30.82} col={LOW} line={24}>{N("kamroq ko'rsatadi")}</Hud>
      </div>
    </div>
  );
};

// ── 6. tip ────────────────────────────────────────────────────────────────────
const Tip = () => {
  const { f, A, show, out } = useWin(33.7, 37.3);
  if (!show) return null;
  const glow = 0.5 + 0.5 * Math.sin((f - A) / 5);
  return (
    <div style={{ position: "absolute", top: TOP, left: 80, right: 80, fontFamily: MONT, opacity: 1 - out }}>
      <Hud t={33.7} col={WARM} line={30}>{N("nima qilish kerak?")}</Hud>
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 20 }}>
        <Pop t={34.14} style={{ width: 170, height: 170, borderRadius: 85, flexShrink: 0, background: `radial-gradient(circle, rgba(255,138,107,${0.6 + 0.3 * glow}) 0%, rgba(255,138,107,0) 70%)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={100} height={100} viewBox="0 0 24 24">
            <rect x="7" y="2.5" width="10" height="19" rx="2.4" fill="none" stroke="white" strokeWidth={1.6} />
            <path d="M3 13c0 5 3.5 8.5 9 8.5s9-3.5 9-8.5" fill="none" stroke={WARM} strokeWidth={2} strokeLinecap="round" />
          </svg>
        </Pop>
        <div>
          <Rise t={34.5} size={66}>{N("TANAGA")}</Rise>
          <Rise t={35.1} size={66} col={WARM}>{N("YAQINROQ")}</Rise>
          <Rise t={35.52} size={66}>{N("SAQLANG")}</Rise>
        </div>
      </div>
    </div>
  );
};

// ── 7. the joke: iPhone batteries don't pick a season ─────────────────────────
const SEASONS = ["Qish", "Bahor", "Yoz", "Kuz"];
const Joke = () => {
  const { f, A, show, out } = useWin(40.56, 44.15);
  if (!show) return null;
  const S0 = at(42.2);
  const al = at(43.0);
  const ak = spring({ frame: f - al, fps: FPS, config: { damping: 9, stiffness: 220 } });
  const shake = f >= al && f < al + 12 ? Math.sin((f - al) * 2.2) * (12 - (f - al)) * 0.9 : 0;
  const blink = Math.floor((f - A) / 8) % 2 === 0 ? 1 : 0.35;
  return (
    <div style={{ position: "absolute", top: TOP, left: 70, right: 70, fontFamily: MONT, opacity: 1 - out }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <Rise t={40.6} size={62} col={LOW}>{N("iPhone ZARYADI")}</Rise>
        <Pop t={42.2} style={{ fontSize: 30, fontWeight: 800, color: DIM }}>{N("sezon tanlamaydi")}</Pop>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 18 }}>
        {SEASONS.map((n, i) => {
          const on = f >= S0 + i * 4;
          const k = spring({ frame: f - S0 - i * 4, fps: FPS, config: { damping: 12, stiffness: 220 } });
          return (
            <div key={n} style={{ flex: 1, borderRadius: 22, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.14)", padding: "14px 0 12px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: on ? 1 : 0, transform: `translateY(${(1 - k) * 30}px)` }}>
              <div style={{ fontSize: 28, fontWeight: 800 , color: "white"}}>{N(n)}</div>
              <div style={{ opacity: blink }}>
                <Battery w={110} level={0.04} col={LOW} />
              </div>
              <div style={{ fontSize: 32, fontWeight: 900, color: LOW }}>1%</div>
            </div>
          );
        })}
      </div>
      {f >= al ? (
        <div style={{ position: "absolute", left: "50%", top: 70, width: 660, marginLeft: -330, transform: `translateX(${shake}px) scale(${0.7 + 0.3 * ak}) rotate(${(1 - ak) * -4}deg)`, opacity: Math.min(1, ak * 1.5), background: "rgba(245,245,247,0.97)", borderRadius: 28, color: "#111", textAlign: "center", boxShadow: "0 30px 70px rgba(0,0,0,0.55)", overflow: "hidden" }}>
          <div style={{ padding: "24px 24px 18px" }}>
            <div style={{ fontSize: 38, fontWeight: 800 }}>{N("Batareya o'tirib qoldi")}</div>
            <div style={{ fontSize: 28, fontWeight: 500, color: "#555", marginTop: 6 }}>{N("1% qoldi. Yana. Har doimgidek.")}</div>
          </div>
          <div style={{ display: "flex", borderTop: "1px solid #ccc", fontSize: 30, fontWeight: 700, color: "#2a6fdb" }}>
            <div style={{ flex: 1, padding: "14px 0", borderRight: "1px solid #ccc" }}>{N("Ko'nikdim")}</div>
            <div style={{ flex: 1, padding: "14px 0" }}>{N("Powerbank qani?")}</div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

// ── 8. share widget (Referns style) ───────────────────────────────────────────
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg38" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg38)" strokeWidth={1.8} strokeLinejoin="round" />
  </svg>
);
const Heart: React.FC<{ s: number; col: string }> = ({ s, col }) => (
  <svg width={s} height={s} viewBox="0 0 24 24">
    <path d="M12 21s-7.5-4.6-10-9.2C.3 8.4 2.2 4 6.3 4c2.2 0 3.7 1.3 4.6 2.6h2.2C14 5.3 15.5 4 17.7 4c4.1 0 6 4.4 4.3 7.8C19.5 16.4 12 21 12 21Z" fill={col} />
  </svg>
);
const Hand: React.FC = () => (
  <svg width={64} height={64} viewBox="0 0 24 24">
    <path d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10h.5V8.5a1.5 1.5 0 0 1 3 0V10h.3V9.2a1.5 1.5 0 0 1 3 0v6.3c0 3.6-2.6 6.5-6.2 6.5-2.2 0-3.7-.8-4.9-2.4l-3.1-4.4a1.5 1.5 0 0 1 2.3-1.9L9 15V11Z" fill="white" stroke="#111" strokeWidth={1.1} strokeLinejoin="round" />
  </svg>
);
const Share = () => {
  const { f, A, show, inP } = useWin(45.5, 99);
  if (!show) return null;
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [16, 40, 56];
  const cx = interpolate(t, [3, TAP[0], TAP[0] + 4, TAP[1], TAP[1] + 4, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [3, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 8 ? 1 - Math.sin((d / 8) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  const fly = t - TAP[0];
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%", fontFamily: MONT }}>
      <div style={{ width: 190, height: 190, borderRadius: 95, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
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
        {fly > 0 && fly < 30
          ? [0, 1, 2].map((i) => (
              <div key={i} style={{ position: "absolute", left: 30 + fly * (6 + i * 2), top: -10 - fly * (4 + i * 1.5), opacity: interpolate(fly, [0, 6, 30], [0, 1, 0], clamp), transform: `scale(${0.5 + i * 0.15})` }}>
                <Plane s={44} />
              </div>
            ))
          : null}
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [2, 6, TAP[2] + 12, TAP[2] + 20], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
      <div style={{ marginTop: 22 }}>
        <Hud t={45.7} col="white" line={24}>{N("iPhone'chi do'stlaringizga yuboring")}</Hud>
      </div>
    </div>
  );
};

// ── captions (house premium style) ────────────────────────────────────────────
type Cap = [number, number, string, string[]?];
const CAPS: Cap[] = [
  [1.9, 2.9, "Bilasizmi,", ["Bilasizmi,"]],
  [32.3, 33.65, "Bunday holatda nima qilish kerak?", ["nima"]],
  [37.6, 39.3, "Endi iPhone'larda qanaqa ustunlik bor?", ["iPhone'larda"]],
  [39.5, 40.55, "iPhone'larning ustunligimi?", ["ustunligimi?"]],
  [44.18, 45.5, "Videomiz foydali bo'lgan bo'lsa,", ["foydali"]],
];
const Captions = () => {
  const f = useCurrentFrame();
  const c = CAPS.find(([a, b]) => f >= at(a) && f < at(b));
  if (!c) return null;
  const A = at(c[0]), B = at(c[1]);
  const words = N(c[2]).split(" ");
  const hi = (c[3] ?? []).map((h) => N(h));
  const out = interpolate(f, [B - 4, B], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 30, left: 40, right: 40, opacity: out }}>
      <div style={{ position: "absolute", inset: "-10px 30px", borderRadius: 120, background: "radial-gradient(ellipse at center, rgba(6,14,30,0.62) 0%, rgba(6,14,30,0.38) 45%, rgba(6,14,30,0) 72%)", filter: "blur(18px)" }} />
      <div style={{ position: "relative", padding: "30px 40px", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "2px 16px" }}>
        {words.map((w, i) => {
          const k = interpolate(f - A, [i * 2, 8 + i * 2], [0, 1], { ...clamp, easing: EASE });
          const isHi = hi.some((h) => w.replace(/[.,!?:;—]/g, "") === h.replace(/[.,!?:;—]/g, ""));
          return (
            <span key={i} style={{ display: "inline-block", fontFamily: MONT, fontWeight: 800, fontSize: 50, lineHeight: 1.3, letterSpacing: 0.2, color: isHi ? ICE : "#eef5ff", opacity: k, transform: `translateY(${(1 - k) * 22}px)`, filter: `blur(${(1 - k) * 6}px)`, textShadow: "0 3px 6px rgba(4,10,24,0.85), 0 8px 24px rgba(4,10,24,0.55)" }}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ── footage: cool grade + punch-in zooms ──────────────────────────────────────
const Plate: React.FC = () => {
  const f = useCurrentFrame();
  let z = 1 + 0.03 * (f / SOVUQ38_DURATION);
  for (const t of PUNCH) {
    const P = at(t);
    if (f >= P) z += interpolate(f - P, [0, 7], [0.1, 0], { ...clamp, easing: EASE }) * 1;
  }
  // gentle breathing push on the long explanation
  z += 0.04 * interpolate(f, [at(11.74), at(26.4)], [0, 1], clamp) * (f < at(26.52) ? 1 : 0);
  const S1 = at(SHOT1);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 760px", filter: "saturate(0.9) contrast(1.07)" }}>
      {CLIPS.map((c, i) =>
        i === 0 ? (
          <React.Fragment key={i}>
            <Sequence from={0} durationInFrames={S1}>
              <Img src={F("first.jpg")} style={{ width: 1080, height: 1920, transform: `scale(${interpolate(f, [0, S1], [1.18, 1.0], { ...clamp, easing: EASE })})` }} />
            </Sequence>
            <Sequence from={S1} durationInFrames={c.len - S1}>
              <Video src={F("plate.mp4")} muted trimBefore={Math.round(SHOT1 * FPS)} />
            </Sequence>
          </React.Fragment>
        ) : (
          <Sequence key={i} from={c.out} durationInFrames={c.len}>
            <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
          </Sequence>
        ),
      )}
    </AbsoluteFill>
  );
};

export const Sovuq38: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    {/* cool winter tone + vignette */}
    <AbsoluteFill style={{ background: "rgba(40,110,170,0.10)", mixBlendMode: "soft-light" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)" }} />
    <Scrim />
    <Intro />
    <Cell />
    <Scope />
    <Reality />
    <Tip />
    <Joke />
    <Share />
    <Captions />
  </AbsoluteFill>
);
