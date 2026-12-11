import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { INTER, Phrase } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { CleanCaptions } from "../v23/SkyCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

// v30 — "σ va π bog'lar sonini oson hisoblash" (kadrlar/1797015106862821.mp4). Medium edit.
// • Long pauses (while he writes) cut to short ones; slow push-in per clip.
// • Captions (clean white, below the chin) on the talking parts; hidden under the cards.
// • Cards: σ/π counter (1-usul — structural formula), "OSON YO'LI BOR!", the quick rule
//   4·2 = 8 (jami) → 2+4 = 6σ → 8−6 = 2π, and a subscribe ending.
// • Face redness softened in the plate (same mild fix as v29). Audio (voice + music) is mixed with ffmpeg.
const F = (p: string) => staticFile(`v30/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NAVY = "#1b3358";
const SKY = "#5aa9e6";
const MUTED = "#7d8ea8";
const PI_COL = "#e0a43a";
const TOP = 1185; // chin ≤ ~1135
const SCALE = 0.8;

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 47.4;
const SIL: [number, number][] = [
  [5.651, 6.419], [6.717, 7.865], [9.209, 10.05], [10.401, 13.644], [13.871, 15.039], [26.269, 28.677],
  [31.237, 32.147], [37.33, 38.295], [43.858, 45.174],
];
export const KEEP: [number, number][] = (() => {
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
export const SIGMA30_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return SIGMA30_DURATION;
};

const useWin = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: EASE });
  return { f, A, B, show: f >= A && f <= B, inP, out };
};
const Box: React.FC<{ a: number; b: number; children: React.ReactNode }> = ({ a, b, children }) => {
  const { show, inP, out } = useWin(a, b);
  if (!show) return null;
  return (
    <div
      style={{
        position: "absolute", left: 40, right: 40, top: TOP, background: "white", borderRadius: 40, padding: "28px 34px 30px",
        boxShadow: "0 24px 60px rgba(8,20,40,0.35)", fontFamily: INTER, color: NAVY, transformOrigin: "50% 0%", opacity: 1 - out,
        transform: `translateY(${(1 - inP) * 140 + out * 30}px) scale(${(0.9 + 0.1 * inP) * SCALE})`,
      }}
    >
      {children}
    </div>
  );
};

// ── 1-usul: counting σ and π ─────────────────────────────────────────────────
const SIG_T = [15.9, 16.3, 16.7, 17.1, 17.6, 17.9];
const PI_T = [19.8, 20.2];
const Counter = () => {
  const { f } = useWin(15.7, 21.95);
  const dot = (t: number, col: string, i: number, sym: string) => {
    const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 9, stiffness: 220 } });
    return (
      <div key={i} style={{ width: 70, height: 70, borderRadius: 35, background: k > 0.01 ? col : "#eef2f7", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 800, fontSize: 34, transform: `scale(${0.6 + 0.4 * k})` }}>
        {k > 0.01 ? sym : ""}
      </div>
    );
  };
  const nS = SIG_T.filter((t) => f >= at(t)).length;
  const nP = PI_T.filter((t) => f >= at(t)).length;
  return (
    <Box a={15.7} b={21.95}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ background: NAVY, color: "white", fontFamily: BEBAS, fontSize: 42, letterSpacing: 2, padding: "6px 20px 2px", borderRadius: 14 }}>1-USUL</div>
        <div style={{ fontSize: 40, fontWeight: 800 }}>H₂SO₄</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20 }}>
        <div style={{ width: 110, fontSize: 46, fontWeight: 800 }}>σ = {nS}</div>
        {SIG_T.map((t, i) => dot(t, SKY, i, "σ"))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14 }}>
        <div style={{ width: 110, fontSize: 46, fontWeight: 800 }}>π = {nP}</div>
        {PI_T.map((t, i) => dot(t, PI_COL, i, "π"))}
      </div>
    </Box>
  );
};

const Easy = () => {
  const { f, show, A, B } = useWin(22.1, 23.45);
  if (!show) return null;
  const p = spring({ frame: f - A, fps: FPS, config: { damping: 9, stiffness: 200 } });
  const o = interpolate(f, [B - 5, B], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: TOP + 20, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: o }}>
      <div style={{ background: SKY, color: "white", fontFamily: BEBAS, fontSize: 96, padding: "14px 50px 4px", borderRadius: 30, transform: `scale(${p * 0.85}) rotate(-2deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.3)" }}>
        {N("OSON YO'LI BOR!")} ⚡
      </div>
    </div>
  );
};

// ── 2-usul: the quick rule ───────────────────────────────────────────────────
const Rule = () => {
  const { f } = useWin(28.3, 43.75);
  const row = (t: number, left: React.ReactNode, res: React.ReactNode, col: string) => {
    const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 13, stiffness: 190 } });
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 16, opacity: Math.min(1, k * 1.4), transform: `translateX(${(1 - k) * 60}px)` }}>
        <div style={{ fontSize: 48, fontWeight: 800 }}>{left}</div>
        <div style={{ background: col, color: "white", fontWeight: 800, fontSize: 38, padding: "8px 24px", borderRadius: 24 }}>{res}</div>
      </div>
    );
  };
  return (
    <Box a={28.3} b={43.75}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ background: NAVY, color: "white", fontFamily: BEBAS, fontSize: 42, letterSpacing: 2, padding: "6px 20px 2px", borderRadius: 14 }}>{N("2-USUL · OSON")}</div>
        <div style={{ fontSize: 40, fontWeight: 800 }}>H₂SO₄</div>
      </div>
      {row(28.4, <>O: 4 × 2 = 8</>, N("jami bog'lar"), NAVY)}
      {row(34.2, <>H + O = 2 + 4 = 6</>, "σ = 6", SKY)}
      {row(40.2, <>8 − 6 = 2</>, "π = 2", PI_COL)}
    </Box>
  );
};

const Ending = () => {
  const { f } = useWin(44.95, 99);
  const done = spring({ frame: f - at(46.4), fps: FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <Box a={44.95} b={99}>
      <div style={{ fontWeight: 700, fontSize: 32, color: MUTED, textAlign: "center" }}>{N("Video foydali bo'lgan bo'lsa")}</div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 16 }}>
        <div
          style={{
            fontWeight: 800, fontSize: 44, padding: "18px 50px", borderRadius: 50, background: done > 0.5 ? "#eef2f7" : NAVY, color: done > 0.5 ? NAVY : "white",
            transform: `scale(${1 + Math.sin(Math.min(done, 1) * Math.PI) * 0.1})`,
          }}
        >
          {done > 0.5 ? N("✓ Obuna bo'ldingiz") : N("Obuna bo'ling")}
        </div>
      </div>
    </Box>
  );
};

// ── captions (src seconds) ────────────────────────────────────────────────────
const RAW: [number, number, string][] = [
  [0.0, 1.3, "Siz ham hali ham kimyoda"],
  [1.3, 3.0, "sigma va pi bog'lar sonini"],
  [3.0, 4.25, "shunday hisoblayapsizmi?"],
  [4.28, 5.65, "Ya'ni sulfat kislotaning"],
  [5.65, 9.2, "struktura formulasini chizamiz,"],
  [9.82, 15.8, "va bog'lar sonini sanaymiz."],
  [23.48, 26.27, "Quyidagicha: formulani yozamiz,"],
];
const PHRASES: Phrase[] = RAW.map(([a, b, text]) => ({ from: at(a), to: at(b), text }));

export const Sigma30: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "black" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <PushClip a={c.a} len={c.len} odd={i % 2 === 1} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
      <Counter />
      <Easy />
      <Rule />
      <Ending />
      <CleanCaptions phrases={PHRASES} top={1195} size={52} />
    </AbsoluteFill>
  );
};

const PushClip: React.FC<{ a: number; len: number; odd: boolean }> = ({ a, len, odd }) => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, len], odd ? [1.05, 1.02] : [1.0, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 760px" }}>
      <Video src={F("plate.mp4")} muted trimBefore={Math.round(a * FPS)} />
    </AbsoluteFill>
  );
};
