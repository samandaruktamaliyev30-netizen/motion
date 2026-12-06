import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio, Video } from "@remotion/media";
import { Coffee } from "lucide-react";
import { INTER } from "../v4/ui";
import { BEBAS } from "../med/ui";
import { PAGES } from "./captions";
import { s } from "./timeline";

// Seminar vlog: user's talk (cut, colour-corrected, voice untouched) + seminar B-roll in a
// split screen / full-screen cutaways, Humoyun Sobirov photo + hook at the start.
export const DURATION = 1885; // 62.83 s
const W = "#FFFFFF";
const INK = "#0B0C0F";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const p = (f: number, a: number, b: number, e = ease) => interpolate(f, [a, b], [0, 1], { ...clamp, easing: e });
const shadow = "0 4px 18px rgba(0,0,0,0.65)";
const SHIFT = 440; // face centre y≈920 → 480 in the top half

// Layout windows (seconds).
const SPLIT: [number, number][] = [
  [3.0, 8.5],
  [17.68, 28.42],
  [50.32, 55.6],
];
const FULL: [number, number][] = [[31.0, 34.95]];
// B-roll clips: [file, from, to, trimBefore (s)]
const BROLL: [string, number, number, number][] = [
  ["b0641", 3.0, 5.0, 0.6],
  ["b0643", 5.0, 8.5, 3.0],
  ["b0644", 17.68, 20.3, 1.0],
  ["b0645", 20.3, 24.0, 2.0],
  ["b0653", 24.0, 28.42, 0.5],
  ["b0647", 31.0, 34.95, 1.0],
  ["b0653", 50.32, 55.6, 8.0],
];
// Overlays that hide captions.
const OV = {
  intro: [0, 3.0],
  price: [35.06, 45.66],
  coffee: [47.3, 50.2],
  end: [60.6, 62.83],
} as const;

const windowK = (f: number, wins: [number, number][], ramp = 9) => {
  let k = 0;
  for (const [a, b] of wins) {
    const A = s(a);
    const B = s(b);
    if (f >= A - ramp && f < B + ramp) k = Math.max(k, Math.min(p(f, A - ramp, A + 1), 1 - p(f, B - 1, B + ramp)));
  }
  return k;
};

/* ---------- stage: speaker + split / full-screen B-roll ---------- */
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  const split = windowK(f, SPLIT);
  const full = windowK(f, FULL, 6);
  return (
    <AbsoluteFill style={{ background: INK }}>
      <AbsoluteFill style={{ transform: `translateY(${-SHIFT * split}px)` }}>
        <Video name="Speaker (cut, colour-corrected)" src={staticFile("sem/cut.mp4")} muted />
      </AbsoluteFill>
      {/* bottom panel for split screen */}
      <AbsoluteFill style={{ top: 960, height: 960, overflow: "hidden", clipPath: `inset(${(1 - split) * 100}% 0 0 0)` }}>
        {BROLL.filter(([, a]) => SPLIT.some(([x, y]) => a >= x && a < y)).map(([file, a, b, trim], i) => (
          <Sequence key={i} from={s(a)} durationInFrames={s(b) - s(a) + 10} layout="none">
            <AbsoluteFill style={{ top: -480 }}>
              <Video src={staticFile(`sem/${file}.mp4`)} muted trimBefore={s(trim)} />
            </AbsoluteFill>
          </Sequence>
        ))}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 6, background: W, opacity: split }} />
      </AbsoluteFill>
      {/* full-screen cutaway */}
      <AbsoluteFill style={{ opacity: full, transform: `scale(${1.06 - 0.06 * full})` }}>
        {BROLL.filter(([, a]) => FULL.some(([x, y]) => a >= x && a < y)).map(([file, a, b, trim], i) => (
          <Sequence key={i} from={s(a) - 6} durationInFrames={s(b) - s(a) + 12} layout="none">
            <Video src={staticFile(`sem/${file}.mp4`)} muted trimBefore={s(trim)} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------- intro: photo + hook ---------- */
const Intro: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ph = spring({ frame: f, fps, config: { damping: 12, stiffness: 150, mass: 0.7 } });
  const ring = p(f, 0, 24);
  const name = p(f, 8, 20);
  const out = p(f, dur - 8, dur, Easing.in(Easing.cubic));
  const words: [string, number, number][] = [
    ["1 TIYINGA", s(0.86), 150],
    ["QIMMAT", s(1.15), 250],
    ["SEMINAR", s(1.55), 170],
  ];
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      {/* photo above the head */}
      <AbsoluteFill style={{ alignItems: "center" }}>
        <div style={{ position: "absolute", top: 150, display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - ph) * -120}px) scale(${0.5 + 0.5 * ph}) rotate(${(1 - ph) * -25}deg)`, opacity: Math.min(1, ph * 2) }}>
          <div style={{ position: "relative", width: 360, height: 360 }}>
            <svg width={400} height={400} style={{ position: "absolute", left: -20, top: -20 }}>
              <circle cx={200} cy={200} r={190} stroke={W} strokeWidth={6} fill="none" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ring} transform="rotate(-90 200 200)" />
            </svg>
            <Img src={staticFile("sem/humoyun.jpg")} style={{ width: 360, height: 360, borderRadius: "50%", objectFit: "cover", boxShadow: "0 24px 60px rgba(0,0,0,0.5)" }} />
          </div>
          <div style={{ marginTop: 22, padding: "12px 30px", borderRadius: 999, background: W, color: INK, fontFamily: INTER, fontWeight: 800, fontSize: 40, opacity: name, transform: `translateY(${(1 - name) * 20}px)` }}>Humoyun Sobirov</div>
        </div>
      </AbsoluteFill>
      {/* hook below the chin */}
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

/* ---------- 200 000 so'm → ×2000 ---------- */
const Price: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t0 = 35.06;
  const tag = spring({ frame: f - (s(35.75) - s(t0)) + 6, fps, config: { damping: 12, stiffness: 180 } });
  const m1 = s(40.62) - s(t0);
  const m2 = s(42.98) - s(t0);
  const mult = f < m1 ? 0 : f < m2 ? Math.round(interpolate(f, [m1, m1 + 20], [2, 3], clamp)) : Math.round(interpolate(f, [m2, s(44.6) - s(t0)], [1000, 2000], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const big = f >= m2;
  const mk = spring({ frame: f - m1, fps, config: { damping: 10, stiffness: 200 } });
  const plus = p(f, s(44.6) - s(t0), s(45.2) - s(t0));
  const out = p(f, dur - 7, dur);
  return (
    <AbsoluteFill style={{ alignItems: "center", opacity: 1 - out }}>
      <div style={{ position: "absolute", top: 1200, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ transform: `rotate(-4deg) scale(${tag})`, padding: "18px 40px", borderRadius: 24, background: W, color: INK, fontFamily: BEBAS, fontSize: 120, lineHeight: 1, boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }}>200 000 SO‘M</div>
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
  );
};

/* ---------- = 1 breakfast ---------- */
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

/* ---------- end card ---------- */
const End: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = spring({ frame: f, fps, config: { damping: 13, stiffness: 170 } });
  const b = p(f, 10, 24);
  return (
    <AbsoluteFill style={{ alignItems: "center" }}>
      <div style={{ position: "absolute", top: 1200, display: "flex", alignItems: "center", gap: 26, padding: "22px 34px 22px 22px", borderRadius: 999, background: "rgba(11,12,15,0.9)", border: "2px solid rgba(255,255,255,0.25)", transform: `translateY(${(1 - a) * 120}px)`, opacity: a }}>
        <Img src={staticFile("sem/humoyun.jpg")} style={{ width: 130, height: 130, borderRadius: "50%", objectFit: "cover", border: `4px solid ${W}` }} />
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
  const full = windowK(f, FULL, 6) > 0.5;
  const top = split ? 890 : full ? 1480 : 1250;
  const cur = page.words.reduce((acc, w, i) => (f >= w.from ? i : acc), -1);
  return (
    <AbsoluteFill style={{ top, height: "auto", alignItems: "center" }}>
      <div style={{ maxWidth: 980, width: "fit-content", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "8px 12px", padding: split ? "10px 18px" : 0, borderRadius: 24, background: split ? "rgba(11,12,15,0.85)" : "transparent" }}>
        {page.words.map((w, i) => {
          const sp = spring({ frame: f - w.from, fps, config: { damping: 14, stiffness: 260, mass: 0.5 } });
          const vis = f >= w.from;
          const on = i === cur;
          return (
            <span key={i} style={{ display: "inline-block", padding: "4px 14px", borderRadius: 12, background: on ? W : "transparent", color: on ? INK : W, fontFamily: INTER, fontWeight: w.key ? 800 : 700, fontSize: 60, letterSpacing: -1.5, opacity: vis ? 1 : 0, transform: `scale(${vis ? 0.85 + 0.15 * sp : 0.85})`, textShadow: on || split ? "none" : shadow }}>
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
  ["price", Price],
  ["coffee", CoffeeScene],
  ["end", End],
];

export const Sem: React.FC = () => (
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
    <Audio name="Voice (original, +4 dB only)" src={staticFile("sem/voice.wav")} />
  </AbsoluteFill>
);
