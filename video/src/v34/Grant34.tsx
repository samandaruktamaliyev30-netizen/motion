import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

// v34 — "Medga grant" re-edit from scratch (kadrlar/1797014009198188.mp4; v29 underperformed).
// The point made clearly: A+ is NOT required. 2026 185–189 → 2027 150–189; B+/B + A/A+ can still get a grant;
// the "A+ olmasam o'tolmayman" myth crossed out; the 3 "to'g'ri" checks; reference subscribe widget + share plane.
// Cold-open hook: his "A+ olmasam o'tolmayman… xayoldan chiqargin" line in B&W, then the whole talk in colour.
// Style: v32/v33 dark glass + sky accent (no yellow). Audio (voice + music) mixed with ffmpeg.
const F = (p: string) => staticFile(`v34/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const SKY = "#5aa9e6";
const SOFT = "#dbe9f7";
const GOOD = "#3fbf7f";
const BAD = "#e0574f";
const GLASS = "rgba(14,17,23,0.76)";
const TOP = 1205; // chin ≤ ~1136 (+zoom)
const CAP_TOP = 1215;

// ── timeline ──────────────────────────────────────────────────────────────────
const HOOK_A = 33.62, HOOK_B = 37.25;
export const HOOK_LEN = Math.round((HOOK_B - HOOK_A) * FPS);
const MAIN_END = 56.4;
export const GRANT34_DURATION = HOOK_LEN + Math.round(MAIN_END * FPS);
const at = (t: number) => HOOK_LEN + Math.round(t * FPS); // main-timeline src seconds → output frame

const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  return { f, A, B, show: f >= A && f < B, inP, out };
};
const Card: React.FC<{ a: number; b: number; children: React.ReactNode; w?: number }> = ({ a, b, children, w = 820 }) => {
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
const Lbl: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontSize: 26, fontWeight: 700, color: "rgba(255,255,255,0.6)", letterSpacing: 2 }}>{children}</div>
);
const Tag: React.FC<{ children: React.ReactNode; bg?: string }> = ({ children, bg = SKY }) => (
  <span style={{ display: "inline-block", background: bg, color: "white", fontWeight: 800, fontSize: 26, letterSpacing: 1.5, padding: "6px 16px", borderRadius: 10 }}>{children}</span>
);
const Grade: React.FC<{ g: string; hi?: string }> = ({ g, hi }) => (
  <span style={{ display: "inline-block", minWidth: 90, textAlign: "center", padding: "4px 16px", borderRadius: 14, fontWeight: 900, fontSize: 48, background: hi ?? "rgba(255,255,255,0.14)", color: "white" }}>{g}</span>
);

// ── 1. title (his first line) ──────────────────────────────────────────────────
const Title = () => {
  const { f, A, show, out } = useWin(0.05, 2.25);
  if (!show) return null;
  const k = spring({ frame: f - A - 2, fps: FPS, config: { damping: 12, stiffness: 140 } });
  return (
    <div style={{ position: "absolute", top: TOP + 10, left: 0, right: 0, textAlign: "center", fontFamily: INTER, opacity: 1 - out }}>
      <Pop t={0.05}><Tag>{N("TIBBIYOT · 2027")}</Tag></Pop>
      <div style={{ fontWeight: 900, fontSize: 96, color: "white", letterSpacing: -3, lineHeight: 1.04, marginTop: 14, transform: `scale(${0.85 + 0.15 * k})`, opacity: k, textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
        {N("MEDGA GRANT")}
      </div>
      <div style={{ fontWeight: 800, fontSize: 54, color: SOFT, marginTop: 8, textShadow: "0 4px 20px rgba(0,0,0,0.6)" }}>
        <Pop t={1.4}>{N("— iloji bor!")}</Pop>
      </div>
    </div>
  );
};

// ── 2. pass-score range 2026 vs 2027 ──────────────────────────────────────────
const LO = 140, HI = 195, W = 520;
const xOf = (v: number) => ((v - LO) / (HI - LO)) * W;
const Range: React.FC<{ year: string; from: number; to: number; grow: number; col: string }> = ({ year, from, to, grow, col }) => {
  const left = xOf(to) - (xOf(to) - xOf(from)) * grow;
  const v = Math.round(to - (to - from) * grow);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 20 }}>
      <div style={{ fontSize: 44, fontWeight: 900, width: 120 }}>{year}</div>
      <div style={{ position: "relative", width: W, height: 46, background: "rgba(255,255,255,0.1)", borderRadius: 23 }}>
        <div style={{ position: "absolute", left, width: Math.max(46, xOf(to) - left), top: 0, bottom: 0, background: col, borderRadius: 23 }} />
      </div>
      <div style={{ fontSize: 36, fontWeight: 800, width: 150, textAlign: "right", whiteSpace: "nowrap" }}>
        {v}–{to}
      </div>
    </div>
  );
};
const Ranges = () => {
  const f = useCurrentFrame();
  const g1 = interpolate(f, [at(4.6), at(4.6) + 20], [0, 1], { ...clamp, easing: EASE });
  const g2 = interpolate(f, [at(8.1), at(8.1) + 40], [0, 1], { ...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1) });
  return (
    <Card a={2.3} b={9.92}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Lbl>{N("GRANTGA O'TISH BALI")}</Lbl>
        {f >= at(8.9) ? <Pop t={8.9}><Tag>{N("oraliq kengaydi")}</Tag></Pop> : null}
      </div>
      {f >= at(4.6) ? <Range year="2026" from={185} to={189} grow={g1} col="rgba(219,233,247,0.55)" /> : <div style={{ height: 66 }} />}
      {f >= at(8.1) ? <Range year="2027" from={150} to={189} grow={g2} col={SKY} /> : <div style={{ height: 66 }} />}
    </Card>
  );
};

// ── 3. if everyone takes A+ ───────────────────────────────────────────────────
const AllAplus = () => (
  <Card a={9.96} b={21.0}>
    <Lbl>{N("AGAR HAMMA A+ OLSA…")}</Lbl>
    <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 18 }}>
      <Pop t={10.7}><Grade g="A+" /></Pop>
      <Pop t={13.9}><Grade g="A+" /></Pop>
      <Pop t={14.3}><Grade g="A+" /></Pop>
      <Pop t={14.8}><span style={{ fontSize: 40, fontWeight: 700, color: "rgba(255,255,255,0.6)" }}>…</span></Pop>
    </div>
    <div style={{ marginTop: 20, fontSize: 40, fontWeight: 800, minHeight: 50 }}>
      <Pop t={17.8}>
        {N("o'tish bali")} → <span style={{ color: SKY }}>187–189</span>
      </Pop>
    </div>
  </Card>
);

// ── 4. B+/B + A/A+ → grant ────────────────────────────────────────────────────
const Combo = () => {
  const f = useCurrentFrame();
  const ok = spring({ frame: f - at(28.5), fps: FPS, config: { damping: 9, stiffness: 200 } });
  return (
    <Card a={21.04} b={29.95} w={860}>
      <Lbl>{N("A+ SHART EMAS")}</Lbl>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20, whiteSpace: "nowrap" }}>
        <Pop t={22.0}><Grade g="B+" /></Pop>
        <Pop t={22.4}><span style={{ fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.6)" }}>{N("yoki")}</span></Pop>
        <Pop t={23.85}><Grade g="B" /></Pop>
        <Pop t={25.7}><span style={{ fontSize: 50, fontWeight: 900, margin: "0 6px" }}>+</span></Pop>
        <Pop t={26.6}><Grade g="A" hi={SKY} /></Pop>
        <Pop t={27.0}><span style={{ fontSize: 30, fontWeight: 600, color: "rgba(255,255,255,0.6)" }}>{N("yoki")}</span></Pop>
        <Pop t={27.45}><Grade g="A+" hi={SKY} /></Pop>
      </div>
      <div style={{ marginTop: 22, display: "flex", justifyContent: "flex-end" }}>
        <div style={{ background: GOOD, color: "white", fontWeight: 900, fontSize: 40, padding: "10px 28px", borderRadius: 18, transform: `scale(${ok})` }}>
          ✓ {N("GRANT — MUMKIN")}
        </div>
      </div>
    </Card>
  );
};

// ── 5. myth crossed out ───────────────────────────────────────────────────────
const Myth = () => {
  const f = useCurrentFrame();
  const s1 = interpolate(f, [at(34.45), at(34.45) + 9], [0, 1], { ...clamp, easing: EASE });
  const s2 = interpolate(f, [at(35.75), at(35.75) + 9], [0, 1], { ...clamp, easing: EASE });
  const line = (t: number, txt: string, st: number) => (
    <Pop t={t} style={{ position: "relative", display: "block", marginTop: 14 }}>
      <span style={{ fontSize: 46, fontWeight: 800, opacity: 1 - 0.5 * st, whiteSpace: "nowrap" }}>{txt}</span>
      <span style={{ position: "absolute", left: -8, right: -8, top: "52%", height: 8, borderRadius: 4, background: BAD, transform: `scaleX(${st}) rotate(-2deg)`, transformOrigin: "0 50%" }} />
    </Pop>
  );
  return (
    <Card a={30.02} b={37.4}>
      <Lbl>{N("SERTIFIKATNI TO'G'RI ISHLATING")}</Lbl>
      {line(33.6, N("«A+ olmasam o'tolmayman»"), s1)}
      {line(35.05, N("«A olmasam o'tolmayman»"), s2)}
      <div style={{ marginTop: 20 }}>
        <Pop t={36.55}><Tag>{N("XAYOLDAN CHIQARING!")}</Tag></Pop>
      </div>
    </Card>
  );
};

// ── 6. three checks ───────────────────────────────────────────────────────────
const Checks = () => {
  const f = useCurrentFrame();
  const items: [number, string][] = [
    [40.1, "To'g'ri yo'l"],
    [41.05, "To'g'ri region"],
    [41.95, "To'g'ri strategiya"],
  ];
  const res = spring({ frame: f - at(43.8), fps: FPS, config: { damping: 10, stiffness: 190 } });
  return (
    <Card a={39.0} b={45.0}>
      <Lbl>{N("SERTIFIKATLARNI ISHLATING:")}</Lbl>
      {items.map(([t, txt]) => {
        const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 12, stiffness: 200 } });
        return (
          <div key={txt} style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 14, opacity: Math.min(1, k * 1.4), transform: `translateX(${(1 - k) * 60}px)` }}>
            <div style={{ width: 50, height: 50, borderRadius: 25, background: GOOD, fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})` }}>✓</div>
            <div style={{ fontSize: 44, fontWeight: 800 }}>{N(txt)}</div>
          </div>
        );
      })}
      <div style={{ marginTop: 16, display: "flex", justifyContent: "flex-end" }}>
        <div style={{ background: SKY, fontWeight: 800, fontSize: 34, padding: "10px 26px", borderRadius: 18, transform: `scale(${res})` }}>→ {N("grantga kirasiz")} 🎓</div>
      </div>
    </Card>
  );
};

// ── 7. subscribe widget (from the Referns video) ──────────────────────────────
const Plane: React.FC<{ s: number; col?: string }> = ({ s, col }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg34" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke={col ?? "url(#pg34)"} strokeWidth={1.8} strokeLinejoin="round" />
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
  const { f, A, show, inP, out } = useWin(50.5, 52.48);
  if (!show) return null;
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [12, 22, 33];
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
    <div style={{ position: "absolute", top: TOP - 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6) * (1 - out), transformOrigin: "50% 100%" }}>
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

// ── 8. share ending: "send it to friends" + flying plane ──────────────────────
const Share = () => {
  const { f, A, show, inP } = useWin(52.5, 99);
  if (!show) return null;
  const t = f - A;
  const fly = interpolate(t, [40, 64], [0, 1], { ...clamp, easing: Easing.bezier(0.5, 0, 0.6, 1) });
  const back = spring({ frame: t - 72, fps: FPS, config: { damping: 12, stiffness: 160 } });
  const spin = interpolate(t, [10, 30], [0, 360], { ...clamp, easing: EASE });
  const k = fly * (1 - back);
  const px = 330 * k + Math.sin(k * Math.PI) * 50, py = -380 * k;
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, right: 0, display: "flex", justifyContent: "center", fontFamily: INTER }}>
      <div style={{ width: 820, background: GLASS, backdropFilter: "blur(18px)", borderRadius: 34, border: "1.5px solid rgba(255,255,255,0.14)", padding: "24px 30px", color: "white", display: "flex", alignItems: "center", gap: 26, transform: `translateY(${(1 - inP) * 120}px)`, opacity: Math.min(1, inP * 1.4) }}>
        <div style={{ position: "relative", width: 120, height: 120, flexShrink: 0 }}>
          <div style={{ position: "absolute", inset: 0, borderRadius: 60, background: "white" }} />
          <div style={{ position: "absolute", left: 28, top: 28, transform: `translate(${px}px, ${py}px) rotate(${spin + k * 20}deg) scale(${1 - 0.3 * k})`, opacity: k > 0.97 ? 0 : 1 }}>
            <Plane s={64} />
          </div>
        </div>
        <div>
          <Lbl>{N("VIDEO FOYDALI BO'LSA")}</Lbl>
          <div style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.15, marginTop: 6 }}>
            {N("Kimyo-biologiyaga tayyorlanayotgan do'stingizga")} <span style={{ color: SKY }}>{N("jo'nating")}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── captions (white, key words in a sky box) ──────────────────────────────────
type Cap = [number, number, string, string[]?];
const HOOK_CAPS: Cap[] = [
  [33.62, 34.98, "«A+ olmasam o'tolmayman»,", ["A+"]],
  [35.0, 37.25, "«A olmasam o'tolmayman» degan fikrni xayoldan chiqaring!", ["xayoldan"]],
];
const MAIN_CAPS: Cap[] = [
  [45.22, 47.15, "Shunaqangi strategiyalarni bilish", ["strategiyalarni"]],
  [47.15, 50.5, "yoki kimyo-biologiyadagi muammolaringizni to'g'rilash uchun", []],
];
const CapLine: React.FC<{ c: Cap; A: number; B: number }> = ({ c, A, B }) => {
  const f = useCurrentFrame();
  const words = N(c[2]).split(" ");
  const hi = (c[3] ?? []).map((h) => N(h));
  const out = interpolate(f, [B - 4, B], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: CAP_TOP, left: 80, right: 80, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "4px 14px", opacity: out }}>
      {words.map((w, i) => {
        const k = spring({ frame: f - A - i * 2, fps: FPS, config: { damping: 12, stiffness: 220 } });
        const isHi = hi.some((h) => w.replace(/[.,!?«»—]/g, "") === h.replace(/[.,!?«»—]/g, ""));
        return (
          <span key={i} style={{ display: "inline-block", fontFamily: INTER, fontWeight: 800, fontSize: 56, lineHeight: 1.18, letterSpacing: -0.6, color: "white", background: isHi ? SKY : "transparent", borderRadius: 10, padding: isHi ? "0 10px" : 0, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 20}px) scale(${0.9 + 0.1 * Math.min(1, k)})`, textShadow: isHi ? "none" : "0 3px 6px rgba(0,0,0,0.8), 0 0 24px rgba(0,0,0,0.5)" }}>
            {w}
          </span>
        );
      })}
    </div>
  );
};
const Captions = () => {
  const f = useCurrentFrame();
  for (const c of HOOK_CAPS) {
    const A = Math.round((c[0] - HOOK_A) * FPS), B = Math.round((c[1] - HOOK_A) * FPS);
    if (f >= A && f < B) return <CapLine c={c} A={A} B={B} />;
  }
  for (const c of MAIN_CAPS) {
    const A = at(c[0]), B = at(c[1]);
    if (f >= A && f < B) return <CapLine c={c} A={A} B={B} />;
  }
  return null;
};

// ── root ──────────────────────────────────────────────────────────────────────
export const Grant34: React.FC = () => {
  const f = useCurrentFrame();
  // light camera: slow push over the talk, gentle punch-ins on the two key moments
  const base = interpolate(f, [HOOK_LEN, GRANT34_DURATION], [1.0, 1.05], clamp);
  const punch =
    interpolate(f, [at(21.0), at(21.4), at(29.6), at(30.0)], [0, 1, 1, 0], { ...clamp, easing: EASE }) +
    interpolate(f, [at(33.4), at(33.8), at(37.0), at(37.4)], [0, 1, 1, 0], { ...clamp, easing: EASE });
  const z = base + 0.05 * punch;
  const hookZ = interpolate(f, [0, HOOK_LEN], [1.12, 1.06], clamp);
  const flash = interpolate(f, [HOOK_LEN - 3, HOOK_LEN, HOOK_LEN + 6], [0, 0.85, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={HOOK_LEN}>
        <AbsoluteFill style={{ transform: `scale(${hookZ})`, transformOrigin: "540px 760px", filter: "grayscale(1) contrast(1.12)" }}>
          <Video src={F("plate.mp4")} muted trimBefore={Math.round(HOOK_A * FPS)} />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={HOOK_LEN}>
        <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 760px" }}>
          <Video src={F("plate.mp4")} muted />
        </AbsoluteFill>
      </Sequence>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
      <Title />
      <Ranges />
      <AllAplus />
      <Combo />
      <Myth />
      <Checks />
      <Subscribe />
      <Share />
      <Captions />
      <AbsoluteFill style={{ background: "white", opacity: flash, pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
