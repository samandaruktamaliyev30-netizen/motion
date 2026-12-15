import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

// v43 — Russian version of the "count s / p / d electrons on the coloured table" video (Al → s, S → p, Zn → d).
// Deliberately different from v41b: the element is a flash-card that flips over to reveal the answer,
// the count runs on a segmented ring (one segment per cell he counts), and the ending lines up all three
// cards. Russian captions (Montserrat) only in the gaps where no graphic owns the bottom.
const MONT = "Montserrat43";
const LAT = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATX = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+2020, U+20A0-20AB, U+2113, U+2C60-2C7F, U+A720-A7FF";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: LAT });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin-ext.woff2"), weight: "100 900", unicodeRange: LATX });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-cyrillic.woff2"), weight: "100 900", unicodeRange: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" });

const F = (p: string) => staticFile(`v43/${p}`);
const FPS = 30;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const COL = { s: "#ff4f9e", p: "#a5df4f", d: "#3ea6f2" } as const;
type Blk = keyof typeof COL;
const INK = "#0c1626";
const ICE = "#eef5ff";
const SKY = "#8fd3ff";
const TOP = 1095; // chin ≤ ~1006
const CAP_TOP = 1120;

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 75.5;
const SIL: [number, number][] = [[20.283, 20.757]];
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
export const RUS43_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return RUS43_DURATION;
};

// ── scenes ────────────────────────────────────────────────────────────────────
type Scene = {
  sym: string; z: number; mass: string; name: string; blk: Blk; q: Blk;
  a: number; b: number; qT: number; hintT: number; hint: string; counts: number[]; ansT: number; cfg: [string, string][];
};
const SC: Scene[] = [
  {
    sym: "Al", z: 13, mass: "26,982", name: "Алюминий", blk: "p", q: "s", a: 6.02, b: 20.4, qT: 7.4, hintT: 9.12, hint: "красные = s-элементы",
    counts: [14.82, 15.3, 15.5, 15.76, 16.0, 16.72], ansT: 19.36, cfg: [["1s", "2"], ["2s", "2"], ["2p", "6"], ["3s", "2"], ["3p", "1"]],
  },
  {
    sym: "S", z: 16, mass: "32,06", name: "Сера", blk: "p", q: "p", a: 21.36, b: 37.8, qT: 23.26, hintT: 25.08, hint: "жёлтые = p-элементы",
    counts: [29.48, 29.9, 30.16, 30.5, 30.82, 31.08, 31.58, 32.2, 32.82, 33.66], ansT: 35.74, cfg: [["1s", "2"], ["2s", "2"], ["2p", "6"], ["3s", "2"], ["3p", "4"]],
  },
  {
    sym: "Zn", z: 30, mass: "65,38", name: "Цинк", blk: "d", q: "d", a: 38.88, b: 56.45, qT: 39.5, hintT: 43.34, hint: "синие = d-элементы",
    counts: [48.48, 48.82, 49.1, 49.42, 49.72, 50.08, 50.42, 50.8, 51.2, 51.72], ansT: 55.02, cfg: [["1s", "2"], ["2s", "2"], ["2p", "6"], ["3s", "2"], ["3p", "6"], ["4s", "2"], ["3d", "10"]],
  },
];
const SUMMARY: [number, number] = [62.22, 69.2];
const SUB_A = 71.44;
const HOOK_B = 3.9;

// ── hook ──────────────────────────────────────────────────────────────────────
const Hook = () => {
  const f = useCurrentFrame();
  const B = at(HOOK_B);
  if (f >= B) return null;
  const out = interpolate(f, [B - 6, B], [1, 0], clamp);
  const a = spring({ frame: f, fps: FPS, config: { damping: 13, stiffness: 190 } });
  const letters = (["s", "p", "d"] as Blk[]).map((b, i) => spring({ frame: f - 10 - i * 5, fps: FPS, config: { damping: 9, stiffness: 230 } }));
  const tag = spring({ frame: f - 32, fps: FPS, config: { damping: 13, stiffness: 180 } });
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 62%, rgba(0,0,0,0.72) 100%)" }} />
      <div style={{ position: "absolute", top: TOP + 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: MONT, color: "white", textShadow: "0 4px 14px rgba(0,0,0,0.6)" }}>
        <div style={{ fontWeight: 900, fontSize: 78, letterSpacing: 1, transform: `scale(${1.6 - 0.6 * a})`, opacity: Math.min(1, a * 1.5), filter: `blur(${(1 - a) * 8}px)` }}>СКОЛЬКО ЭЛЕКТРОНОВ</div>
        <div style={{ display: "flex", gap: 22, marginTop: 18 }}>
          {(["s", "p", "d"] as Blk[]).map((b, i) => (
            <div key={b} style={{ width: 150, height: 150, borderRadius: 30, background: COL[b], color: INK, fontWeight: 900, fontSize: 104, display: "flex", alignItems: "center", justifyContent: "center", textShadow: "none", transform: `scale(${letters[i]}) rotate(${(1 - letters[i]) * 25}deg)`, boxShadow: `0 14px 36px rgba(0,0,0,0.45), 0 0 30px ${COL[b]}66` }}>{b}</div>
          ))}
        </div>
        <div style={{ marginTop: 22, fontWeight: 800, fontSize: 40, padding: "10px 26px", borderRadius: 40, background: "rgba(10,18,32,0.85)", border: `2px solid ${SKY}`, color: SKY, transform: `translateY(${(1 - tag) * 30}px)`, opacity: tag, textShadow: "none" }}>без электронной конфигурации</div>
      </div>
    </AbsoluteFill>
  );
};

// ── flash card (front: element tile, back: answer) ────────────────────────────
const Front: React.FC<{ s: Scene; w: number }> = ({ s, w }) => {
  const u = w / 380;
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 30 * u, background: `linear-gradient(155deg, ${COL[s.blk]} 0%, ${COL[s.blk]} 55%, rgba(0,0,0,0.15) 140%)`, color: INK, fontFamily: MONT, backfaceVisibility: "hidden", boxShadow: `0 ${20 * u}px ${50 * u}px rgba(0,0,0,0.45), inset 0 0 0 ${4 * u}px rgba(255,255,255,0.35)`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "45%", background: "linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0))" }} />
      <div style={{ position: "absolute", right: 26 * u, top: 16 * u, fontWeight: 800, fontSize: 56 * u }}>{s.z}</div>
      <div style={{ position: "absolute", left: 30 * u, top: 14 * u, fontWeight: 900, fontSize: 170 * u, lineHeight: 1.05, letterSpacing: -3 * u }}>{s.sym}</div>
      <div style={{ position: "absolute", left: 34 * u, top: 210 * u, fontWeight: 700, fontSize: 36 * u, opacity: 0.8 }}>{s.mass}</div>
      <div style={{ position: "absolute", left: 34 * u, bottom: 22 * u, fontWeight: 800, fontSize: 46 * u }}>{s.name}</div>
    </div>
  );
};
const Back: React.FC<{ s: Scene; w: number; k: number }> = ({ s, w, k }) => {
  const u = w / 380;
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 30 * u, background: "linear-gradient(160deg, #13223d, #0a1222)", border: `${4 * u}px solid ${COL[s.q]}`, color: ICE, fontFamily: MONT, backfaceVisibility: "hidden", transform: "rotateY(180deg)", boxShadow: `0 ${20 * u}px ${50 * u}px rgba(0,0,0,0.5), 0 0 ${40 * u}px ${COL[s.q]}55`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontWeight: 800, fontSize: 34 * u, opacity: 0.75 }}>{s.sym}</div>
      <div style={{ fontWeight: 900, fontSize: 170 * u, lineHeight: 1, color: COL[s.q], textShadow: `0 0 ${30 * u}px ${COL[s.q]}88`, transform: `scale(${0.7 + 0.3 * k})` }}>{s.counts.length}</div>
      <div style={{ fontWeight: 800, fontSize: 38 * u }}>
        <span style={{ color: COL[s.q] }}>{s.q}</span>-электронов
      </div>
    </div>
  );
};

// ── segmented ring counter ────────────────────────────────────────────────────
const Ring: React.FC<{ s: Scene; f: number; d: number }> = ({ s, f, d }) => {
  const n = s.counts.length;
  const lit = s.counts.filter((t) => f >= at(t)).length;
  const r = d / 2 - 20;
  const c = d / 2;
  const gap = 0.06;
  const seg = (i: number) => {
    const a0 = (i / n) * Math.PI * 2 - Math.PI / 2 + gap;
    const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2 - gap;
    return `M ${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)}`;
  };
  const lastT = lit ? at(s.counts[lit - 1]) : -99;
  const bump = 1 + 0.25 * Math.max(0, 1 - (f - lastT) / 7);
  return (
    <div style={{ position: "relative", width: d, height: d }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: d / 2, background: "rgba(9,16,30,0.82)", boxShadow: "0 18px 44px rgba(0,0,0,0.45)" }} />
      <svg width={d} height={d} style={{ position: "absolute", inset: 0 }}>
        {Array.from({ length: n }).map((_, i) => {
          const on = i < lit;
          const k = on ? spring({ frame: f - at(s.counts[i]), fps: FPS, config: { damping: 10, stiffness: 240 } }) : 0;
          return <path key={i} d={seg(i)} fill="none" stroke={on ? COL[s.q] : "rgba(238,245,255,0.14)"} strokeWidth={on ? 18 + 8 * (1 - Math.min(1, k)) : 14} strokeLinecap="round" style={{ filter: on ? `drop-shadow(0 0 8px ${COL[s.q]})` : undefined }} />;
        })}
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: MONT, color: ICE }}>
        <div style={{ fontWeight: 900, fontSize: 128, lineHeight: 1, transform: `scale(${bump})` }}>{lit}</div>
        <div style={{ fontWeight: 800, fontSize: 28, marginTop: 4 }}>
          <span style={{ color: COL[s.q] }}>{s.q}</span>-электронов
        </div>
      </div>
    </div>
  );
};

const SceneView: React.FC<{ s: Scene }> = ({ s }) => {
  const f = useCurrentFrame();
  const A = at(s.a), B = at(s.b);
  if (f < A || f >= B) return null;
  const pop = spring({ frame: f - A, fps: FPS, config: { damping: 12, stiffness: 140 } });
  const out = interpolate(f, [B - 9, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const C0 = at(s.counts[0]) - 10;
  const split = interpolate(f, [C0, C0 + 14], [0, 1], { ...clamp, easing: EASE }); // card slides left, ring enters
  const flip = interpolate(f, [at(s.ansT), at(s.ansT) + 16], [0, 180], { ...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1) });
  const ansK = f >= at(s.ansT) ? spring({ frame: f - at(s.ansT) - 8, fps: FPS, config: { damping: 11, stiffness: 180 } }) : 0;
  const ringOut = interpolate(f, [at(s.ansT), at(s.ansT) + 10], [0, 1], clamp);
  const W = 380;
  const cardX = 350 + (110 - 350) * split + 240 * ringOut * split; // back to centre after the answer
  const qK = f >= at(s.qT) ? spring({ frame: f - at(s.qT), fps: FPS, config: { damping: 12, stiffness: 200 } }) : 0;
  const hK = f >= at(s.hintT) ? spring({ frame: f - at(s.hintT), fps: FPS, config: { damping: 12, stiffness: 200 } }) : 0;
  const cfgK = interpolate(f - at(s.ansT), [14, 34], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: 1 - out, transform: `translateY(${out * 40}px)` }}>
      {/* question / hint pill above the card */}
      <div style={{ position: "absolute", top: TOP - 4, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 12, fontFamily: MONT, opacity: f >= at(s.ansT) ? 1 - ringOut : 1 }}>
        {qK > 0 ? (
          <div style={{ fontWeight: 800, fontSize: 32, padding: "8px 22px", borderRadius: 30, background: "rgba(9,16,30,0.85)", color: ICE, transform: `scale(${qK})` }}>
            Сколько <span style={{ color: COL[s.q] }}>{s.q}</span>-электронов?
          </div>
        ) : null}
        {hK > 0 ? (
          <div style={{ fontWeight: 800, fontSize: 30, padding: "8px 20px", borderRadius: 30, background: COL[s.q], color: INK, transform: `scale(${hK})` }}>{s.hint}</div>
        ) : null}
      </div>
      <div style={{ position: "absolute", left: cardX, top: TOP + 70 + (1 - pop) * 160, width: W, height: W, perspective: 1400, opacity: Math.min(1, pop * 1.5) }}>
        <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${flip}deg) rotateZ(${(1 - pop) * -14}deg) scale(${0.6 + 0.4 * pop})` }}>
          <Front s={s} w={W} />
          <Back s={s} w={W} k={ansK} />
        </div>
      </div>
      {split > 0 && ringOut < 1 ? (
        <div style={{ position: "absolute", left: 590, top: TOP + 70, opacity: split * (1 - ringOut), transform: `translateX(${(1 - split) * 120}px) scale(${0.85 + 0.15 * split})` }}>
          <Ring s={s} f={f} d={380} />
        </div>
      ) : null}
      {cfgK > 0 ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: TOP + 70 + W + 22, display: "flex", justifyContent: "center", gap: 14, fontFamily: MONT, fontWeight: 800, fontSize: 42, color: "rgba(238,245,255,0.6)", textShadow: "0 3px 10px rgba(0,0,0,0.8)" }}>
          {s.cfg.map(([sh, n], i) => {
            const on = sh.endsWith(s.q);
            const kk = interpolate(cfgK, [i * 0.08, i * 0.08 + 0.4], [0, 1], clamp);
            return (
              <span key={i} style={{ color: on ? COL[s.q] : undefined, opacity: kk, transform: `translateY(${(1 - kk) * 16}px)`, display: "inline-block" }}>
                {sh}
                <sup style={{ fontSize: 24 }}>{n}</sup>
              </span>
            );
          })}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ── summary: all three cards, flipping to their answers one by one ────────────
const Summary = () => {
  const f = useCurrentFrame();
  const A = at(SUMMARY[0]), B = at(SUMMARY[1]);
  if (f < A || f >= B) return null;
  const out = interpolate(f, [B - 9, B], [0, 1], clamp);
  const tk = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 160 } });
  const W = 280;
  const FLIP = [65.56, 66.66, 67.34]; // "узнать, сколько s, p или d"
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div style={{ position: "absolute", top: TOP, left: 0, right: 0, textAlign: "center", fontFamily: MONT, fontWeight: 900, fontSize: 44, color: ICE, textShadow: "0 4px 14px rgba(0,0,0,0.7)", opacity: tk, transform: `translateY(${(1 - tk) * 20}px)` }}>
        Таблица Менделеева <span style={{ color: SKY }}>в цвете</span>
      </div>
      <div style={{ position: "absolute", top: TOP + 90, left: 0, right: 0, display: "flex", justifyContent: "center", gap: 24 }}>
        {SC.map((s, i) => {
          const k = spring({ frame: f - A - 4 - i * 5, fps: FPS, config: { damping: 12, stiffness: 160 } });
          const flip = interpolate(f, [at(FLIP[i]), at(FLIP[i]) + 14], [0, 180], { ...clamp, easing: Easing.bezier(0.5, 0, 0.2, 1) });
          return (
            <div key={s.sym} style={{ position: "relative", width: W, height: W, perspective: 1200, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 120}px)` }}>
              <div style={{ position: "absolute", inset: 0, transformStyle: "preserve-3d", transform: `rotateY(${flip}deg)` }}>
                <Front s={s} w={W} />
                <Back s={s} w={W} k={1} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── subscribe widget (Russian) ────────────────────────────────────────────────
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg43" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg43)" strokeWidth={1.8} strokeLinejoin="round" />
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
  const f = useCurrentFrame();
  const A = at(SUB_A);
  if (f < A) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const t = f - A;
  // "подпишитесь" → button, "и отправьте видео" → plane
  const PX = [140, -110], TAP = [10, at(73.46) - A + 2];
  const cx = interpolate(t, [2, TAP[0], TAP[0] + 4, TAP[1]], [300, PX[0] + 40, PX[0] + 40, PX[1]], { ...clamp, easing: EASE });
  const cy = interpolate(t, [2, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 8 ? 1 - Math.sin((d / 8) * Math.PI) * 0.18 : 1;
  };
  const subbed = t >= TAP[0] + 2;
  const sent = t >= TAP[1] + 2;
  const sk = sent ? spring({ frame: t - TAP[1] - 2, fps: FPS, config: { damping: 9, stiffness: 160 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP + 30, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%", fontFamily: MONT }}>
      <div style={{ width: 200, height: 200, borderRadius: 100, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
        <Img src={F("avatar.png")} style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "relative", marginTop: -14, background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(1)}) translate(${sk * 40}px, ${-sk * 60}px)`, opacity: 1 - sk * 0.6 }}><Plane s={56} /></div>
        <Heart s={60} col={subbed ? "#e8304a" : "#f07ba0"} />
        <div style={{ fontWeight: 700, fontSize: 32, color: "white", padding: "14px 26px", borderRadius: 14, minWidth: 250, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(0)})` }}>
          {subbed ? "Вы подписаны" : "Подписаться"}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 5, TAP[1] + 10, TAP[1] + 18], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── Russian captions in the gaps ──────────────────────────────────────────────
type Cap = [number, number, string, string[]?];
const CAPS: Cap[] = [
  [4.0, 6.0, "Давайте. Если вам дан алюминий,", ["алюминий,"]],
  [20.4, 21.36, "Или до серы.", ["серы."]],
  [37.82, 38.88, "Или, допустим, у цинка", ["цинка"]],
  [56.5, 59.45, "Не рисуя электронную конфигурацию", ["Не", "рисуя"]],
  [59.45, 62.22, "или графическую конфигурацию элемента,", ["графическую"]],
  [69.24, 71.44, "Если видео было полезно —", ["полезно"]],
];
const Captions = () => {
  const f = useCurrentFrame();
  const c = CAPS.find(([a, b]) => f >= at(a) && f < at(b));
  if (!c) return null;
  const A = at(c[0]), B = at(c[1]);
  const words = c[2].split(" ");
  const hi = c[3] ?? [];
  const out = interpolate(f, [B - 4, B], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: CAP_TOP - 30, left: 80, right: 80, opacity: out }}>
      <div style={{ position: "absolute", inset: "-10px 30px", borderRadius: 120, background: "radial-gradient(ellipse at center, rgba(6,14,30,0.62) 0%, rgba(6,14,30,0.38) 45%, rgba(6,14,30,0) 72%)", filter: "blur(18px)" }} />
      <div style={{ position: "relative", padding: "30px 30px", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "2px 16px" }}>
        {words.map((w, i) => {
          const k = interpolate(f - A, [i * 3, 8 + i * 3], [0, 1], { ...clamp, easing: EASE });
          return (
            <span key={i} style={{ display: "inline-block", fontFamily: MONT, fontWeight: 800, fontSize: 50, lineHeight: 1.3, color: hi.includes(w) ? SKY : ICE, opacity: k, transform: `translateY(${(1 - k) * 22}px)`, filter: `blur(${(1 - k) * 6}px)`, textShadow: "0 3px 6px rgba(4,10,24,0.85), 0 8px 24px rgba(4,10,24,0.55)" }}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ── footage: push + punch on every answer ─────────────────────────────────────
const PUNCH = SC.map((s) => s.ansT);
const Plate: React.FC = () => {
  const f = useCurrentFrame();
  let z = 1 + 0.035 * (f / RUS43_DURATION);
  for (const t of PUNCH) z += interpolate(f - at(t), [0, 4, 30], [0, 0.035, 0], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "55% 35%" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Rus43: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.42) 100%)" }} />
    {SC.map((s) => (
      <SceneView key={s.sym} s={s} />
    ))}
    <Summary />
    <Subscribe />
    <Captions />
    <Hook />
  </AbsoluteFill>
);
