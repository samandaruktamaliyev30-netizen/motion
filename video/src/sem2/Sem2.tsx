import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { Check, Coffee } from "lucide-react";
import { INTER } from "../v4/ui";
import { BEBAS } from "../med/ui";
import { PAGES } from "./captions";
import { s } from "./timeline";

// Seminar vlog v2 (user's own re-cut): colour-corrected talk, clarity EQ on the voice (no
// compression), seminar B-roll in split screen / full-screen cutaways, photo + hook intro,
// cash-register SFX on the price, soft music bed.
export const DURATION = 1797; // 59.9 s
const W = "#FFFFFF";
const INK = "#0B0C0F";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const p = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const shadow = "0 4px 18px rgba(0,0,0,0.65)";
const SHIFT = 440;
const FACE = { cx: 460, cy: 920 };
const CUTS = [0, 142, 240, 597, 742, 1077, 1228, 1445];
// Emphasis punch-ins on key words (seconds).
const PUNCH = [7.0, 12.79, 17.33, 32.79, 40.12, 52.75, 55.24];

const SPLIT: [number, number][] = [
  [2.9, 6.5],
  [16.74, 25.8],
  [48.06, 53.48],
];
const FULL: [number, number][] = [[25.86, 31.84]];
const BROLL: [string, number, number, number][] = [
  ["b0641", 2.9, 4.6, 0.6],
  ["b0643", 4.6, 6.5, 3.0],
  ["b0644", 16.74, 19.02, 1.0],
  ["b0645", 19.02, 22.4, 2.0],
  ["b0653", 22.4, 25.8, 0.5],
  ["b0643", 25.86, 28.6, 7.5],
  ["b0647", 28.6, 31.84, 1.5],
  ["b0645", 48.06, 50.6, 5.5],
  ["b0653", 50.6, 53.48, 9.0],
];
const OV = {
  intro: [0, 2.9],
  question: [6.58, 7.86],
  info: [25.86, 31.84],
  price: [31.98, 43.24],
  coffee: [44.9, 47.92],
  stamp: [55.2, 57.4],
  end: [57.46, 59.9],
} as const;
const CASH = [33.45, 41.62]; // "…200 ming so‘m to‘ladim" and the ×2000 peak

const windowK = (f: number, wins: [number, number][], ramp = 9) => {
  let k = 0;
  for (const [a, b] of wins) {
    const A = s(a);
    const B = s(b);
    if (f >= A - ramp && f < B + ramp) k = Math.max(k, Math.min(p(f, A - ramp, A + 1), 1 - p(f, B - 1, B + ramp)));
  }
  return k;
};

/* ---------- stage ---------- */
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const split = windowK(f, SPLIT);
  const full = windowK(f, FULL, 6);
  const i = CUTS.reduce((acc, c, k) => (f >= c ? k : acc), 0);
  const base = [1.0, 1.06, 1.02, 1.09][i % 4];
  const drift = interpolate(f, [CUTS[i], CUTS[i + 1] ?? DURATION], [0, 0.03], clamp);
  const punch = PUNCH.reduce((acc, t) => acc + interpolate(f - s(t), [0, 3, 14], [0, 0.1, 0], clamp), 0);
  const sc = (base + drift + punch) * (1 - split * 0.04);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ transform: `translateY(${-SHIFT * split}px) scale(${sc})`, transformOrigin: `${FACE.cx}px ${FACE.cy}px` }}>
        <Video name="Speaker (re-cut, colour-corrected)" src={staticFile("sem2/cut.mp4")} muted />
      </AbsoluteFill>
      <AbsoluteFill style={{ top: 960, height: 960, overflow: "hidden", clipPath: `inset(${(1 - split) * 100}% 0 0 0)` }}>
        {BROLL.filter(([, a]) => SPLIT.some(([x, y]) => a >= x && a < y)).map(([file, a, b, trim], k) => (
          <Sequence key={k} from={s(a)} durationInFrames={s(b) - s(a) + 10} layout="none">
            <AbsoluteFill style={{ top: -480, transform: `scale(${1.04 + 0.04 * p(f, s(a), s(b), (x) => x)})` }}>
              <Video src={staticFile(`sem2/${file}.mp4`)} muted trimBefore={s(trim)} />
            </AbsoluteFill>
          </Sequence>
        ))}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, background: W, opacity: split }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: full, transform: `scale(${1.08 - 0.08 * full})` }}>
        {BROLL.filter(([, a]) => FULL.some(([x, y]) => a >= x && a < y)).map(([file, a, b, trim], k) => (
          <Sequence key={k} from={s(a) - 6} durationInFrames={s(b) - s(a) + 12} layout="none">
            <AbsoluteFill style={{ transform: `scale(${1 + 0.06 * p(f, s(a), s(b), (x) => x)})` }}>
              <Video src={staticFile(`sem2/${file}.mp4`)} muted trimBefore={s(trim)} />
            </AbsoluteFill>
          </Sequence>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- intro ---------- */
const Intro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ph = spring({ frame: f, fps, config: { damping: 12, stiffness: 150, mass: 0.7 } });
  const ring = p(f, 0, 24);
  const name = p(f, 8, 20);
  const out = p(f, dur - 8, dur, Easing.in(Easing.cubic));
  const words: [string, number, number][] = [
    ["1 TIYINGA", s(0.87), 150],
    ["QIMMAT", s(1.13), 250],
    ["SEMINAR", s(1.5), 170],
  ];
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ position: "absolute", top: 150, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - ph) * -120}px) scale(${0.5 + 0.5 * ph}) rotate(${(1 - ph) * -25}deg)`, opacity: Math.min(1, ph * 2) }}>
          <div style={{ position: "relative", width: 360, height: 360 }}>
            <svg width={400} height={400} style={{ position: "absolute", left: -20, top: -20 }}>
              <circle cx={200} cy={200} r={190} stroke={W} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-90 200 200)" />
            </svg>
            <Img src={staticFile("sem2/humoyun.jpg")} style={{ width: 360, height: 360, borderRadius: "50%", objectFit: "cover", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }} />
          </div>
          <div style={{ marginTop: 22, padding: "12px 30px", borderRadius: 999, background: W, color: INK, fontFamily: INTER, fontWeight: 800, fontSize: 40, opacity: name, transform: `translateY(${(1 - name) * 20}px)` }}>Humoyun Sobirov</div>
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ position: "absolute", top: 1180, display: "flex", flexDirection: "column", alignItems: "center" }}>
          {words.map(([t, st, size], i) => {
            const sp = spring({ frame: f - st, fps, config: { damping: 11, stiffness: 220, mass: 0.6 } });
            return (
              <div key={i} style={{ fontFamily: BEBAS, fontSize: size, lineHeight: 0.92, color: i === 1 ? INK : W, background: i === 1 ? W : "transparent", padding: i === 1 ? "0 26px" : 0, letterSpacing: 2, opacity: f >= st ? Math.min(1, sp * 1.5) : 0, transform: `scale(${1.6 - 0.6 * sp}) rotate(${i === 1 ? -3 : 0}deg)`, textShadow: i === 1 ? "none" : shadow }}>
                {t}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- "QANAQA BO‘LDI?" ---------- */
const Question: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 10, stiffness: 220 } });
  const q = spring({ frame: f - 10, fps, config: { damping: 8, stiffness: 260 } });
  const out = p(f, dur - 6, dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - out }}>
      <div style={{ position: "absolute", top: 1200, display: "flex", alignItems: "center", gap: 40 }}>
        <div style={{ fontFamily: BEBAS, fontSize: 150, color: W, lineHeight: 0.9, textShadow: shadow, transform: `scale(${1.5 - 0.5 * a})`, opacity: Math.min(1, a * 2) }}>
          QANAQA
          <br />
          BO‘LDI
        </div>
        <div style={{ fontFamily: BEBAS, fontSize: 260, color: INK, background: W, borderRadius: 30, padding: "0 34px", lineHeight: 1, transform: `rotate(${(1 - q) * 40 + 6}deg) scale(${q})` }}>?</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- arzimagan pul → ko‘p informatsiya (over full-screen B-roll) ---------- */
const Info: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f - (s(26.45) - s(25.86)), fps, config: { damping: 12, stiffness: 200 } });
  const b = spring({ frame: f - (s(28.34) - s(25.86)), fps, config: { damping: 12, stiffness: 200 } });
  const arrow = p(f, s(27.6) - s(25.86), s(28.3) - s(25.86));
  const out = p(f, dur - 7, dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - out }}>
      <div style={{ position: "absolute", top: 1220, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ fontFamily: BEBAS, fontSize: 110, color: W, textShadow: shadow, opacity: a, transform: `translateX(${(1 - a) * -200}px)` }}>ARZIMAGAN PUL</div>
        <svg width={120} height={90} style={{ opacity: arrow }}>
          <path d="M60 4 V70 M30 46 L60 80 L90 46" stroke={W} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arrow} />
        </svg>
        <div style={{ fontFamily: BEBAS, fontSize: 150, color: INK, background: W, padding: "0 30px", borderRadius: 16, opacity: b, transform: `scale(${0.6 + 0.4 * b}) rotate(-2deg)` }}>KO‘P INFORMATSIYA</div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- 200 000 so'm → ×2000 ---------- */
const Price: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = OV.price[0];
  const L = (sec: number) => s(sec) - s(t0);
  const tag = spring({ frame: f - L(32.79) + 4, fps, config: { damping: 11, stiffness: 200 } });
  const stampK = p(f, L(CASH[0]), L(CASH[0]) + 6);
  const m1 = L(38.84);
  const m2 = L(40.12);
  const mult = f < m1 ? 0 : f < m2 ? Math.round(interpolate(f, [m1, m1 + 20], [2, 3], clamp)) : Math.round(interpolate(f, [m2, L(41.6)], [1000, 2000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const big = f >= m2;
  const mk = spring({ frame: f - m1, fps, config: { damping: 10, stiffness: 200 } });
  const plus = p(f, L(41.6), L(42.1));
  const shake = f >= L(CASH[1]) && f < L(CASH[1]) + 10 ? Math.sin(f * 3) * (10 - (f - L(CASH[1]))) * 1.5 : 0;
  const coins = f >= L(CASH[1])
    ? new Array(16).fill(0).map((_, i) => {
        const k = p(f, L(CASH[1]) + (i % 5), L(CASH[1]) + 26 + (i % 5), (x) => x);
        const ang = (i / 16) * Math.PI * 2;
        return <div key={i} style={{ position: "absolute", left: 540 + Math.cos(ang) * (300 + k * 260) - 22, top: 1720 + Math.sin(ang) * (20 + k * 120) - 22 + k * k * 200, width: 44, height: 44, borderRadius: 22, background: W, border: `5px solid ${INK}`, opacity: 1 - k, transform: `scaleX(${Math.cos(f * 0.5 + i)})` }} />;
      })
    : null;
  const out = p(f, dur - 7, dur);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ position: "absolute", top: 1200, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateX(${shake}px)` }}>
          <div style={{ position: "relative", transform: `rotate(-4deg) scale(${tag})`, padding: "18px 40px", borderRadius: 24, background: W, color: INK, fontFamily: BEBAS, fontSize: 120, lineHeight: 1, boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }}>
            200 000 SO‘M
            <div style={{ position: "absolute", right: -40, top: -46, transform: `rotate(14deg) scale(${2 - stampK})`, opacity: stampK, fontFamily: INTER, fontWeight: 800, fontSize: 30, letterSpacing: 3, padding: "8px 16px", borderRadius: 12, background: INK, color: W }}>TO‘LANDI</div>
          </div>
          {f >= m1 && (
            <div style={{ marginTop: 26, display: "flex", alignItems: "baseline", gap: 10, transform: `scale(${0.6 + 0.4 * mk})` }}>
              <div style={{ fontFamily: BEBAS, fontSize: big ? 230 : 160, color: W, lineHeight: 0.9, textShadow: shadow }}>×{mult.toLocaleString("en-US").replace(",", " ")}</div>
              <div style={{ fontFamily: BEBAS, fontSize: 160, color: W, opacity: plus, textShadow: shadow }}>+</div>
            </div>
          )}
          {f >= m1 && !big && <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 40, color: W, textShadow: shadow, textDecoration: "line-through", marginTop: 4 }}>emas</div>}
          {big && <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 40, color: W, textShadow: shadow, marginTop: 4, opacity: p(f, m2, m2 + 10) }}>qaytdi</div>}
        </div>
      </AbsoluteFill>
      {coins}
    </AbsoluteFill>
  );
};

const CoffeeScene: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 13, stiffness: 180 } });
  const steam = new Array(3).fill(0).map((_, i) => {
    const k = ((f + i * 10) % 30) / 30;
    return <div key={i} style={{ position: "absolute", left: 70 + i * 26, top: 10 - k * 60, width: 10, height: 34, borderRadius: 5, background: W, opacity: (1 - k) * 0.7 }} />;
  });
  const out = p(f, dur - 7, dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - out }}>
      <div style={{ position: "absolute", top: 1230, display: "flex", alignItems: "center", gap: 30, transform: `scale(${a})` }}>
        <div style={{ fontFamily: BEBAS, fontSize: 120, color: W, textShadow: shadow }}>200 000</div>
        <div style={{ fontFamily: BEBAS, fontSize: 120, color: W, textShadow: shadow }}>=</div>
        <div style={{ position: "relative", width: 200, height: 200, borderRadius: 50, background: W, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {steam}
          <Coffee size={110} color={INK} strokeWidth={2.2} />
        </div>
      </div>
      <div style={{ position: "absolute", top: 1470, fontFamily: INTER, fontWeight: 800, fontSize: 52, color: W, textShadow: shadow, opacity: p(f, 10, 22) }}>1 ta nonushta narxi</div>
    </AbsoluteFill>
  );
};

const Stamp: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 9, stiffness: 260 } });
  const out = p(f, dur - 7, dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - out }}>
      <div style={{ position: "absolute", top: 1240, display: "flex", alignItems: "center", gap: 24, padding: "18px 44px", border: `10px solid ${W}`, borderRadius: 28, transform: `rotate(-6deg) scale(${2.2 - 1.2 * a})`, opacity: Math.min(1, a * 2), background: "rgba(11,12,15,0.55)" }}>
        <Check size={120} color={W} strokeWidth={4} />
        <div style={{ fontFamily: BEBAS, fontSize: 170, color: W, lineHeight: 1 }}>IJOBIY</div>
      </div>
    </AbsoluteFill>
  );
};

const End: React.FC<{ dur: number }> = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 13, stiffness: 170 } });
  const b = p(f, 10, 24);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1200, display: "flex", alignItems: "center", gap: 26, padding: "22px 34px 22px 22px", borderRadius: 999, background: "rgba(11,12,15,0.9)", border: "2px solid rgba(255,255,255,0.25)", transform: `translateY(${(1 - a) * 120}px)`, opacity: a }}>
        <Img src={staticFile("sem2/humoyun.jpg")} style={{ width: 130, height: 130, borderRadius: "50%", objectFit: "cover", border: `4px solid ${W}` }} />
        <div>
          <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 30, color: "rgba(255,255,255,0.7)" }}>seminar</div>
          <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 48, color: W }}>Humoyun Sobirov</div>
        </div>
      </div>
      <div style={{ position: "absolute", top: 1420, fontFamily: BEBAS, fontSize: 110, color: W, textShadow: shadow, opacity: b, transform: `scale(${0.8 + 0.2 * b})` }}>BORIB KO‘RING</div>
    </AbsoluteFill>
  );
};

/* ---------- captions ---------- */
const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (Object.values(OV).some(([a, b]) => f >= s(a) && f < s(b))) return null;
  const page = PAGES.find((q) => f >= q.from && f < q.to);
  if (!page) return null;
  const split = windowK(f, SPLIT) > 0.5;
  const top = split ? 890 : 1260;
  const cur = page.words.reduce((acc, w, i) => (f >= w.from ? i : acc), -1);
  return (
    <AbsoluteFill style={{ top, height: "auto", alignItems: "center" }}>
      <div style={{ maxWidth: 980, width: "fit-content", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 12px", padding: split ? "10px 18px" : 0, borderRadius: 24, background: split ? "rgba(11,12,15,0.85)" : "transparent" }}>
        {page.words.map((w, i) => {
          const sp = spring({ frame: f - w.from, fps, config: { damping: 14, stiffness: 260, mass: 0.5 } });
          const vis = f >= w.from;
          const on = i === cur;
          return (
            <span key={i} style={{ display: "inline-block", padding: "4px 14px", borderRadius: 12, background: on ? W : "transparent", color: on ? INK : W, fontFamily: INTER, fontWeight: w.key ? 800 : 700, fontSize: 60, letterSpacing: -1.5, opacity: vis ? 1 : 0, transform: `scale(${vis ? 0.85 + 0.15 * sp : 0.85}) rotate(${on && w.key ? -2 : 0}deg)`, textShadow: on || split ? "none" : shadow }}>
              {w.text.replace(/[.,:]$/, "")}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const OVERLAYS: [keyof typeof OV, React.FC<{ dur: number }>][] = [
  ["intro", Intro],
  ["question", Question],
  ["info", Info],
  ["price", Price],
  ["coffee", CoffeeScene],
  ["stamp", Stamp],
  ["end", End],
];

export const Sem2: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Stage />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, transparent 58%, rgba(0,0,0,0.35) 78%, rgba(0,0,0,0.2) 100%)" }} />
    {OVERLAYS.map(([k, El]) => {
      const [a, b] = OV[k];
      return (
        <Sequence key={k} name={`Overlay: ${k}`} from={s(a)} durationInFrames={s(b) - s(a)}>
          <El dur={s(b) - s(a)} />
        </Sequence>
      );
    })}
    <Captions />
    <Audio name="Voice (clarity EQ, no compression)" src={staticFile("sem2/voice.wav")} />
    <Audio name="Music: LoVibe – a good man with a broken heart (low bed)" src={staticFile("sem2/music_lovibe.wav")} />
    {CASH.map((t, i) => (
      <Sequence key={i} name={`SFX: cash ${i + 1}`} from={s(t)} durationInFrames={45}>
        <Audio src={staticFile("sem2/cash.wav")} volume={i === 0 ? 0.55 : 0.45} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
