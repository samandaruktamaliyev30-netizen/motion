import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, random, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { toNewAlphabet } from "../kiut2/alphabet";

// v37 — "Nega sovuqda telefon zaryadi tez tugaydi?" (kadrlar/14.mp4), teacher outdoors in winter.
// B&W hook (him climbing), then dark-glass "cold tech" cards: draining battery, Li-ion cell, ions in the electrolyte that
// slow down as it freezes, "charge is still there", warm-pocket tip, and a share widget for iPhone fans at the end.
const MONT = "Montserrat37";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin-ext.woff2"), weight: "100 900", unicodeRange: "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+2020, U+20A0-20AB, U+2113, U+2C60-2C7F, U+A720-A7FF" });

const F = (p: string) => staticFile(`v37/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const ICE = "#8fd3ff";
const ICE2 = "#4fa8e8";
const WARM = "#ff8a6b";
const GOOD = "#5fe3a1";
const LOW = "#ff5b6b";
const GLASS = "rgba(12,20,34,0.78)";
const TOP = 1150; // chin ≤ ~1035 in every shot
const CAP_TOP = 1245;
const HOOK_END = 2.33;

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 48.66;
const SIL: [number, number][] = [[17.528, 17.975], [23.276, 23.7], [37.382, 37.788], [39.346, 39.795]];
const KEEP: [number, number][] = (() => {
  const k: [number, number][] = [];
  let a = 0;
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
export const SOVUQ37_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return SOVUQ37_DURATION;
};

const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  return { f, A, B, show: f >= A && f < B, inP, out };
};
const Card: React.FC<{ a: number; b: number; children: React.ReactNode; w?: number; tint?: string }> = ({ a, b, children, w = 880, tint }) => {
  const { show, inP, out } = useWin(a, b);
  if (!show) return null;
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: w, background: GLASS, backdropFilter: "blur(18px)", borderRadius: 38, border: `1.5px solid ${tint ?? "rgba(143,211,255,0.35)"}`,
          boxShadow: "0 24px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.12)", padding: "26px 32px 30px",
          color: "white", fontFamily: MONT, opacity: 1 - out, transformOrigin: "50% 0%",
          transform: `translateY(${(1 - inP) * 120 + out * 30}px) scale(${0.92 + 0.08 * inP})`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
const Pop: React.FC<{ t: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ t, children, style }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 11, stiffness: 200 } });
  if (f < at(t)) return null;
  return <div style={{ ...style, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 16}px) scale(${0.85 + 0.15 * k})` }}>{children}</div>;
};
const Lbl: React.FC<{ children: React.ReactNode; col?: string }> = ({ children, col = ICE }) => (
  <div style={{ fontSize: 24, fontWeight: 800, color: col, letterSpacing: 2 }}>{children}</div>
);
const Chip: React.FC<{ children: React.ReactNode; bg?: string; fg?: string }> = ({ children, bg = "rgba(143,211,255,0.16)", fg = ICE }) => (
  <span style={{ display: "inline-block", background: bg, color: fg, fontWeight: 700, fontSize: 26, padding: "8px 16px", borderRadius: 14, whiteSpace: "nowrap" }}>{children}</span>
);
const Flake: React.FC<{ s: number; o?: number }> = ({ s, o = 1 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{ opacity: o }}>
    <g stroke="white" strokeWidth={1.8} strokeLinecap="round">
      <path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7" />
      <path d="m9.5 3.5 2.5 2 2.5-2M9.5 20.5l2.5-2 2.5 2M3 10.5l3-.8-1-3M21 13.5l-3 .8 1 3M3 13.5l3 .8-1 3M21 10.5l-3-.8 1-3" />
    </g>
  </svg>
);
// battery icon: level 0..1
const Battery: React.FC<{ w: number; level: number; col: string; ghost?: number }> = ({ w, level, col, ghost }) => {
  const h = w * 0.46;
  return (
    <div style={{ position: "relative", width: w + w * 0.06, height: h }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, borderRadius: h * 0.22, border: `${w * 0.025}px solid rgba(255,255,255,0.9)`, boxSizing: "border-box", padding: w * 0.025 }}>
        {ghost !== undefined ? (
          <div style={{ position: "absolute", left: w * 0.05, top: w * 0.05, bottom: w * 0.05, width: `calc(${ghost * 100}% - ${w * 0.1 * ghost}px)`, borderRadius: h * 0.12, border: `3px dashed ${GOOD}`, boxSizing: "border-box", opacity: 0.9 }} />
        ) : null}
        <div style={{ height: "100%", width: `${Math.max(0.02, level) * 100}%`, borderRadius: h * 0.12, background: col, boxShadow: `0 0 24px ${col}` }} />
      </div>
      <div style={{ position: "absolute", right: 0, top: h * 0.32, width: w * 0.06, height: h * 0.36, borderRadius: "0 8px 8px 0", background: "rgba(255,255,255,0.9)" }} />
    </div>
  );
};

// ── 1. hook question: battery drains in the cold ──────────────────────────────
const Drain = () => {
  const { f, A, show } = useWin(2.0, 6.66);
  if (!show) return null;
  const t = f - A;
  const lvl = interpolate(t, [10, 75], [1, 0.12], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const col = lvl > 0.5 ? GOOD : lvl > 0.25 ? WARM : LOW;
  const temp = Math.round(interpolate(t, [0, 60], [5, -12], clamp));
  return (
    <Card a={2.0} b={6.66}>
      <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
        <div style={{ position: "relative" }}>
          <Battery w={300} level={lvl} col={col} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingRight: 18, fontSize: 52, fontWeight: 900, textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
            {Math.round(lvl * 100)}%
          </div>
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10, color: ICE, fontSize: 56, fontWeight: 900 }}>
            <Flake s={46} /> {temp}°C
          </div>
          <div style={{ fontSize: 30, fontWeight: 800, lineHeight: 1.15, marginTop: 8 }}>{N("Sovuqda zaryad")}<br />{N("nega tez tugaydi?")}</div>
        </div>
      </div>
      <Pop t={4.95} style={{ marginTop: 18 }}>
        <Chip bg="rgba(255,138,107,0.16)" fg={WARM}>{N("Bu faqat iPhone muammosi emas")}</Chip>
      </Pop>
    </Card>
  );
};

// ── 2. Li-ion: rechargeable ───────────────────────────────────────────────────
const LiIon = () => {
  const { f, A, show } = useWin(6.72, 11.62);
  if (!show) return null;
  const spin = (f - A) * 6;
  return (
    <Card a={6.72} b={11.62}>
      <Lbl>{N("HOZIRGI TELEFONLAR BATAREYASI")}</Lbl>
      <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 16 }}>
        <div style={{ width: 170, height: 170, borderRadius: 40, background: `linear-gradient(140deg, ${ICE2}, #2a5d9c)`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 64, fontWeight: 900, boxShadow: `0 0 40px rgba(79,168,232,0.5)` }}>
          Li<sup style={{ fontSize: 36 }}>+</sup>
        </div>
        <div>
          <div style={{ fontSize: 50, fontWeight: 900, lineHeight: 1.05 }}>{N("LITIY-ION")}</div>
          <Pop t={9.74} style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 12 }}>
            <svg width={44} height={44} viewBox="0 0 24 24" style={{ transform: `rotate(${spin}deg)` }}>
              <path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4.5h-4.5" fill="none" stroke={GOOD} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span style={{ fontSize: 30, fontWeight: 700, color: GOOD }}>{N("qayta zaryadlanadi")}</span>
          </Pop>
        </div>
      </div>
    </Card>
  );
};

// ── 3+4. ions in the electrolyte, then the cold makes it thick ────────────────
const COLD_T = 19.18;
const Ions = () => {
  const { f, A, show } = useWin(11.74, 26.4);
  if (!show) return null;
  const C = at(COLD_T);
  const cold = interpolate(f, [C, C + 40], [0, 1], { ...clamp, easing: EASE });
  // integrate speed so dots slow down smoothly instead of jumping
  const fast = 9, slow = 1.6;
  const pos = (fr: number) => {
    const before = Math.min(fr, C) - A;
    const after = Math.max(0, fr - C);
    const blend = (x: number) => (x < 40 ? fast * x - ((fast - slow) * x * x) / 80 : fast * 40 - ((fast - slow) * 40) / 2 + slow * (x - 40));
    return Math.max(0, before) * fast + blend(after);
  };
  const p = pos(f);
  const W = 800, H = 230, X0 = 90, X1 = W - 90;
  const lane = X1 - X0;
  const dots = new Array(16).fill(0).map((_, i) => {
    const y = 30 + random(`y${i}`) * (H - 60);
    const off = random(`x${i}`) * lane;
    const x = X0 + ((off + p * (0.8 + random(`s${i}`) * 0.4)) % lane);
    return { x, y };
  });
  const elec = `rgba(${Math.round(interpolate(cold, [0, 1], [79, 170]))},${Math.round(interpolate(cold, [0, 1], [168, 215]))},${Math.round(interpolate(cold, [0, 1], [232, 255]))},${interpolate(cold, [0, 1], [0.22, 0.5])})`;
  return (
    <Card a={11.74} b={26.4} tint={cold > 0.5 ? "rgba(200,235,255,0.6)" : undefined}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Lbl>{N("BATAREYA ICHIDA")}</Lbl>
        <div style={{ opacity: cold, display: "flex", alignItems: "center", gap: 8, color: ICE, fontWeight: 900, fontSize: 30 }}>
          <Flake s={30} /> {N("SOVUQ")}
        </div>
      </div>
      <div style={{ position: "relative", width: W, height: H, marginTop: 14 }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 70, height: H, borderRadius: 16, background: "#3c4a60", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900 }}>−</div>
        <div style={{ position: "absolute", right: 0, top: 0, width: 70, height: H, borderRadius: 16, background: "#3c4a60", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 40, fontWeight: 900 }}>+</div>
        <div style={{ position: "absolute", left: 80, right: 80, top: 0, height: H, borderRadius: 16, background: elec, overflow: "hidden" }}>
          {/* frost creeping in from the edges */}
          <div style={{ position: "absolute", inset: 0, opacity: cold, background: "radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0) 45%, rgba(230,245,255,0.55) 100%)" }} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ position: "absolute", left: 40 + i * 110, top: 20 + (i % 2) * 140, opacity: cold * 0.55 }}>
              <Flake s={34} />
            </div>
          ))}
        </div>
        {dots.map((d, i) => (
          <div key={i} style={{ position: "absolute", left: d.x - 17, top: d.y - 17, width: 34, height: 34, borderRadius: 17, background: "white", color: "#1d4f86", fontSize: 18, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `${-14 * (1 - cold)}px 0 16px rgba(255,255,255,${0.55 * (1 - cold)})` }}>
            Li<sup style={{ fontSize: 11 }}>+</sup>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 18, minHeight: 50 }}>
        {cold < 0.01 ? (
          <>
            <Pop t={12.6}><Chip bg="rgba(255,255,255,0.12)" fg="white">{N("Li⁺ ionlari")}</Chip></Pop>
            <Pop t={14.42}><Chip>{N("+ elektrolit")}</Chip></Pop>
            <Pop t={17.32}><Chip bg="rgba(95,227,161,0.16)" fg={GOOD}>{N("suyuq · tokni o'tkazadi")}</Chip></Pop>
          </>
        ) : (
          <>
            <Pop t={20.5}><Chip>{N("qovushqoqlik ↑")}</Chip></Pop>
            <Pop t={22.2}><Chip>{N("quyuqlashadi")}</Chip></Pop>
            <Pop t={24.2}><Chip bg="rgba(255,91,107,0.16)" fg={LOW}>{N("ionlar sekinlashadi")}</Chip></Pop>
          </>
        )}
      </div>
    </Card>
  );
};

// ── 5. the charge is still there ──────────────────────────────────────────────
const StillThere = () => {
  const { f, A, show } = useWin(26.52, 32.3);
  if (!show) return null;
  const lvl = interpolate(f - A, [6, 40], [0.6, 0.15], { ...clamp, easing: EASE });
  const ghost = f >= at(28.18) ? 0.6 : undefined;
  return (
    <Card a={26.52} b={32.3}>
      <Lbl>{N("ZARYAD YO'QOLMAYDI")}</Lbl>
      <div style={{ display: "flex", alignItems: "center", gap: 34, marginTop: 18 }}>
        <div style={{ position: "relative" }}>
          <Battery w={300} level={lvl} col={lvl > 0.3 ? WARM : LOW} ghost={ghost} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingRight: 18, fontSize: 50, fontWeight: 900, textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
            {Math.round(lvl * 100)}%
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Pop t={28.18}><Chip bg="rgba(95,227,161,0.16)" fg={GOOD}>{N("zaryad bor")}</Chip></Pop>
          <Pop t={29.38}><Chip bg="rgba(255,138,107,0.16)" fg={WARM}>{N("berilishi sekin")}</Chip></Pop>
          <Pop t={30.82}><Chip bg="rgba(255,91,107,0.16)" fg={LOW}>{N("kamroq ko'rsatadi")}</Chip></Pop>
        </div>
      </div>
    </Card>
  );
};

// ── 6. tip: keep it warm ──────────────────────────────────────────────────────
const Tip = () => {
  const { f, A, show } = useWin(33.7, 37.3);
  if (!show) return null;
  const glow = 0.5 + 0.5 * Math.sin((f - A) / 6);
  return (
    <Card a={33.7} b={37.3} tint="rgba(255,138,107,0.55)">
      <Lbl col={WARM}>{N("NIMA QILISH KERAK?")}</Lbl>
      <div style={{ display: "flex", alignItems: "center", gap: 28, marginTop: 16 }}>
        <div style={{ width: 150, height: 150, borderRadius: 75, background: `radial-gradient(circle, rgba(255,138,107,${0.55 + 0.25 * glow}) 0%, rgba(255,138,107,0) 70%)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={92} height={92} viewBox="0 0 24 24">
            <rect x="7" y="2.5" width="10" height="19" rx="2.4" fill="none" stroke="white" strokeWidth={1.6} />
            <path d="M3 13c0 5 3.5 8.5 9 8.5s9-3.5 9-8.5" fill="none" stroke={WARM} strokeWidth={2} strokeLinecap="round" />
            <path d="M10.5 18.5h3" stroke="white" strokeWidth={1.4} strokeLinecap="round" />
          </svg>
        </div>
        <div style={{ fontSize: 40, fontWeight: 900, lineHeight: 1.15 }}>
          {N("Telefonni tanaga")}
          <br />
          <span style={{ color: WARM }}>{N("yaqinroq")}</span> {N("saqlang")}
        </div>
      </div>
    </Card>
  );
};

// ── 6b. the joke: iPhone batteries don't pick a season — always flat ─────────
const SEASONS = ["Qish", "Bahor", "Yoz", "Kuz"];
const Joke = () => {
  const { f, A, show } = useWin(40.56, 44.15);
  if (!show) return null;
  const S0 = at(42.2);
  const al = at(43.0);
  const ak = spring({ frame: f - al, fps: FPS, config: { damping: 9, stiffness: 220 } });
  const shake = f >= al && f < al + 12 ? Math.sin((f - al) * 2.2) * (12 - (f - al)) * 0.9 : 0;
  const blink = Math.floor((f - A) / 8) % 2 === 0 ? 1 : 0.35;
  return (
    <Card a={40.56} b={44.15} tint="rgba(255,91,107,0.5)">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Lbl col={LOW}>{N("iPHONE ZARYADI")}</Lbl>
        <div style={{ fontSize: 24, fontWeight: 700, color: "rgba(255,255,255,0.6)" }}>{N("sezon tanlamaydi")}</div>
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 16 }}>
        {SEASONS.map((n, i) => {
          const k = spring({ frame: f - S0 - i * 4, fps: FPS, config: { damping: 12, stiffness: 220 } });
          return (
            <div key={n} style={{ flex: 1, borderRadius: 20, background: "rgba(255,255,255,0.07)", padding: "14px 0 12px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: f < S0 + i * 4 ? 0.25 : 1, transform: `scale(${f < S0 + i * 4 ? 0.9 : 0.9 + 0.1 * k})` }}>
              <div style={{ fontSize: 26, fontWeight: 800 }}>{N(n)}</div>
              <div style={{ opacity: f < S0 + i * 4 ? 1 : blink }}>
                <Battery w={110} level={0.04} col={LOW} />
              </div>
              <div style={{ fontSize: 30, fontWeight: 900, color: LOW }}>1%</div>
            </div>
          );
        })}
      </div>
      {f >= al ? (
        <div style={{ position: "absolute", left: "50%", top: 60, width: 660, marginLeft: -330, transform: `translateX(${shake}px) scale(${0.7 + 0.3 * ak}) rotate(${(1 - ak) * -4}deg)`, opacity: Math.min(1, ak * 1.5), background: "rgba(245,245,247,0.97)", borderRadius: 28, color: "#111", textAlign: "center", boxShadow: "0 30px 70px rgba(0,0,0,0.55)", overflow: "hidden" }}>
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
    </Card>
  );
};

// ── 7. share widget (Referns style) ───────────────────────────────────────────
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg37" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg37)" strokeWidth={1.8} strokeLinejoin="round" />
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
  // little planes fly off after the share tap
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
      <Pop t={45.6} style={{ marginTop: 18 }}>
        <Chip bg="rgba(12,20,34,0.78)" fg="white">{N("iPhone'chi do'stlaringizga yuboring")}</Chip>
      </Pop>
    </div>
  );
};

// ── captions (v35b style: Montserrat, ice-white, soft shadow) ─────────────────
type Cap = [number, number, string, string[]?];
const CAPS: Cap[] = [
  [0.0, 1.85, "Akmal aka, nima qilyapsiz?", ["nima"]],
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

// B&W → colour flash at the hook cut
const Flash = () => {
  const f = useCurrentFrame();
  const H = at(HOOK_END);
  const o = interpolate(f, [H - 2, H, H + 7], [0, 0.75, 0], clamp);
  return o > 0 ? <AbsoluteFill style={{ background: "white", opacity: o }} /> : null;
};

const PushClip: React.FC<{ a: number; len: number; odd: boolean }> = ({ a, len, odd }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], odd ? [1.05, 1.015] : [1.0, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 700px" }}>
      <Video src={F("plate.mp4")} muted trimBefore={Math.round(a * FPS)} />
    </AbsoluteFill>
  );
};
// the hook shot (0–2.33 s) in black & white
const BW: React.FC = () => {
  const f = useCurrentFrame();
  const H = at(HOOK_END);
  return f < H ? <AbsoluteFill style={{ backdropFilter: "grayscale(1) contrast(1.12)" }} /> : null;
};

export const Sovuq37: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    {CLIPS.map((c, i) => (
      <Sequence key={i} from={c.out} durationInFrames={c.len}>
        <PushClip a={c.a} len={c.len} odd={i % 2 === 1} />
      </Sequence>
    ))}
    <BW />
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
    <Flash />
    <Drain />
    <LiIon />
    <Ions />
    <StillThere />
    <Tip />
    <Joke />
    <Share />
    <Captions />
  </AbsoluteFill>
);
