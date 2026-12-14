import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { toNewAlphabet } from "../kiut2/alphabet";

// v41 — kadrlar/16.mp4: "qaysi elementda nechta s / p / d elektron bor — konfiguratsiyasiz, davriy jadval ranglari bilan".
// A colour-coded periodic table (s pink, p lime, d blue, f teal — same colour logic as the board) lives in a glass
// panel below the chin. Every cell he counts lights up, gets its number and drops into a tray; then the answer +
// the electron configuration (counted sub-shells highlighted). Al → s, Sc → s, Zn → d, s, p.
const MONT = "Montserrat41";
const BEBAS = "Bebas41";
const LAT = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATX = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+2020, U+20A0-20AB, U+2113, U+2C60-2C7F, U+A720-A7FF";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: LAT });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin-ext.woff2"), weight: "100 900", unicodeRange: LATX });
loadFont({ family: BEBAS, url: staticFile("fonts/bebasneue-latin.woff2"), weight: "400", unicodeRange: LAT });
loadFont({ family: BEBAS, url: staticFile("fonts/bebasneue-latin-ext.woff2"), weight: "400", unicodeRange: LATX });

const F = (p: string) => staticFile(`v41/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const U = (s: string) => N(s).toLocaleUpperCase("tr-TR").replace(/İ/g, "I");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);

// block colours (board logic: s red/pink, p, d blue, f green) — no yellow
const COL = { s: "#ff4f9e", p: "#9fdc5a", d: "#3ea6f2", f: "#35c9b0" } as const;
type Blk = keyof typeof COL;
const INK = "#0c1626";
const ICE = "#eef5ff";
const SKY = "#8fd3ff";

const PANEL_TOP = 1100; // chin ≤ ~1055 through the whole board part
const PANEL_X = 80;
const PANEL_W = 920;
const CAP_TOP = 1150;

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 74.95;
const SIL: [number, number][] = [[6.361, 6.787]];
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
export const ELEKTRON41_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return ELEKTRON41_DURATION;
};

// ── periodic table data (long form, 18 columns; La–Lu / Ac–Lr in the f rows) ──
const SYM = "H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og".split(" ");
type El = { z: number; s: string; r: number; c: number; b: Blk };
const EL: El[] = SYM.map((s, i) => {
  const z = i + 1;
  let r = 0, c = 0;
  if (z === 1) [r, c] = [1, 1];
  else if (z === 2) [r, c] = [1, 18];
  else if (z <= 10) [r, c] = [2, z <= 4 ? z - 2 : z + 8];
  else if (z <= 18) [r, c] = [3, z <= 12 ? z - 10 : z];
  else if (z <= 36) [r, c] = [4, z - 18];
  else if (z <= 54) [r, c] = [5, z - 36];
  else if (z <= 56) [r, c] = [6, z - 54];
  else if (z <= 71) [r, c] = [8, z - 54];
  else if (z <= 86) [r, c] = [6, z - 68];
  else if (z <= 88) [r, c] = [7, z - 86];
  else if (z <= 103) [r, c] = [9, z - 86];
  else [r, c] = [7, z - 100];
  const b: Blk = r >= 8 ? "f" : z === 2 || c <= 2 ? "s" : c >= 13 ? "p" : "d";
  return { z, s, r, c, b };
});
const BY = Object.fromEntries(EL.map((e) => [e.s, e])) as Record<string, El>;

const CELL = 46, GAP = 3, STEP = CELL + GAP;
const cellXY = (e: El) => ({ x: (e.c - 1) * STEP, y: (e.r - 1) * STEP + (e.r >= 8 ? 10 : 0) });

// ── scenes (source-time) ──────────────────────────────────────────────────────
type Count = [number, string]; // [time, symbol]
type Scene = {
  a: number; b: number; el: string; elT: number; q: Blk; qT: number; pulse: number;
  preview?: Count[]; counts: Count[]; resT: number; res: string;
  cfg: [string, string][]; // [sub-shell, electrons]
};
const SCENES: Scene[] = [
  {
    a: 7.4, b: 22.55, el: "Al", elT: 7.8, q: "s", qT: 9.58, pulse: 12.9,
    counts: [[17.2, "H"], [17.78, "He"], [19.28, "Li"], [19.58, "Be"], [19.88, "Na"], [20.38, "Mg"]],
    resT: 20.86, res: "6 ta s-elektron", cfg: [["1s", "2"], ["2s", "2"], ["2p", "6"], ["3s", "2"], ["3p", "1"]],
  },
  {
    a: 22.55, b: 37.6, el: "Sc", elT: 23.0, q: "s", qT: 24.52, pulse: 27.76,
    preview: [[29.2, "H"], [29.76, "He"], [30.12, "Li"], [30.5, "Be"], [30.92, "Na"], [31.3, "Mg"], [31.82, "K"], [32.4, "Ca"]],
    counts: [[32.6, "H"], [33.16, "He"], [33.44, "Li"], [33.86, "Be"], [34.0, "Na"], [34.6, "Mg"], [34.88, "K"], [35.16, "Ca"]],
    resT: 35.9, res: "8 ta s-elektron", cfg: [["1s", "2"], ["2s", "2"], ["2p", "6"], ["3s", "2"], ["3p", "6"], ["4s", "2"], ["3d", "1"]],
  },
  {
    a: 37.6, b: 54.9, el: "Zn", elT: 39.9, q: "d", qT: 40.62, pulse: 42.8,
    counts: [[46.88, "Sc"], [47.12, "Ti"], [47.56, "V"], [47.9, "Cr"], [48.24, "Mn"], [48.54, "Fe"], [48.9, "Co"], [49.3, "Ni"], [49.88, "Cu"], [50.5, "Zn"]],
    resT: 52.44, res: "10 ta d-elektron", cfg: [["1s", "2"], ["2s", "2"], ["2p", "6"], ["3s", "2"], ["3p", "6"], ["4s", "2"], ["3d", "10"]],
  },
  {
    a: 54.9, b: 57.95, el: "Zn", elT: 54.9, q: "s", qT: 54.95, pulse: 999,
    counts: [[55.24, "H"], [55.56, "He"], [55.78, "Li"], [56.02, "Be"], [56.16, "Na"], [56.38, "Mg"], [56.6, "K"], [56.84, "Ca"]],
    resT: 57.1, res: "8 ta s-elektron", cfg: [["1s", "2"], ["2s", "2"], ["2p", "6"], ["3s", "2"], ["3p", "6"], ["4s", "2"], ["3d", "10"]],
  },
  {
    a: 57.95, b: 68.9, el: "Zn", elT: 57.95, q: "p", qT: 58.0, pulse: 999,
    counts: [[58.0, "B"], [58.48, "C"], [58.78, "N"], [59.04, "O"], [59.4, "F"], [59.66, "Ne"]],
    resT: 67.12, res: "12 ta p-elektron", cfg: [["1s", "2"], ["2s", "2"], ["2p", "6"], ["3s", "2"], ["3p", "6"], ["4s", "2"], ["3d", "10"]],
  },
];
// p-rows for Zn: 2p, 3p counted; 4p (Ga–Kr) comes after Zn → not included
const PROWS: { t: number; row: number; ok: boolean; lbl: string }[] = [
  { t: 60.42, row: 2, ok: true, lbl: "2p" },
  { t: 60.82, row: 3, ok: true, lbl: "3p" },
  { t: 61.32, row: 4, ok: false, lbl: "4p" },
];
const P_CROSS = 62.34, P_TWO = 62.86, P_SIX = 65.98;

const PANEL_IN = 2.75, PANEL_OUT = 68.9;
const LEGEND: [number, Blk][] = [[3.1, "s"], [3.75, "p"], [4.4, "d"], [5.05, "f"]];

const sceneAt = (f: number) => SCENES.find((s) => f >= at(s.a) && f < at(s.b));

// ── hook over the speaker (0 – 2.75 s) ────────────────────────────────────────
const Hook = () => {
  const f = useCurrentFrame();
  const B = at(PANEL_IN) + 4;
  if (f >= B) return null;
  const out = interpolate(f, [B - 7, B], [1, 0], clamp);
  const slam = (d: number) => spring({ frame: f - d, fps: FPS, config: { damping: 13, stiffness: 190 } });
  const a = slam(0), c = slam(12);
  const bar = interpolate(f, [16, 28], [0, 1], { ...clamp, easing: EASE });
  const SH = "0 3px 8px rgba(0,0,0,0.6), 0 10px 30px rgba(0,0,0,0.5)";
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,0.5) 62%, rgba(0,0,0,0.7) 100%)" }} />
      <div style={{ position: "absolute", top: 1090, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", textShadow: SH }}>
        <div style={{ fontFamily: BEBAS, fontSize: 150, lineHeight: 0.95, color: "white", letterSpacing: 3, transform: `scale(${2 - a})`, opacity: Math.min(1, a * 1.5), filter: `blur(${(1 - a) * 10}px)` }}>
          {U("ELEKTRONLARNI")}
        </div>
        <div style={{ position: "relative", marginTop: 14, transform: `scale(${0.6 + c * 0.4})`, opacity: Math.min(1, c * 1.4) }}>
          <div style={{ position: "absolute", left: -20, right: -20, top: 4, bottom: 0, background: "rgba(14,30,52,0.92)", border: `3px solid ${COL.d}`, borderRadius: 16, transformOrigin: "left", transform: `scaleX(${bar})`, boxShadow: "0 14px 34px rgba(0,0,0,0.45)" }} />
          <div style={{ position: "relative", fontFamily: BEBAS, fontSize: 86, lineHeight: 1, color: "white", letterSpacing: 3, padding: "8px 8px 0" }}>
            {U("konfiguratsiyasiz sanang")}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── the panel: header (target + question + counter), table, tray ─────────────
const Sup: React.FC<{ cfg: [string, string][]; hi: Blk; k: number }> = ({ cfg, hi, k }) => (
  <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 14px", fontFamily: MONT, fontWeight: 800, fontSize: 40, color: "rgba(238,245,255,0.55)" }}>
    {cfg.map(([sh, n], i) => {
      const on = sh.endsWith(hi);
      const kk = interpolate(k, [i * 0.07, i * 0.07 + 0.3], [0, 1], clamp);
      return (
        <span key={i} style={{ color: on ? COL[hi] : undefined, opacity: kk, transform: `translateY(${(1 - kk) * 14}px)`, display: "inline-block", textShadow: on ? `0 0 18px ${COL[hi]}88` : undefined }}>
          {sh}
          <sup style={{ fontSize: 24, marginLeft: 1 }}>{n}</sup>
        </span>
      );
    })}
  </div>
);

const Panel = () => {
  const f = useCurrentFrame();
  const A = at(PANEL_IN), B = at(PANEL_OUT);
  if (f < A || f >= B) return null;
  const inK = spring({ frame: f - A, fps: FPS, config: { damping: 16, stiffness: 120 } });
  const out = interpolate(f, [B - 9, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const sc = sceneAt(f);
  const intro = !sc;

  // intro: cells pop in block by block
  const blkIn = (b: Blk) => {
    const t = LEGEND.find(([, x]) => x === b)![0];
    return t;
  };

  const fold = interpolate(f, [at(6.9), at(7.6)], [0, 1], { ...clamp, easing: EASE });
  // per-cell state
  const counted = new Map<string, { n: number; k: number }>();
  const previewed = new Set<string>();
  if (sc) {
    sc.counts.forEach(([t, s], i) => {
      if (f >= at(t)) counted.set(s, { n: i + 1, k: spring({ frame: f - at(t), fps: FPS, config: { damping: 10, stiffness: 220 } }) });
    });
    (sc.preview ?? []).forEach(([t, s]) => {
      if (f >= at(t) && f < at(sc.counts[0][0])) previewed.add(s);
    });
  }
  const pulseK = sc ? interpolate(f - at(sc.pulse), [0, 8, 50, 62], [0, 1, 1, 0], clamp) : 0;
  const qOn = sc && f >= at(sc.qT);
  const dimOthers = sc && qOn ? 0.75 : 0; // other blocks dim once the question is set
  const isP = sc?.q === "p" && sc.el === "Zn";

  const cells = EL.map((e) => {
    const { x, y } = cellXY(e);
    let pop = 1;
    if (intro || f < at(LEGEND[3][0]) + 20) {
      const t0 = blkIn(e.b) - 0.25;
      pop = spring({ frame: f - at(t0) - ((e.c + e.r) % 7), fps: FPS, config: { damping: 13, stiffness: 200 } });
    }
    const c = counted.get(e.s);
    const target = sc && e.s === sc.el && f >= at(sc.elT);
    const inQ = sc && e.b === sc.q;
    let op = 1;
    if (sc && qOn && !inQ && !target) op = 1 - dimOthers;
    if (sc && pulseK > 0 && inQ) op = 1;
    // Zn p-rows
    let rowGlow = 0, crossed = false;
    if (isP && e.b === "p") {
      for (const pr of PROWS) if (e.r === pr.row && f >= at(pr.t)) rowGlow = interpolate(f - at(pr.t), [0, 6], [0, 1], clamp);
      if (e.r === 4 && f >= at(P_CROSS)) crossed = true;
      if (e.r > 4) op = 0.25;
    }
    const pv = previewed.has(e.s);
    if (e.r >= 8) op *= 1 - fold;
    const glow = (c ? 1 : 0) + (pv ? 0.6 : 0) + (inQ ? pulseK * 0.6 * (0.6 + 0.4 * Math.sin((f - at(sc!.pulse)) / 3)) : 0) + rowGlow * (crossed ? 0 : 0.7);
    const sel = c ? c.k : 0;
    return (
      <div key={e.z} style={{ position: "absolute", left: x, top: y, width: CELL, height: CELL, opacity: Math.min(1, pop * 1.4) * op, transform: `scale(${(0.4 + 0.6 * pop) * (1 + sel * 0.12 - (c ? 0 : 0))})`, zIndex: c || target ? 3 : 1 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 8, background: COL[e.b], boxShadow: glow > 0 ? `0 0 ${10 + glow * 14}px ${COL[e.b]}, inset 0 0 0 ${c || pv ? 3 : 0}px white` : "inset 0 -3px 0 rgba(0,0,0,0.18)" }} />
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONT, fontWeight: 800, fontSize: e.s.length > 1 ? 19 : 22, color: INK, letterSpacing: -0.5 }}>{e.s}</div>
        {crossed ? <div style={{ position: "absolute", left: -2, right: -2, top: CELL / 2 - 2, height: 4, background: "#ff3b4e", transform: "rotate(-35deg)", borderRadius: 2 }} /> : null}
        {target ? (
          <div style={{ position: "absolute", inset: -7, borderRadius: 12, border: "4px solid white", boxShadow: "0 0 20px rgba(255,255,255,0.8)", transform: `scale(${1 + 0.08 * Math.sin(f / 4)})` }} />
        ) : null}
        {c ? (
          <div style={{ position: "absolute", right: -9, top: -11, minWidth: 26, height: 26, borderRadius: 13, background: "white", color: INK, fontFamily: MONT, fontWeight: 900, fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 5px", transform: `scale(${c.k})`, boxShadow: "0 3px 8px rgba(0,0,0,0.5)" }}>{c.n}</div>
        ) : null}
      </div>
    );
  });

  // p-row labels (Zn)
  const rowLabels = isP
    ? PROWS.filter((pr) => f >= at(pr.t)).map((pr) => {
        const k = spring({ frame: f - at(pr.t), fps: FPS, config: { damping: 12, stiffness: 200 } });
        const bad = !pr.ok && f >= at(P_CROSS);
        return (
          <div key={pr.lbl} style={{ position: "absolute", left: 6 * STEP + 6, top: (pr.row - 1) * STEP + 6, height: CELL - 12, display: "flex", alignItems: "center", gap: 8, fontFamily: MONT, fontWeight: 900, fontSize: 22, color: bad ? "#ff6b78" : ICE, opacity: k, transform: `translateX(${(1 - k) * 30}px)` }}>
            <span style={{ background: bad ? "rgba(255,59,78,0.2)" : "rgba(159,220,90,0.22)", border: `2px solid ${bad ? "#ff6b78" : COL.p}`, borderRadius: 8, padding: "2px 10px" }}>{pr.lbl}</span>
            <span>{bad ? N("kirmaydi ✕") : "6 ✓"}</span>
          </div>
        );
      })
    : null;

  // header
  const head = (() => {
    if (intro) {
      return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 34, color: ICE }}>{N("Davriy jadval ranglari")}</div>
          <div style={{ display: "flex", gap: 10 }}>
            {LEGEND.map(([t, b]) => {
              const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 11, stiffness: 220 } });
              return (
                <div key={b} style={{ width: 62, height: 52, borderRadius: 12, background: COL[b], color: INK, fontFamily: MONT, fontWeight: 900, fontSize: 32, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${k})`, opacity: Math.min(1, k * 1.5) }}>{b}</div>
              );
            })}
          </div>
        </div>
      );
    }
    const e = BY[sc!.el];
    const ek = spring({ frame: f - at(sc!.elT), fps: FPS, config: { damping: 12, stiffness: 180 } });
    const qk = qOn ? spring({ frame: f - at(sc!.qT), fps: FPS, config: { damping: 12, stiffness: 200 } }) : 0;
    const nCount = counted.size;
    const lastT = nCount ? at(sc!.counts[nCount - 1][0]) : 0;
    const bump = nCount ? 1 + 0.25 * Math.max(0, 1 - (f - lastT) / 8) : 1;
    let shown = String(nCount);
    if (isP && f >= at(P_TWO)) shown = f >= at(sc!.resT) ? "12" : "6";
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
        <div style={{ width: 96, height: 96, borderRadius: 16, background: COL[e.b], color: INK, position: "relative", transform: `scale(${0.5 + 0.5 * ek}) rotate(${(1 - ek) * -12}deg)`, boxShadow: `0 0 24px ${COL[e.b]}99` }}>
          <div style={{ position: "absolute", left: 9, top: 6, fontFamily: MONT, fontWeight: 700, fontSize: 18 }}>{e.z}</div>
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 12, fontFamily: MONT, fontWeight: 900, fontSize: 46 }}>{e.s}</div>
        </div>
        <div style={{ flex: 1, opacity: qk, transform: `translateX(${(1 - qk) * 30}px)` }}>
          <div style={{ fontFamily: MONT, fontWeight: 700, fontSize: 26, color: "rgba(238,245,255,0.7)" }}>{N(sc!.el === "Al" ? "Alyuminiy" : sc!.el === "Sc" ? "Skandiy" : "Rux")}</div>
          <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 38, color: ICE }}>
            <span style={{ color: COL[sc!.q] }}>{sc!.q}</span>-elektronlar = ?
          </div>
        </div>
        <div style={{ width: 120, height: 96, borderRadius: 18, background: "rgba(255,255,255,0.08)", border: `3px solid ${COL[sc!.q]}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: BEBAS, fontSize: 92, lineHeight: 1, paddingTop: 10, color: ICE, opacity: qk }}>
          <span style={{ display: "inline-block", transform: `scale(${bump})` }}>{shown}</span>
        </div>
      </div>
    );
  })();

  // tray / result
  const tray = (() => {
    if (intro) {
      return null;
    }
    const s = sc!;
    const resK = f >= at(s.resT) ? spring({ frame: f - at(s.resT), fps: FPS, config: { damping: 13, stiffness: 170 } }) : 0;
    if (resK > 0) {
      const zn = s.el === "Zn" && s.q === "p";
      return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, transform: `scale(${0.8 + 0.2 * resK})`, opacity: Math.min(1, resK * 1.5) }}>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 44, color: ICE }}>
            {s.el} → <span style={{ color: COL[s.q] }}>{N(s.res)}</span>
          </div>
          {zn ? (
            <div style={{ display: "flex", gap: 12, fontFamily: MONT, fontWeight: 900, fontSize: 30 }}>
              {(["s", "p", "d"] as Blk[]).map((b) => (
                <span key={b} style={{ background: COL[b], color: INK, borderRadius: 10, padding: "4px 14px" }}>{b} = {b === "s" ? 8 : b === "p" ? 12 : 10}</span>
              ))}
            </div>
          ) : (
            <Sup cfg={s.cfg} hi={s.q} k={interpolate(f - at(s.resT), [4, 26], [0, 1], clamp)} />
          )}
        </div>
      );
    }
    if (isP && f >= at(P_TWO)) {
      const k6 = f >= at(P_SIX) ? spring({ frame: f - at(P_SIX), fps: FPS, config: { damping: 12, stiffness: 200 } }) : 0;
      return (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, fontFamily: MONT, fontWeight: 900, fontSize: 44, color: ICE }}>
          <span>{N("2 ta p-qavat")}</span>
          <span style={{ opacity: k6, transform: `scale(${0.6 + 0.4 * k6})`, color: COL.p }}>× 6</span>
        </div>
      );
    }
    const list = s.counts.filter(([t]) => f >= at(t));
    const TW = Math.min(80, Math.floor((PANEL_W - 40 - 9 * 6) / Math.max(6, s.counts.length)));
    return (
      <div style={{ display: "flex", justifyContent: "center", gap: 6, height: TW + 10 }}>
        {list.map(([t, sy], i) => {
          const e = BY[sy];
          const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 11, stiffness: 230 } });
          return (
            <div key={sy + i} style={{ position: "relative", width: TW, height: TW, borderRadius: 12, background: COL[e.b], color: INK, transform: `translateY(${(1 - k) * -60}px) scale(${0.5 + 0.5 * k})`, opacity: Math.min(1, k * 1.6), boxShadow: `0 6px 16px rgba(0,0,0,0.4)` }}>
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: MONT, fontWeight: 900, fontSize: TW * 0.4 }}>{sy}</div>
              <div style={{ position: "absolute", left: 6, top: 3, fontFamily: MONT, fontWeight: 800, fontSize: 15 }}>{i + 1}</div>
            </div>
          );
        })}
      </div>
    );
  })();

  // switch flash between scenes
  const sw = SCENES.map((s) => interpolate(f - at(s.a), [0, 3, 10], [0, 0.18, 0], clamp)).reduce((p, v) => p + v, 0);
  const tableH = (9 * STEP + 10 - GAP) - fold * (2 * STEP + 10);
  const trayH = fold * 106;
  return (
    <div style={{ position: "absolute", left: PANEL_X, top: PANEL_TOP, width: PANEL_W, opacity: Math.min(1, inK * 1.4) * (1 - out), transform: `translateY(${(1 - inK) * 140 + out * 80}px) scale(${0.92 + 0.08 * inK})`, transformOrigin: "50% 0%" }}>
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "rgba(10,18,32,0.80)", border: "2px solid rgba(143,211,255,0.25)", boxShadow: "0 24px 60px rgba(0,0,0,0.45)" }} />
      <div style={{ position: "absolute", inset: 0, borderRadius: 34, background: "white", opacity: sw }} />
      <div style={{ position: "relative", padding: "18px 16px 16px" }}>
        <div style={{ height: 96, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 6px" }}>{head}</div>
        <div style={{ position: "relative", margin: "12px auto 0", width: 18 * STEP - GAP, height: tableH }}>
          {cells}
          {rowLabels}
        </div>
        <div style={{ marginTop: 14 * fold, height: trayH, display: "flex", flexDirection: "column", justifyContent: "center", overflow: "visible" }}>{tray}</div>
      </div>
    </div>
  );
};

// ── subscribe widget (Referens) ───────────────────────────────────────────────
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg41" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg41)" strokeWidth={1.8} strokeLinejoin="round" />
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
const SUB_A = 72.8;
const Subscribe = () => {
  const f = useCurrentFrame();
  const A = at(SUB_A);
  if (f < A) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [12, 24, 36];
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
    <div style={{ position: "absolute", top: 1110, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), transformOrigin: "50% 100%", fontFamily: MONT }}>
      <div style={{ width: 200, height: 200, borderRadius: 100, border: "6px solid white", overflow: "hidden", boxShadow: "0 14px 40px rgba(0,0,0,0.45)" }}>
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
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [2, 6, TAP[2] + 12, TAP[2] + 20], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions (premium Montserrat style) — only where no graphic owns the bottom ──
type Cap = [number, number, string, string[]?];
const CAPS: Cap[] = [
  [69.0, 72.75, "Davriy sistemada qiynaladigan tanishlaringizga jo'natib qo'ying!", ["jo'natib"]],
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
    <div style={{ position: "absolute", top: CAP_TOP - 30, left: 80, right: 80, opacity: out }}>
      <div style={{ position: "absolute", inset: "-10px 30px", borderRadius: 120, background: "radial-gradient(ellipse at center, rgba(6,14,30,0.62) 0%, rgba(6,14,30,0.38) 45%, rgba(6,14,30,0) 72%)", filter: "blur(18px)" }} />
      <div style={{ position: "relative", padding: "30px 30px", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "2px 16px" }}>
        {words.map((w, i) => {
          const k = interpolate(f - A, [i * 3, 8 + i * 3], [0, 1], { ...clamp, easing: EASE });
          const isHi = hi.some((h) => w.replace(/[.,!?:;—]/g, "").includes(h.replace(/[.,!?:;—]/g, "")));
          return (
            <span key={i} style={{ display: "inline-block", fontFamily: MONT, fontWeight: 800, fontSize: 50, lineHeight: 1.3, color: isHi ? SKY : ICE, opacity: k, transform: `translateY(${(1 - k) * 22}px)`, filter: `blur(${(1 - k) * 6}px)`, textShadow: "0 3px 6px rgba(4,10,24,0.85), 0 8px 24px rgba(4,10,24,0.55)" }}>
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ── footage with gentle push + punch on each result ───────────────────────────
const PUNCH = SCENES.map((s) => s.resT);
const Plate: React.FC = () => {
  const f = useCurrentFrame();
  let z = 1 + 0.035 * (f / ELEKTRON41_DURATION);
  for (const t of PUNCH) z += interpolate(f - at(t), [0, 4, 30], [0, 0.03, 0], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "60% 35%" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Elektron41: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.42) 100%)" }} />
    <Panel />
    <Subscribe />
    <Captions />
    <Hook />
  </AbsoluteFill>
);
