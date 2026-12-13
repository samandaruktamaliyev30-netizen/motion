import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

const MONT = "Montserrat36";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-cyrillic.woff2"), weight: "100 900", unicodeRange: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" });
const INTER = MONT;

// v36 — Russian version of v35 (kadrlar/10.mp4): same lesson (Mr of H₂O, H₂SO₄, Al₂(SO₄)₃), Russian captions/cards.
// Same v35b style: white cards, navy text, sky accent, Montserrat captions with soft shadow. Adds an M vs Mr comparison card.
const F = (p: string) => staticFile(`v36/${p}`);
const FPS = 30;
const N = (x: string) => x;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SKY = "#5aa9e6";
const SOFT = "#4f6788";
const NAVY = "#1b3358";
const MUTED = "#7d8ea8";
const SCALE = 0.86;
const TOP = 1235; // face shots: chin ≤ ~1010; paper shots: his writing sits in the upper half
const CAP_TOP = 1245;

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 93.9;
const SIL: [number, number][] = [
  [1.459, 1.887], [3.147, 3.548], [6.166, 6.67], [9.411, 9.935], [13.168, 13.689], [16.99, 17.392], [22.887, 23.385], [26.559, 27.051],
  [32.312, 33.01], [36.147, 36.551], [45.581, 45.986], [59.838, 60.326], [66.12, 66.825], [68.384, 68.859], [79.973, 80.378], [86.777, 87.186],
];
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
export const MR36_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return MR36_DURATION;
};

const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  return { f, A, B, show: f >= A && f < B, inP, out };
};
const Card: React.FC<{ a: number; b: number; children: React.ReactNode; w?: number }> = ({ a, b, children, w = 900 }) => {
  const { show, inP, out } = useWin(a, b);
  if (!show) return null;
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: w, background: "white", borderRadius: 40, boxShadow: "0 24px 60px rgba(8,20,40,0.35)", padding: "26px 34px 30px",
          color: NAVY, fontFamily: INTER, opacity: 1 - out, transformOrigin: "50% 0%",
          transform: `translateY(${(1 - inP) * 140 + out * 30}px) scale(${(0.9 + 0.1 * inP) * SCALE})`,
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
  return <span style={{ display: "inline-block", ...style, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 16}px) scale(${0.8 + 0.2 * k})` }}>{children}</span>;
};
const Lbl: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 24, fontWeight: 700, color: MUTED, letterSpacing: 0.5 }}>{children}</div>
);
const Tag: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = SKY }) => (
  <span style={{ display: "inline-block", background: bg, color: "white", fontWeight: 700, fontSize: 22, letterSpacing: 0.3, padding: "6px 12px", whiteSpace: "nowrap", borderRadius: 10 }}>{children}</span>
);
// one "Ar · n" term: the Ar in white, the atom count in sky
const T: React.FC<{ t: number; ar: string; n: string; plus?: boolean }> = ({ t, ar, n, plus }) => (
  <Pop t={t} style={{ marginRight: 10 }}>
    {plus ? <span style={{ color: MUTED, marginRight: 10 }}>+</span> : null}
    {ar}
    <span style={{ color: MUTED }}>·</span>
    <span style={{ color: SKY }}>{n}</span>
  </Pop>
);
const Result: React.FC<{ t: number; v: string }> = ({ t, v }) => (
  <Pop t={t}>
    <span style={{ color: MUTED, margin: "0 10px 0 2px" }}>=</span>
    <span style={{ background: SKY, color: "white", borderRadius: 14, padding: "0 16px" }}>{v}</span>
  </Pop>
);
const Molar: React.FC<{ t: number; v: string; note?: string }> = ({ t, v, note }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 18, minHeight: 56 }}>
    <Pop t={t}>
      <span style={{ fontSize: 44, fontWeight: 800 }}>
        M = {v} <span style={{ color: SOFT, fontSize: 36 }}>г/моль</span>
      </span>
    </Pop>
    {note ? <Pop t={t + 0.9}><Tag bg={NAVY}>{N(note)}</Tag></Pop> : null}
  </div>
);

// ── title ─────────────────────────────────────────────────────────────────────
const Title = () => {
  const { f, A, show, out } = useWin(3.16, 5.44);
  if (!show) return null;
  const k = spring({ frame: f - A - 2, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, textAlign: "center", fontFamily: INTER, opacity: 1 - out }}>
      <Pop t={3.16}><Tag>ХИМИЯ · УРОК 1</Tag></Pop>
      <div style={{ fontWeight: 900, fontSize: 70, color: "white", letterSpacing: -1, lineHeight: 1.06, marginTop: 14, transform: `scale(${0.85 + 0.15 * k})`, opacity: k, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
        ОТНОСИТЕЛЬНАЯ
        <br />
        МОЛЕКУЛЯРНАЯ МАССА <span style={{ color: SKY }}>Mr</span>
      </div>
    </div>
  );
};

// ── H₂O ───────────────────────────────────────────────────────────────────────
const Water = () => (
  <Card a={9.54} b={40.1}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Lbl>ПРИМЕР 1 · ВОДА</Lbl>
      <Pop t={18.9}><Tag bg={NAVY}>O₁ — «1» не пишут</Tag></Pop>
    </div>
    <div style={{ fontSize: 30, fontWeight: 600, color: SOFT, marginTop: 12 }}>
      <Pop t={10.3}>Mr = Ar(H)·n(H) + Ar(O)·n(O)</Pop>
    </div>
    <div style={{ fontSize: 50, fontWeight: 800, marginTop: 14, whiteSpace: "nowrap" }}>
      <Pop t={9.6} style={{ marginRight: 14 }}>Mr(H₂O)</Pop>
      <Pop t={20.18} style={{ marginRight: 12, color: MUTED }}>=</Pop>
      <T t={20.2} ar="1" n="2" />
      <T t={23.54} ar="16" n="1" plus />
      <Result t={28.5} v="18" />
    </div>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10, minHeight: 44 }}>
      <Pop t={29.3}><Tag bg={MUTED}>без г/моль</Tag></Pop>
      <Pop t={33.78}><Tag bg={NAVY}>M и Mr численно равны</Tag></Pop>
    </div>
    <Molar t={37.96} v="18" />
  </Card>
);

// ── H₂SO₄ ─────────────────────────────────────────────────────────────────────
const Sulfat = () => (
  <Card a={41.68} b={59.9}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Lbl>ПРИМЕР 2 · СЕРНАЯ КИСЛОТА</Lbl>
      <Pop t={54.06}><Tag bg={NAVY}>Mr — безразмерная</Tag></Pop>
    </div>
    <div style={{ fontSize: 30, fontWeight: 600, color: SOFT, marginTop: 12 }}>
      <Pop t={43.78}>2 H</Pop> <Pop t={44.36} style={{ margin: "0 6px" }}>· 1 S</Pop> <Pop t={45.04}>· 4 O</Pop>
    </div>
    <div style={{ fontSize: 44, fontWeight: 800, marginTop: 12, whiteSpace: "nowrap" }}>
      <Pop t={41.9} style={{ marginRight: 14 }}>Mr(H₂SO₄)</Pop>
      <Pop t={45.72} style={{ marginRight: 12, color: MUTED }}>=</Pop>
      <T t={45.74} ar="1" n="2" />
      <T t={47.18} ar="32" n="1" plus />
      <T t={48.68} ar="16" n="4" plus />
    </div>
    <div style={{ fontSize: 50, fontWeight: 800, marginTop: 6 }}>
      <Result t={50.5} v="98" />
    </div>
    <Molar t={56.96} v="98" />
  </Card>
);

// ── Al₂(SO₄)₃ ─────────────────────────────────────────────────────────────────
const Alyuminiy = () => {
  const f = useCurrentFrame();
  const br = (t: number, ch: string) => (f >= at(t) ? <Pop t={t} style={{ color: SKY, marginRight: 6 }}>{ch}</Pop> : null);
  return (
    <Card a={60.02} b={77.25}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Lbl>ПРИМЕР 3 · СУЛЬФАТ АЛЮМИНИЯ</Lbl>
        <Pop t={68.3}><Tag bg={NAVY}>открываем скобку</Tag></Pop>
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, marginTop: 14 }}>
        <Pop t={60.5}>Mr(Al₂(SO₄)₃)</Pop> <Pop t={63.16} style={{ color: MUTED }}>=</Pop>
      </div>
      <div style={{ fontSize: 44, fontWeight: 800, marginTop: 8, whiteSpace: "nowrap" }}>
        <T t={63.54} ar="27" n="2" />
        <Pop t={67.8} style={{ color: MUTED, marginRight: 10 }}>+</Pop>
        {br(68.3, "(")}
        <T t={69.54} ar="32" n="1" />
        <T t={70.74} ar="16" n="4" plus />
        {br(71.58, ")")}
        <Pop t={73.32} style={{ color: SKY }}>·3</Pop>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 10 }}>
        <span style={{ fontSize: 50, fontWeight: 800 }}>
          <Result t={75.3} v="342" />
        </span>
        <Pop t={72.7}><span style={{ fontSize: 30, fontWeight: 700, color: MUTED }}>54 + 96·3</span></Pop>
      </div>
      <Molar t={76.62} v="342" />
    </Card>
  );
};

// ── M vs Mr ───────────────────────────────────────────────────────────────────
const Row: React.FC<{ t: number; sym: string; what: string; unit: string; col: string }> = ({ t, sym, what, unit, col }) => (
  <Pop t={t} style={{ display: "flex", width: "100%" }}>
    <div style={{ display: "flex", alignItems: "center", gap: 22, width: "100%", marginTop: 14 }}>
      <div style={{ width: 120, height: 96, borderRadius: 22, background: col, color: "white", fontSize: 52, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{sym}</div>
      <div style={{ textAlign: "left" }}>
        <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.1 }}>{what}</div>
        <div style={{ fontSize: 28, fontWeight: 600, color: MUTED, marginTop: 4 }}>{unit}</div>
      </div>
    </div>
  </Pop>
);
const Compare = () => (
  <Card a={82.14} b={89.06}>
    <Lbl>РАВНЫ ТОЛЬКО ЧИСЛЕННО</Lbl>
    <Row t={82.42} sym="M" what="для вещества" unit="молярная масса · г/моль" col={SKY} />
    <Row t={84.1} sym="Mr" what="для одной молекулы" unit="относительная · без единиц" col={NAVY} />
  </Card>
);

// ── subscribe widget (Referns style) ─────────────────────────────────────────
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg36" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg36)" strokeWidth={1.8} strokeLinejoin="round" />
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
const Subscribe = () => {
  const { f, A, show, inP } = useWin(90.6, 99);
  if (!show) return null;
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [14, 26, 40];
  const cx = interpolate(t, [3, TAP[0], TAP[0] + 4, TAP[1], TAP[1] + 4, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [3, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 8 ? 1 - Math.sin((d / 8) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP - 40, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%" }}>
      <div style={{ width: 210, height: 210, borderRadius: 105, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={F("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -14, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={56} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={60} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 34, color: "white", padding: "14px 28px", borderRadius: 14, minWidth: 260, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? "Вы подписаны" : "Подписаться"}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [2, 6, TAP[2] + 12, TAP[2] + 20], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions (white, key words in a sky box) ──────────────────────────────────
type Cap = [number, number, string, string[]?];
const CAPS: Cap[] = [
  [0.0, 1.46, "Знаете, что вы должны знать", ["знать"]],
  [1.46, 3.1, "на первом уроке по химии?", ["химии?"]],
  [5.46, 7.4, "Если вам дана формула вещества —", ["формула"]],
  [7.4, 9.42, "H₂O, это вода.", ["H₂O,"]],
  [40.22, 41.6, "Например, серная кислота.", ["серная"]],
  [77.3, 79.97, "Численно равна относительной молекулярной массе.", ["Численно"]],
  [80.12, 82.1, "Они равны только численно.", ["только"]],
  [89.08, 90.6, "Если вы изучаете химию —", ["химию"]],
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
        const isHi = hi.some((h) => w.replace(/[.,!?:;—]/g, "").includes(h.replace(/[.,!?:;—]/g, "")));
        return (
          <span key={i} style={{ display: "inline-block", fontFamily: MONT, fontWeight: 800, fontSize: 50, lineHeight: 1.3, letterSpacing: 0.2, color: isHi ? "#8fd3ff" : "#eef5ff", opacity: k, transform: `translateY(${(1 - k) * 22}px)`, filter: `blur(${(1 - k) * 6}px)`, textShadow: "0 3px 6px rgba(4,10,24,0.85), 0 8px 24px rgba(4,10,24,0.55)" }}>
            {w}
          </span>
        );
      })}
      </div>
    </div>
  );
};

export const Mr36: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    {CLIPS.map((c, i) => (
      <Sequence key={i} from={c.out} durationInFrames={c.len}>
        <PushClip a={c.a} len={c.len} odd={i % 2 === 1} />
      </Sequence>
    ))}
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
    <Title />
    <Water />
    <Sulfat />
    <Alyuminiy />
    <Compare />
    <Subscribe />
    <Captions />
  </AbsoluteFill>
);

const PushClip: React.FC<{ a: number; len: number; odd: boolean }> = ({ a, len, odd }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], odd ? [1.04, 1.015] : [1.0, 1.03], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 700px" }}>
      <Video src={F("plate.mp4")} muted trimBefore={Math.round(a * FPS)} />
    </AbsoluteFill>
  );
};
