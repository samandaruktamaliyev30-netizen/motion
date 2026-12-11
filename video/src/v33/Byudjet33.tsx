import React from "react";
import { AbsoluteFill, Easing, interpolate, Img, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

// v33 — "Tibbiyotga molingizni sotmasdan byudjetga kirish yo'li" (kadrlar/IMG_6094.MOV). Light edit in the
// approved v32 style (dark glass cards + sky accent, no yellow): grade-path cards, the reference subscribe
// widget at the end. Pauses trimmed. Cards/captions sit low (board text fills the middle in the close-ups).
const F = (p: string) => staticFile(`v33/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const Y = "#5aa9e6"; // sky accent (no yellow)
const GLASS = "rgba(14,17,23,0.74)";
const TOP = 1415; // chin ≤ ~1197; low so the board lines he writes stay visible
const CAP_TOP = 1430;

// ── cuts ──────────────────────────────────────────────────────────────────────
const START_SRC = 0.8;
const END_SRC = 37.95;
const SIL: [number, number][] = [
  [1.291, 1.934], [2.573, 2.929], [8.58, 9.215], [12.784, 13.307], [14.621, 15.045], [16.386, 16.828],
  [17.933, 18.681], [22.049, 22.687], [26.991, 28.049], [30.304, 30.662], [33.945, 34.58],
];
const KEEP: [number, number][] = (() => {
  const k: [number, number][] = [];
  let a = START_SRC;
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
const MAIN = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const HOLD = 0; // no frozen tail (user: the 2 s freeze looked stuck)
export const BYUDJET33_DURATION = MAIN + HOLD;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return MAIN + Math.round((t - END_SRC) * FPS);
};

const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  return { f, A, B, show: f >= A && f < B, inP, out };
};
const Card: React.FC<{ a: number; b: number; children: React.ReactNode; w?: number }> = ({ a, b, children, w = 800 }) => {
  const { show, inP, out } = useWin(a, b);
  if (!show) return null;
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: w, background: GLASS, backdropFilter: "blur(18px)", WebkitBackdropFilter: "blur(18px)", borderRadius: 34,
          border: "1.5px solid rgba(255,255,255,0.14)", boxShadow: "0 24px 60px rgba(0,0,0,0.4)", padding: "26px 34px 30px",
          color: "white", fontFamily: INTER, opacity: 1 - out, transform: `translateY(${(1 - inP) * 120 + out * 24}px) scale(${0.92 + 0.08 * inP})`,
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
  return <span style={{ display: "inline-block", ...style, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 18}px) scale(${0.8 + 0.2 * k})` }}>{children}</span>;
};
const Mark: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at(t), at(t) + 10], [0, 1], { ...clamp, easing: EASE });
  return (
    <span style={{ position: "relative", display: "inline-block", padding: "0 10px" }}>
      <span style={{ position: "absolute", left: 0, top: "14%", bottom: "8%", width: `${k * 100}%`, background: Y, borderRadius: 8, transform: "skewX(-6deg)" }} />
      <span style={{ position: "relative", color: "white" }}>{children}</span>
    </span>
  );
};
const Tag: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span style={{ display: "inline-block", background: Y, color: "white", fontWeight: 800, fontSize: 24, letterSpacing: 2, padding: "5px 14px", borderRadius: 8 }}>{children}</span>
);

// ── hook title (his face, 0–3.3 s) ───────────────────────────────────────────

// ── hook title ────────────────────────────────────────────────────────────────
const Hook = () => {
  const { f, A, show, out } = useWin(1.9, 5.05);
  if (!show) return null;
  const k1 = spring({ frame: f - A - 3, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", top: 1290, left: 0, right: 0, textAlign: "center", fontFamily: INTER, opacity: 1 - out }}>
      <Pop t={1.9}><Tag>{N("TIBBIYOT · BYUDJET")}</Tag></Pop>
      <div style={{ fontWeight: 900, fontSize: 84, color: "white", letterSpacing: -2, lineHeight: 1.05, marginTop: 14, transform: `scale(${0.85 + 0.15 * k1})`, opacity: k1, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
        {N("BYUDJETGA KIRISH")}
      </div>
      <div style={{ fontWeight: 800, fontSize: 48, color: "white", marginTop: 12, textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
        <Mark t={3.0}>{N("molingizni sotmasdan")}</Mark>
      </div>
    </div>
  );
};

const Row: React.FC<{ t: number; l: string; r: React.ReactNode }> = ({ t, l, r }) => (
  <Pop t={t} style={{ display: "flex", width: "100%", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: "1px solid rgba(255,255,255,0.12)" }}>
    <span style={{ fontSize: 40, fontWeight: 700 }}>{l}</span>
    <span style={{ fontSize: 40, fontWeight: 800 }}>{r}</span>
  </Pop>
);
const Lbl: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: 2 }}>{children}</div>
);

// ── 1: majburiy fanlar ────────────────────────────────────────────────────────
const Majburiy = () => (
  <Card a={6.74} b={14.55}>
    <Lbl>{N("MAJBURIY FANLAR")}</Lbl>
    <div style={{ marginTop: 8, display: "flex", flexDirection: "column" }}>
      <Row t={7.0} l={N("Ona tili")} r={<Pop t={10.38}>10 ✓</Pop>} />
      <Row t={7.45} l="Matematika" r={<Pop t={10.72}>10 ✓</Pop>} />
      <Row t={8.05} l="Tarix" r={<Pop t={11.04}>10 ✓</Pop>} />
    </div>
    <div style={{ marginTop: 16, fontSize: 36, fontWeight: 800 }}>
      <Pop t={12.9}>
        {N("Qoladi:")} <Mark t={13.3}>{N("Biologiya + Kimyo")}</Mark>
      </Pop>
    </div>
  </Card>
);

// ── 2: two paths ──────────────────────────────────────────────────────────────
const Grade: React.FC<{ g: string; hi?: boolean }> = ({ g, hi }) => (
  <span style={{ display: "inline-block", minWidth: 86, textAlign: "center", padding: "4px 14px", borderRadius: 14, fontWeight: 900, fontSize: 46, background: hi ? Y : "rgba(255,255,255,0.12)", color: "white" }}>{g}</span>
);
const Path: React.FC<{ t1: number; t2: number; a: string; b: string }> = ({ t1, t2, a, b }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [at(t2) - 8, at(t2)], [0, 1], { ...clamp, easing: EASE });
  return (
    <Pop t={t1} style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 16, whiteSpace: "nowrap" }}>
      <span style={{ fontSize: 36, fontWeight: 700, width: 190 }}>{a}</span>
      <Grade g="B+" />
      <span style={{ width: 70, height: 4, background: "rgba(255,255,255,0.5)", transform: `scaleX(${k})`, transformOrigin: "0 50%" }} />
      <span style={{ fontSize: 36, fontWeight: 700, opacity: k }}>{b}</span>
      {f >= at(t2) ? <Pop t={t2}><Grade g="A" hi /></Pop> : null}
    </Pop>
  );
};
const Yollar = () => (
  <Card a={14.62} b={27.05} w={860}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Lbl>{N("BYUDJET UCHUN")}</Lbl>
      <Pop t={21.4}><Tag>{N("ENG KAMIDA")}</Tag></Pop>
    </div>
    <Path t1={15.7} t2={20.5} a="Kimyo" b="Biologiya" />
    <Path t1={22.9} t2={25.45} a="Biologiya" b="Kimyo" />
  </Card>
);

// ── 3: lower grades → kontrakt ────────────────────────────────────────────────
const Kontrakt = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [at(32.4), at(32.4) + 12], [0, 1], { ...clamp, easing: EASE });
  return (
    <Card a={28.1} b={34.15}>
      <Lbl>{N("AGAR BULARDAN PASTROQ BO'LSA")}</Lbl>
      <div style={{ display: "flex", gap: 14, marginTop: 16, alignItems: "center", flexWrap: "wrap" }}>
        <Pop t={29.7}><Grade g="B · B" /></Pop>
        <Pop t={31.15}><Grade g="C · C" /></Pop>
        <span style={{ fontSize: 44, fontWeight: 800, margin: "0 6px", opacity: s }}>→</span>
        <span style={{ position: "relative", fontSize: 46, fontWeight: 900, opacity: s }}>
          {N("KONTRAKT")}
        </span>
      </div>
      <div style={{ marginTop: 14, fontSize: 32, fontWeight: 600, color: "rgba(255,255,255,0.75)", opacity: interpolate(f, [at(33.3), at(33.3) + 8], [0, 1], clamp) }}>
        {N("…va molingizni sotasiz")}
      </div>
    </Card>
  );
};

const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg)" strokeWidth={1.8} strokeLinejoin="round" />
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
  const { f, A, show, inP } = useWin(35.3, 99);
  if (!show) return null;
  const t = f - A;
  // cursor path: plane (18) → heart (34) → button (52)
  const PX = [-110, 0, 140], TAP = [12, 23, 36];
  const cx = interpolate(t, [3, TAP[0], TAP[0] + 4, TAP[1], TAP[1] + 4, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [3, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 8 ? 1 - Math.sin((d / 8) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const heartPop = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: 1245, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%" }}>
      <div style={{ width: 220, height: 220, borderRadius: 110, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={F("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -14, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={58} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, heartPop) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={62} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div
          style={{
            fontFamily: INTER, fontWeight: 600, fontSize: 36, color: "white", padding: "14px 30px", borderRadius: 14, minWidth: 270, textAlign: "center",
            background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})`,
          }}
        >
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [2, 6, TAP[2] + 14, TAP[2] + 22], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions ─────────────────────────────────────────────────────────────────
// [from, to, text, highlighted words…]

// ── captions ─────────────────────────────────────────────────────────────────
const RAW: [number, number, string, string[]?][] = [
  [5.1, 6.7, "Juda ham oddiy narsa — oddiy proporsiya.", ["proporsiya."]],
  [34.3, 35.3, "Molingizni sotishni istamasangiz —", []],
];
const Captions: React.FC<{ hideCards: boolean }> = () => {
  const f = useCurrentFrame();
  const p = RAW.find(([a, b]) => f >= at(a) && f < at(b));
  if (!p) return null;
  const A = at(p[0]), B = at(p[1]);
  const hi = p[3] ?? [];
  const words = N(p[2]).split(" ");
  const hiN = hi.map((h) => N(h));
  const out = interpolate(f, [B - 4, B], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: CAP_TOP, left: 80, right: 80, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 14px", opacity: out }}>
      {words.map((w, i) => {
        const k = spring({ frame: f - A - i * 2, fps: FPS, config: { damping: 12, stiffness: 220 } });
        const isHi = hiN.some((h) => w.replace(/[.,!?—]/g, "") === h);
        return (
          <span
            key={i}
            style={{
              display: "inline-block", fontFamily: INTER, fontWeight: 800, fontSize: 54, lineHeight: 1.18, letterSpacing: -0.6,
              color: "white", background: isHi ? Y : "transparent", borderRadius: 10, padding: isHi ? "0 10px" : 0,
              opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 20}px) scale(${0.9 + 0.1 * Math.min(1, k)})`,
              textShadow: isHi ? "none" : "0 3px 6px rgba(0,0,0,0.8), 0 0 24px rgba(0,0,0,0.5)",
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
};


export const Byudjet33: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <AbsoluteFill>
            <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
          </AbsoluteFill>
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,0.35) 100%)" }} />
      <Hook />
      <Majburiy />
      <Yollar />
      <Kontrakt />
      <Captions hideCards />
      <Subscribe />
    </AbsoluteFill>
  );
};
