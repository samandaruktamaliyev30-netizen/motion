import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { loadFont } from "@remotion/fonts";

const MONT = "Montserrat35";
const LAT = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATX = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: LAT });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin-ext.woff2"), weight: "100 900", unicodeRange: LATX });

// v35 — "Nisbiy molekulyar massani topish" (kadrlar/7.mp4). He solves H₂O = 18, H₂SO₄ = 98, Al₂(SO₄)₃ = 342 on
// paper (tiny handwriting) → each calculation is rebuilt big and clean in a card, term by term as he says it.
// Style (v35b, user: change style/captions/music): white cards, navy text, sky accent (v29/v30 look); clean white captions. Pauses trimmed. Subscribe widget at the end.
const F = (p: string) => staticFile(`v35/${p}`);
const FPS = 30;
const N = toNewAlphabet;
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
const END_SRC = 75.55;
const SIL: [number, number][] = [
  [2.23, 2.728], [13.583, 14.049], [26.581, 27.053], [29.731, 30.277], [47.538, 48.133], [49.562, 50.292],
  [51.483, 52.233], [54.817, 55.315], [59.856, 60.413], [63.522, 63.975], [65.774, 66.418], [71.572, 71.995],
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
export const MR35_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return MR35_DURATION;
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
  <div style={{ fontSize: 28, fontWeight: 700, color: MUTED, letterSpacing: 1 }}>{children}</div>
);
const Tag: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = SKY }) => (
  <span style={{ display: "inline-block", background: bg, color: "white", fontWeight: 800, fontSize: 26, letterSpacing: 1, padding: "6px 14px", borderRadius: 10 }}>{children}</span>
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
        M = {v} <span style={{ color: SOFT, fontSize: 36 }}>g/mol</span>
      </span>
    </Pop>
    {note ? <Pop t={t + 0.9}><Tag bg={NAVY}>{N(note)}</Tag></Pop> : null}
  </div>
);

// ── title ─────────────────────────────────────────────────────────────────────
const Title = () => {
  const { f, A, show, out } = useWin(3.04, 6.6);
  if (!show) return null;
  const k = spring({ frame: f - A - 2, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, textAlign: "center", fontFamily: INTER, opacity: 1 - out }}>
      <Pop t={3.04}><Tag>{N("KIMYO · 1-DARS")}</Tag></Pop>
      <div style={{ fontWeight: 900, fontSize: 80, color: "white", letterSpacing: -2, lineHeight: 1.04, marginTop: 14, transform: `scale(${0.85 + 0.15 * k})`, opacity: k, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
        {N("NISBIY MOLEKULYAR")}
        <br />
        {N("MASSA")} <span style={{ color: SKY }}>Mr</span>
      </div>
    </div>
  );
};

// ── H₂O ───────────────────────────────────────────────────────────────────────
const Water = () => (
  <Card a={9.68} b={29.75}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Lbl>{N("1-MISOL · SUV")}</Lbl>
      <Pop t={17.12}><Tag bg={NAVY}>{N("O₁ — «1» yozilmaydi")}</Tag></Pop>
    </div>
    <div style={{ fontSize: 30, fontWeight: 600, color: SOFT, marginTop: 12 }}>
      <Pop t={9.9}>Mr = Ar(H)·n(H) + Ar(O)·n(O)</Pop>
    </div>
    <div style={{ fontSize: 56, fontWeight: 800, marginTop: 14, whiteSpace: "nowrap" }}>
      <Pop t={9.7} style={{ marginRight: 14 }}>Mr(H₂O)</Pop>
      <Pop t={18.9} style={{ marginRight: 12, color: MUTED }}>=</Pop>
      <T t={18.94} ar="1" n="2" />
      <T t={19.76} ar="16" n="1" plus />
      <Result t={23.16} v="18" />
    </div>
    <Molar t={24.2} v="18" note="Mr va M son jihatdan teng" />
  </Card>
);

// ── H₂SO₄ ─────────────────────────────────────────────────────────────────────
const Sulfat = () => (
  <Card a={29.9} b={42.05}>
    <Lbl>{N("2-MISOL · SULFAT KISLOTA")}</Lbl>
    <div style={{ fontSize: 52, fontWeight: 800, marginTop: 16, whiteSpace: "nowrap" }}>
      <Pop t={30.0} style={{ marginRight: 14 }}>Mr(H₂SO₄)</Pop>
      <Pop t={31.4} style={{ marginRight: 12, color: MUTED }}>=</Pop>
      <T t={31.5} ar="1" n="2" />
      <T t={32.76} ar="32" n="1" plus />
      <T t={35.5} ar="16" n="4" plus />
    </div>
    <div style={{ fontSize: 56, fontWeight: 800, marginTop: 6 }}>
      <Result t={38.28} v="98" />
    </div>
    <Molar t={39.5} v="98" />
  </Card>
);

// ── Al₂(SO₄)₃ ─────────────────────────────────────────────────────────────────
const Alyuminiy = () => {
  const f = useCurrentFrame();
  const br = (t: number, ch: string) => (f >= at(t) ? <Pop t={t} style={{ color: SKY, marginRight: 6 }}>{ch}</Pop> : null);
  return (
    <Card a={49.78} b={71.55}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Lbl>{N("3-MISOL · MURAKKAB MODDA")}</Lbl>
        <Pop t={53.4}><Tag bg={NAVY}>{N("qavs ochamiz")}</Tag></Pop>
      </div>
      <div style={{ fontSize: 52, fontWeight: 800, marginTop: 14 }}>
        <Pop t={49.8}>Mr(Al₂(SO₄)₃)</Pop> <Pop t={50.4} style={{ color: MUTED }}>=</Pop>
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, marginTop: 8, whiteSpace: "nowrap" }}>
        <T t={50.42} ar="27" n="2" />
        <Pop t={53.24} style={{ color: MUTED, marginRight: 10 }}>+</Pop>
        {br(53.92, "(")}
        <T t={54.88} ar="32" n="1" />
        <T t={57.14} ar="16" n="4" plus />
        {br(59.02, ")")}
        <Pop t={61.94} style={{ color: SKY }}>·3</Pop>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 10 }}>
        <span style={{ fontSize: 56, fontWeight: 800 }}>
          <Result t={64.1} v="342" />
        </span>
        <Pop t={64.6}><span style={{ fontSize: 28, fontWeight: 600, color: "rgba(255,255,255,0.6)" }}>54 + 96·3</span></Pop>
      </div>
      <Molar t={66.6} v="342" />
    </Card>
  );
};

// ── subscribe widget (Referns style) ─────────────────────────────────────────
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg35" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg35)" strokeWidth={1.8} strokeLinejoin="round" />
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
  const { f, A, show, inP } = useWin(72.9, 99);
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
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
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
  [0.0, 1.0, "Birinchi kun kimyoga kelganingizda", ["kimyoga"]],
  [1.0, 2.25, "nima o'rgatishadi, bilasizmi?", ["nima"]],
  [2.44, 2.95, "Qarang.", []],
  [6.64, 8.6, "Deylik, sizga suvning formulasi berilgan:", ["suvning"]],
  [8.8, 9.66, "H₂O, to'g'rimi?", ["H₂O,"]],
  [42.18, 44.4, "Endi xohlagan murakkab moddani ko'ramiz.", ["murakkab"]],
  [44.4, 49.7, "Deylik, bizga Al₂(SO₄)₃ tarkibli modda berilgan.", ["Al₂(SO₄)₃"]],
  [71.74, 72.9, "Kimyoni o'rganmoqchi bo'lsangiz —", ["Kimyoni"]],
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

export const Mr35: React.FC = () => (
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
