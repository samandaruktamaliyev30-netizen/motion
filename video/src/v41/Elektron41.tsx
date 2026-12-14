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

const INFO: Record<string, { mass: string; name: string }> = {
  Al: { mass: "26,982", name: "Alyuminiy" },
  Sc: { mass: "44,956", name: "Skandiy" },
  Zn: { mass: "65,38", name: "Rux" },
};
const Q_LBL: Record<Blk, string> = { s: "pushti kataklar", p: "yashil kataklar", d: "ko'k kataklar", f: "" };

// board-style element tile: block colour, symbol, Z, atomic mass, name
const Tile: React.FC<{ el: string; w: number }> = ({ el, w }) => {
  const e = BY[el];
  const h = w * 0.82;
  const u = w / 460;
  return (
    <div style={{ position: "relative", width: w, height: h, borderRadius: 26 * u, background: `linear-gradient(160deg, ${COL[e.b]} 0%, ${COL[e.b]} 60%, rgba(0,0,0,0.12) 140%)`, boxShadow: `0 ${20 * u}px ${50 * u}px rgba(0,0,0,0.45), 0 0 ${40 * u}px ${COL[e.b]}66, inset 0 0 0 ${4 * u}px rgba(255,255,255,0.35)`, color: INK, fontFamily: MONT, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: h * 0.45, background: "linear-gradient(180deg, rgba(255,255,255,0.35), rgba(255,255,255,0))" }} />
      <div style={{ position: "absolute", right: 30 * u, top: 18 * u, fontWeight: 800, fontSize: 64 * u }}>{e.z}</div>
      <div style={{ position: "absolute", left: 34 * u, top: 6 * u, fontWeight: 900, fontSize: 190 * u, lineHeight: 1.05, letterSpacing: -4 * u }}>{e.s}</div>
      <div style={{ position: "absolute", left: 38 * u, top: 222 * u, fontWeight: 700, fontSize: 40 * u, opacity: 0.8 }}>{INFO[el].mass}</div>
      <div style={{ position: "absolute", left: 38 * u, bottom: 22 * u, fontWeight: 800, fontSize: 50 * u }}>{N(INFO[el].name)}</div>
    </div>
  );
};

const TOP_Y = 1130;
// intro: the four board colours
const Legend = () => {
  const f = useCurrentFrame();
  const A = at(PANEL_IN), B = at(7.5);
  if (f < A || f >= B) return null;
  const out = interpolate(f, [B - 8, B], [0, 1], clamp);
  const hk = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 150 } });
  return (
    <div style={{ position: "absolute", top: TOP_Y, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - out, transform: `translateY(${out * 40}px)` }}>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: ICE, textShadow: "0 3px 10px rgba(0,0,0,0.7)", opacity: hk, marginBottom: 22 }}>{N("Doskadagi ranglar:")}</div>
      <div style={{ display: "flex", gap: 22 }}>
        {LEGEND.map(([t, b]) => {
          const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 11, stiffness: 200 } });
          return (
            <div key={b} style={{ width: 190, height: 200, borderRadius: 24, background: COL[b], color: INK, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: `scale(${0.4 + 0.6 * k}) rotate(${(1 - k) * -10}deg)`, opacity: Math.min(1, k * 1.5), boxShadow: `0 16px 40px rgba(0,0,0,0.4), 0 0 30px ${COL[b]}55`, fontFamily: MONT }}>
              <div style={{ fontWeight: 900, fontSize: 110, lineHeight: 1 }}>{b}</div>
              <div style={{ fontWeight: 800, fontSize: 26 }}>{N("elementlar")}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// element tile pops in the middle when he names it, then docks left; counter on the right
const Stage = () => {
  const f = useCurrentFrame();
  const A = at(SCENES[0].a), B = at(PANEL_OUT);
  if (f < A || f >= B) return null;
  const sc = sceneAt(f);
  if (!sc) return null;
  const out = interpolate(f, [B - 9, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  // first scene that introduces this element (Zn is introduced once)
  const first = SCENES.find((s) => s.el === sc.el)!;
  const pop = spring({ frame: f - at(first.elT), fps: FPS, config: { damping: 11, stiffness: 150 } });
  if (f < at(first.elT)) return null;
  const dockT = Math.min(first.elT + 2.6, first.counts[0][0] - 0.6);
  const dock = interpolate(f, [at(dockT), at(dockT) + 14], [0, 1], { ...clamp, easing: EASE });
  const BIG = 460, SMALL = 250;
  const w = BIG + (SMALL - BIG) * dock;
  const x = (1080 - BIG) / 2 + (80 - (1080 - BIG) / 2) * dock;
  // counter
  const counted = sc.counts.filter(([t]) => f >= at(t));
  const n = counted.length;
  const lastT = n ? at(counted[n - 1][0]) : -99;
  const bump = 1 + 0.3 * Math.max(0, 1 - (f - lastT) / 7);
  const isP = sc.q === "p";
  let big = String(n);
  if (isP && f >= at(P_TWO)) big = f >= at(sc.resT) ? "12" : f >= at(P_SIX) ? "6 × 2" : "6";
  const qk = spring({ frame: f - Math.max(at(sc.a), at(dockT)) - 6, fps: FPS, config: { damping: 13, stiffness: 180 } });
  const hint = sc.pulse < 900 && f >= at(sc.pulse) && n === 0 ? interpolate(f - at(sc.pulse), [0, 8], [0, 1], clamp) : 0;
  const resK = f >= at(sc.resT) ? spring({ frame: f - at(sc.resT), fps: FPS, config: { damping: 13, stiffness: 170 } }) : 0;
  const sw = interpolate(f - at(sc.a), [0, 3, 10], [0, 0.5, 0], clamp);
  const prows = isP ? PROWS.filter((r) => f >= at(r.t)) : [];
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div style={{ position: "absolute", left: x, top: TOP_Y + (1 - pop) * 120, transform: `scale(${0.5 + 0.5 * pop}) rotate(${(1 - pop) * -8}deg)`, transformOrigin: "50% 50%", opacity: Math.min(1, pop * 1.5) }}>
        <Tile el={sc.el} w={w} />
      </div>
      {dock > 0.5 ? (
        <div style={{ position: "absolute", left: 360, right: 80, top: TOP_Y, height: SMALL * 0.82, borderRadius: 26, background: "rgba(10,18,32,0.82)", border: `3px solid ${COL[sc.q]}`, boxShadow: "0 18px 44px rgba(0,0,0,0.45)", padding: "18px 26px", fontFamily: MONT, color: ICE, opacity: qk, transform: `translateX(${(1 - qk) * 60}px)`, overflow: "hidden" }}>
          <div style={{ position: "absolute", inset: 0, background: "white", opacity: sw }} />
          <div style={{ fontWeight: 800, fontSize: 36 }}>
            <span style={{ color: COL[sc.q] }}>{sc.q}</span>-elektronlar
          </div>
          <div style={{ position: "absolute", right: 26, top: 14, fontFamily: BEBAS, fontSize: 130, lineHeight: 1, color: ICE, transform: `scale(${bump})`, transformOrigin: "100% 30%" }}>{big}</div>
          <div style={{ position: "absolute", left: 26, bottom: 18, right: 150, display: "flex", flexWrap: "wrap", gap: 6 }}>
            {hint > 0 ? (
              <span style={{ fontWeight: 800, fontSize: 28, color: COL[sc.q], opacity: hint }}>{N("= " + Q_LBL[sc.q])}</span>
            ) : prows.length ? (
              prows.map((r) => {
                const bad = !r.ok && f >= at(P_CROSS);
                const k = spring({ frame: f - at(r.t), fps: FPS, config: { damping: 12, stiffness: 220 } });
                return (
                  <span key={r.lbl} style={{ fontWeight: 900, fontSize: 26, padding: "4px 12px", borderRadius: 10, background: bad ? "rgba(255,59,78,0.22)" : COL.p, color: bad ? "#ff8a95" : INK, textDecoration: bad ? "line-through" : undefined, transform: `scale(${k})` }}>
                    {r.lbl} {bad ? "✕" : "✓"}
                  </span>
                );
              })
            ) : (
              counted.map(([t, sy], i) => {
                const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 11, stiffness: 240 } });
                return (
                  <span key={i} style={{ fontWeight: 900, fontSize: 22, minWidth: 40, textAlign: "center", padding: "4px 6px", borderRadius: 8, background: COL[BY[sy].b], color: INK, transform: `scale(${k})` }}>{sy}</span>
                );
              })
            )}
          </div>
        </div>
      ) : null}
      {resK > 0 ? (
        <div style={{ position: "absolute", left: 80, right: 80, top: TOP_Y + SMALL * 0.82 + 26, borderRadius: 26, background: "rgba(10,18,32,0.82)", padding: "18px 20px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 8, transform: `translateY(${(1 - resK) * 40}px) scale(${0.9 + 0.1 * resK})`, opacity: Math.min(1, resK * 1.5), boxShadow: "0 18px 44px rgba(0,0,0,0.45)" }}>
          <div style={{ fontFamily: MONT, fontWeight: 900, fontSize: 46, color: ICE }}>
            {sc.el} → <span style={{ color: COL[sc.q] }}>{N(sc.res)}</span>
          </div>
          {sc.el === "Zn" && sc.q === "p" ? (
            <div style={{ display: "flex", gap: 12, fontFamily: MONT, fontWeight: 900, fontSize: 32 }}>
              {(["s", "p", "d"] as Blk[]).map((b) => (
                <span key={b} style={{ background: COL[b], color: INK, borderRadius: 10, padding: "4px 16px" }}>{b} = {b === "s" ? 8 : b === "p" ? 12 : 10}</span>
              ))}
            </div>
          ) : (
            <Sup cfg={sc.cfg} hi={sc.q} k={interpolate(f - at(sc.resT), [4, 26], [0, 1], clamp)} />
          )}
        </div>
      ) : null}
    </AbsoluteFill>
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
    <Legend />
    <Stage />
    <Subscribe />
    <Captions />
    <Hook />
  </AbsoluteFill>
);
