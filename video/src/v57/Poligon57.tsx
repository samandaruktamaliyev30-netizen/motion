import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { Plane, Heart, Hand } from "../v40/Kanal40";
import { MAP_W, MAP_H, SITE, SHAPES, LAKES } from "../v54/map54";
import { WORLD, KAZ_RINGS } from "../v54/world54";
import { BEATS } from "./beats57";

/**
 * v54 — kadrlar/44 "Semipalatinsk poligoni" — dark documentary style.
 * Real Semipalatinsk footage (Wikimedia Commons, CC BY 3.0) for the site, the fused soil, the dosimeter
 * and Lake Chagan; the opening explosion is a US test (public domain) and is labelled as an illustration.
 * Map from Natural Earth (public domain). Speaker footage is not graded.
 */
const F = (p: string) => staticFile(`v54/${p}`); // reuses v54 plate + archival clips
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const POLIGON57_DURATION = 1758;
const CT = 1040; // card top (chin ≤ ~956)
const CAP_TOP = 1010;
const BG = "#07090f";
const RED = "#3aa8ff";
const GREY = "#9aa3b5";
const MONO: React.CSSProperties = { fontFamily: INTER, fontVariantNumeric: "tabular-nums", letterSpacing: 3, textTransform: "uppercase" };

const pop = (t: number, at: number) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: 14, stiffness: 170 } }));

// ── shared documentary pieces ─────────────────────────────────────────────────
const Vignette = () => (
  <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)" }} />
);
const Brackets: React.FC<{ o: number }> = ({ o }) => {
  const c = (st: React.CSSProperties) => <div style={{ position: "absolute", width: 60, height: 60, borderColor: "rgba(255,255,255,0.75)", borderStyle: "solid", borderWidth: 0, ...st }} />;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {c({ left: 50, top: 130, borderLeftWidth: 3, borderTopWidth: 3 })}
      {c({ right: 50, top: 130, borderRightWidth: 3, borderTopWidth: 3 })}
      {c({ left: 50, bottom: 70, borderLeftWidth: 3, borderBottomWidth: 3 })}
      {c({ right: 50, bottom: 70, borderRightWidth: 3, borderBottomWidth: 3 })}
    </AbsoluteFill>
  );
};
const Label: React.FC<{ t: number; kicker: string; title: string; sub?: string; top?: number }> = ({ t, kicker, title, sub, top = 175 }) => {
  const k = interpolate(t, [4, 16], [0, 1], { ...clamp, easing: EASE });
  const k2 = interpolate(t, [10, 24], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", left: 80, top, fontFamily: INTER, color: "white" }}>
      <div style={{ ...MONO, fontSize: 22, fontWeight: 700, color: RED, opacity: k, display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ width: 12, height: 12, borderRadius: 6, background: RED }} />
        {N(kicker)}
      </div>
      <div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.08, marginTop: 10, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`, textShadow: "0 4px 18px rgba(0,0,0,0.6)", maxWidth: 900 }}>{N(title)}</div>
      {sub && <div style={{ fontSize: 28, fontWeight: 500, color: "rgba(255,255,255,0.85)", marginTop: 10, opacity: k2, transform: `translateY(${(1 - k2) * 10}px)`, textShadow: "0 3px 12px rgba(0,0,0,0.7)", maxWidth: 900 }}>{N(sub)}</div>}
    </div>
  );
};
const Credit: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", right: 60, bottom: 90, fontFamily: INTER, fontSize: 18, fontWeight: 500, color: "rgba(255,255,255,0.6)", letterSpacing: 1 }}>{N(text)}</div>
);
const COMMONS = "Haqiqiy kadr · Semipalatinsk · Wikimedia Commons, CC BY 3.0";

/** full-screen B-roll with slow push and a fade from black */
type BP = { src: string; off?: number; push?: [number, number]; word?: string; mask?: "iris" | "wipe"; children?: (t: number) => React.ReactNode };
const Broll: React.FC<BP & { a: number; b: number }> = ({ a, b, ...p }) => (
  <Sequence from={s(a)} durationInFrames={s(b) - s(a)}>
    <BrollIn len={s(b) - s(a)} {...p} />
  </Sequence>
);
/** archival film grain (pre-generated noise frames) */
const Grain: React.FC<{ o?: number }> = ({ o = 0.09 }) => {
  const f = useCurrentFrame();
  return <Img src={F(`grain${Math.floor(f / 2) % 4}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity: o, mixBlendMode: "overlay" }} />;
};
/** big outlined kinetic word, letters rise one by one */
const KWord: React.FC<{ t: number; w: string; top?: number }> = ({ t, w, top = 1480 }) => {
  const L = N(w).split("");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", fontFamily: INTER, fontWeight: 900, fontSize: L.length > 8 ? 120 : 150, letterSpacing: 6 }}>
      {L.map((c, i) => {
        const p = interpolate(t, [8 + i * 2, 20 + i * 2], [0, 1], { ...clamp, easing: EASE });
        return (
          <span key={i} style={{ color: "transparent", WebkitTextStroke: "3px rgba(255,255,255,0.85)", opacity: p, transform: `translateY(${(1 - p) * 70}px)`, display: "inline-block", whiteSpace: "pre" }}>{c}</span>
        );
      })}
    </div>
  );
};
const BrollIn: React.FC<BP & { len: number }> = ({ len, src, off = 0, push = [1.02, 1.1], word, mask = "iris", children }) => {
  const t = useCurrentFrame();
  const z = interpolate(t, [0, len], push, clamp);
  const m = interpolate(t, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const clip = undefined;
  void mask;
  return (
    <AbsoluteFill style={{ clipPath: clip }}>
      <AbsoluteFill style={{ background: BG }}>
        <AbsoluteFill style={{ transform: `scale(${z + (1 - m) * 0.22}) rotate(${(1 - m) * -1.5}deg)` }}>
          <Video src={F(src)} muted trimBefore={s(off)} />
        </AbsoluteFill>
        <Grain />
        <Vignette />
        <Brackets o={interpolate(t, [4, 12], [0, 1], clamp)} />
        {word && <KWord t={t} w={word} />}
        {children?.(t)}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── chapter indicator (top right) ─────────────────────────────────────────────
const CHAPTERS: [number, string][] = [[3.151, "1949"], [10.349, "Poligon"], [18.731, "Sinovlar"], [24.141, "1991"], [37.33, "Oqibatlar"], [50.543, "Bugun"]];
const Chapter = () => {
  const f = useCurrentFrame();
  if (f < s(3.151) || f > s(56.557)) return null;
  let i = 0;
  CHAPTERS.forEach(([t], j) => {
    if (f >= s(t)) i = j;
  });
  const t = f - s(CHAPTERS[i][0]);
  const k = interpolate(t, [0, 12], [0, 1], { ...clamp, easing: EASE });
  const next = i + 1 < CHAPTERS.length ? s(CHAPTERS[i + 1][0]) : s(56.557);
  const prog = interpolate(f, [s(CHAPTERS[i][0]), next], [0, 1], clamp);
  return (
    <div style={{ position: "absolute", right: 130, top: 150, textAlign: "right", fontFamily: INTER, color: "white", textShadow: "0 2px 10px rgba(0,0,0,0.6)" }}>
      <div style={{ ...MONO, fontSize: 20, fontWeight: 700, color: "rgba(255,255,255,0.7)" }}>
        <span style={{ color: RED }}>{String(i + 1).padStart(2, "0")}</span> / 06
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, marginTop: 4, clipPath: `inset(0 0 0 ${(1 - k) * 100}%)` }}>{N(CHAPTERS[i][1])}</div>
      <div style={{ width: 150, height: 3, background: "rgba(255,255,255,0.25)", marginTop: 8, marginLeft: "auto" }}>
        <div style={{ width: `${prog * 100}%`, height: 3, background: RED }} />
      </div>
    </div>
  );
};

/** short film-flash on cuts */
const FLASHES = [3.151, 10.349, 20.542, 37.33, 42.741, 50.543, 56.557];
const Flash = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const c of FLASHES) {
    const d = f - s(c);
    if (d >= -1 && d < 7) o = Math.max(o, interpolate(d, [-1, 0, 6], [0, 0.35, 0], clamp));
  }
  return o > 0 ? <AbsoluteFill style={{ background: "linear-gradient(120deg, rgba(200,228,255,1), rgba(255,255,255,1) 50%, rgba(214,226,255,1))", opacity: o }} /> : null;
};

// ── A. opening explosion (illustration) ───────────────────────────────────────
const Boom = () => {
  const f = useCurrentFrame();
  if (f >= s(3.151)) return null;
  const shake = f > 3 && f < 24 ? (1 - (f - 3) / 21) * 14 : 0;
  const dx = Math.sin(f * 2.1) * shake, dy = Math.cos(f * 2.9) * shake;
  const flash = interpolate(f, [3, 5, 14], [0, 0.9, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence from={4} layout="none">
        <AbsoluteFill style={{ transform: `translate(${dx}px,${dy}px) scale(${interpolate(f, [4, 88], [1.12, 1.02], clamp)})` }}>
          <Video src={F("boom.mp4")} muted />
        </AbsoluteFill>
      </Sequence>
      {/* beat insert: tank salvo on beat 4 */}
      <Sequence from={s(1.943)} durationInFrames={9} layout="none">
        <AbsoluteFill style={{ transform: "scale(1.15)" }}>
          <Video src={F("tank.mp4")} muted trimBefore={s(1.0)} />
        </AbsoluteFill>
      </Sequence>
      <Vignette />
      <AbsoluteFill style={{ background: "white", opacity: flash }} />
      <div style={{ position: "absolute", left: 80, top: 180, ...MONO, fontSize: 20, fontWeight: 700, color: "rgba(255,255,255,0.8)", opacity: interpolate(f, [12, 20], [0, 1], clamp) }}>
        {N("Illyustratsiya · AQSh yadro sinovi, Nevada, 1953")}
      </div>
    </AbsoluteFill>
  );
};

// ── 3D globe intro (orthographic projection of Natural Earth 1:110m) ──────────
const D2R = Math.PI / 180;
const ringPath = (ring: number[][], l0: number, p0: number, R: number, cx: number, cy: number) => {
  const sp0 = Math.sin(p0), cp0 = Math.cos(p0);
  let d = "";
  let pen = false;
  for (const [lo, la] of ring) {
    const l = lo * D2R - l0, ph = la * D2R;
    const cosc = sp0 * Math.sin(ph) + cp0 * Math.cos(ph) * Math.cos(l);
    if (cosc < 0) {
      pen = false;
      continue;
    }
    const x = cx + R * Math.cos(ph) * Math.sin(l);
    const y = cy - R * (cp0 * Math.sin(ph) - sp0 * Math.cos(ph) * Math.cos(l));
    d += `${pen ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
    pen = true;
  }
  return d;
};
const Globe: React.FC<{ t: number; end: number }> = ({ t, end }) => {
  const k = interpolate(t, [0, end], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const l0 = (-50 + k * 128) * D2R, p0 = (8 + k * 40) * D2R;
  const R = 330 + Math.pow(k, 2.2) * 1250;
  const cx = 540, cy = 400;
  const grat: string[] = [];
  for (let lo = -180; lo < 180; lo += 20) grat.push(ringPath(Array.from({ length: 37 }, (_, i) => [lo, -90 + i * 5]), l0, p0, R, cx, cy));
  for (let la = -60; la <= 60; la += 20) grat.push(ringPath(Array.from({ length: 73 }, (_, i) => [-180 + i * 5, la]), l0, p0, R, cx, cy));
  return (
    <svg width={MAP_W} height={MAP_H} style={{ position: "absolute", inset: 0 }}>
      <circle cx={cx} cy={cy} r={R + 10} fill="none" stroke="rgba(120,150,255,0.18)" strokeWidth={18} />
      <circle cx={cx} cy={cy} r={R} fill="#0b1020" stroke="rgba(255,255,255,0.25)" strokeWidth={2} />
      {grat.map((d, i) => <path key={`g${i}`} d={d} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={1} />)}
      {WORLD.map((ring, i) => <path key={i} d={ringPath(ring, l0, p0, R, cx, cy)} fill="none" stroke="rgba(190,198,220,0.55)" strokeWidth={1.4} strokeLinejoin="round" />)}
      {KAZ_RINGS.map((ring, i) => <path key={`k${i}`} d={ringPath(ring, l0, p0, R, cx, cy) + "Z"} fill="rgba(58,168,255,0.35)" stroke="#9fd6ff" strokeWidth={2.5} strokeLinejoin="round" />)}
    </svg>
  );
};

// ── B. map: Kazakhstan → Semipalatinsk, 29 avgust 1949 ────────────────────────
const LABELS: [string, number, number, number][] = [
  ["Qozog'iston", 470, 300, 30],
  ["O'zbekiston", 360, 560, 22],
  ["Rossiya", 330, 80, 22],
  ["Xitoy", 900, 650, 22],
];
const PADX = 700, PADY = 500, OY = MAP_H * 0.55;
const MapScene = () => {
  const f = useCurrentFrame();
  const A = s(3.151), B = s(10.349);
  if (f < A || f >= B) return null;
  const t = f - A;
  const r = (x: number) => s(x) - A;
  const z = interpolate(t, [r(5.4), r(9.0)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const flatO = interpolate(t, [r(4.9), r(5.4)], [0, 1], clamp);
  const sc = 1 + z * 1.9;
  const tilt = 52 * interpolate(t, [r(5.2), r(8.4)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const lift = interpolate(t, [r(5.3), r(6.3)], [0, 1], { ...clamp, easing: EASE });
  const cx = SITE.x + (540 - SITE.x) * z, cy = SITE.y + (380 - SITE.y) * z;
  const kz = interpolate(t, [r(3.0), r(3.8)], [0, 1], clamp);
  const mk = pop(t, r(5.5));
  const pulse = (t % 36) / 36;
  const coord = "50°07′ N · 78°43′ E";
  const nC = Math.floor(interpolate(t, [r(5.6), r(6.8)], [0, coord.length], clamp));
  const yr = pop(t, r(3.48));
  const dt = interpolate(t, [r(4.86), r(5.4)], [0, 1], { ...clamp, easing: EASE });
  const rds = interpolate(t, [r(6.2), r(6.8)], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [B - 6, B], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: BG, opacity: interpolate(t, [0, 6], [0, 1], clamp) * out }}>
      <div style={{ position: "absolute", left: 0, top: 260, width: MAP_W, height: MAP_H + 200, overflow: "hidden", perspective: 1500, perspectiveOrigin: "50% 20%" }}>
        {flatO < 1 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: MAP_W, height: MAP_H, opacity: 1 - flatO }}>
            <Globe t={t} end={r(5.3)} />
          </div>
        )}
        <div style={{ position: "absolute", left: -PADX, top: 60 - PADY, width: MAP_W + 2 * PADX, height: MAP_H + 2 * PADY, opacity: flatO, transform: `rotateX(${tilt}deg)`, transformOrigin: `50% ${PADY + OY}px` }}>
          <svg width={MAP_W + 2 * PADX} height={MAP_H + 2 * PADY} viewBox={`${-PADX} ${-PADY} ${MAP_W + 2 * PADX} ${MAP_H + 2 * PADY}`} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <radialGradient id="sea57" cx="50%" cy="45%" r="70%">
                <stop offset="0%" stopColor="#14202e" />
                <stop offset="100%" stopColor="#070b12" />
              </radialGradient>
              <linearGradient id="kz57" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#77724f" />
                <stop offset="50%" stopColor="#626845" />
                <stop offset="100%" stopColor="#4e5a3a" />
              </linearGradient>
            </defs>
            <rect x={-PADX} y={-PADY} width={MAP_W + 2 * PADX} height={MAP_H + 2 * PADY} fill="url(#sea57)" />
            <g transform={`translate(${cx - SITE.x * sc} ${cy - SITE.y * sc}) scale(${sc})`}>
              {Object.entries(SHAPES).filter(([k]) => k !== "KAZ").map(([k, d]) => (
                <path key={k} d={d} fill="#2c3125" stroke="rgba(210,200,170,0.3)" strokeWidth={1.1} vectorEffect="non-scaling-stroke" />
              ))}
              {/* extruded Kazakhstan */}
              {Array.from({ length: 9 }, (_, i) => (
                <path key={`x${i}`} d={SHAPES.KAZ} transform={`translate(0 ${(9 - i) * 1.6 * lift / sc})`} fill={i === 0 ? "rgba(0,0,0,0.45)" : "#3a3322"} />
              ))}
              <path d={SHAPES.KAZ} fill="url(#kz57)" stroke={`rgba(150,210,255,${0.4 + 0.6 * kz})`} strokeWidth={2.6} vectorEffect="non-scaling-stroke" />
              <path d={SHAPES.KAZ} fill={`rgba(58,168,255,${0.07 * kz})`} />
              <path d={LAKES} fill="#1f3c58" stroke="rgba(140,180,220,0.35)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              {LABELS.map(([n, x, y, fs]) => (
                <text key={n} x={x} y={y} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={fs / sc} letterSpacing={4 / sc} fill={n === "Qozog'iston" ? "rgba(255,255,255,0.92)" : "rgba(220,214,190,0.5)"} opacity={n === "Qozog'iston" ? kz : 1 - z * 0.7}>
                  {N(n).toUpperCase()}
                </text>
              ))}
              {mk > 0 && (
                <g transform={`translate(${SITE.x} ${SITE.y}) scale(${1 / sc})`}>
                  {[0, 0.5].map((o) => {
                    const p = (pulse + o) % 1;
                    return <ellipse key={o} rx={14 + p * 70} ry={14 + p * 70} fill="none" stroke={RED} strokeWidth={3} opacity={(1 - p) * 0.8 * Math.min(mk, 1)} />;
                  })}
                  <circle r={13 * mk} fill={RED} />
                  <circle r={5 * mk} fill="white" />
                </g>
              )}
            </g>
          </svg>
          <Img src={F("grain1.png")} style={{ position: "absolute", inset: 0, width: MAP_W + 2 * PADX, height: MAP_H + 2 * PADY, opacity: 0.22, mixBlendMode: "overlay" }} />
        </div>
        {/* horizon haze */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 260 + 220 * (tilt / 52), background: `linear-gradient(180deg, ${BG} 35%, rgba(7,9,15,0))` }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 120, background: `linear-gradient(0deg, ${BG}, rgba(7,9,15,0))` }} />
        {mk > 0 && (() => {
          const th = (tilt * Math.PI) / 180, Dp = 1500, HC = MAP_H + 200;
          const yl = cy - OY;
          const Y = 60 + OY + yl * Math.cos(th), Zz = yl * Math.sin(th);
          const k = Dp / (Dp - Zz), px = 540, py = 0.2 * HC;
          const X = px + (cx - px) * k, Ys = py + (Y - py) * k;
          const bh = 330 * Math.min(1, interpolate(t, [r(5.8), r(6.6)], [0, 1], { ...clamp, easing: EASE }));
          return (
            <>
              <div style={{ position: "absolute", left: X - 4, top: Ys - bh, width: 8, height: bh, borderRadius: 4, background: `linear-gradient(0deg, ${RED}, rgba(58,168,255,0))`, boxShadow: `0 0 26px rgba(58,168,255,0.8)` }} />
              <div style={{ position: "absolute", left: X - 70, top: Ys - 22, width: 140, height: 44, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(58,168,255,0.55), rgba(58,168,255,0) 70%)" }} />
              <div style={{ position: "absolute", left: X + 26, top: Ys - bh - 10, opacity: z, fontFamily: INTER, color: "white", textShadow: "0 3px 12px rgba(0,0,0,0.8)" }}>
                <div style={{ fontSize: 32, fontWeight: 800, letterSpacing: 1 }}>{N("SEMIPALATINSK")}</div>
                <div style={{ ...MONO, fontSize: 20, fontWeight: 600, color: GREY }}>{N("yadro sinov poligoni")}</div>
              </div>
            </>
          );
        })()}
      </div>
      <div style={{ position: "absolute", left: 80, top: 190, ...MONO, fontSize: 22, fontWeight: 700, color: GREY }}>{coord.slice(0, nC)}</div>
      {/* date typography */}
      <div style={{ position: "absolute", left: 80, top: 1180, fontFamily: INTER, color: "white" }}>
        <div style={{ ...MONO, fontSize: 24, fontWeight: 700, color: RED, opacity: dt }}>{N("SSSR · birinchi atom bombasi sinovi")}</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 26, marginTop: 8 }}>
          <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1, clipPath: `inset(-10% ${(1 - dt) * 100}% -10% 0)` }}>{N("29 AVGUST")}</div>
        </div>
        <div style={{ fontSize: 210, fontWeight: 900, lineHeight: 0.95, letterSpacing: -4, transform: `translateY(${(1 - Math.min(yr, 1)) * 60}px)`, opacity: Math.min(1, yr * 1.5) }}>1949</div>
        <div style={{ marginTop: 14, display: "inline-flex", alignItems: "center", gap: 14, border: "2px solid rgba(255,255,255,0.5)", borderRadius: 10, padding: "8px 18px", fontSize: 30, fontWeight: 700, opacity: rds, transform: `translateX(${(1 - rds) * -30}px)` }}>
          RDS-1 <span style={{ color: GREY, fontWeight: 500 }}>{N("· 22 kiloton")}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── glass card over the speaker (below the chin) ──────────────────────────────
const Card: React.FC<{ a: number; b: number; h: number; children: (t: number) => React.ReactNode }> = ({ a, b, h, children }) => {
  const f = useCurrentFrame();
  if (f < s(a) || f >= s(b)) return null;
  const t = f - s(a);
  const inP = spring({ frame: t, fps: FPS, config: { damping: 18, stiffness: 140 } });
  const out = interpolate(f, [s(b) - 8, s(b)], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: CT, height: h, borderRadius: 26, background: "rgba(7,9,15,0.86)", border: "1px solid rgba(255,255,255,0.14)", boxShadow: "0 24px 60px rgba(0,0,0,0.5)", overflow: "hidden", opacity: Math.min(1, inP * 1.4) * out, transform: `translateY(${(1 - inP) * 60}px)`, fontFamily: INTER, color: "white" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 6, background: RED }} />
      {children(t)}
    </div>
  );
};

// ── C. what is a polygon ─────────────────────────────────────────────────────
const PolygonCard = () => (
  <Card a={13.948} b={18.731} h={330}>
    {(t) => {
      const k = interpolate(t, [6, 20], [0, 1], { ...clamp, easing: EASE });
      const r = (x: number) => s(x) - s(13.948);
      return (
        <div style={{ padding: "40px 54px" }}>
          <div style={{ ...MONO, fontSize: 22, fontWeight: 700, color: RED }}>{N("Atama")}</div>
          <div style={{ fontSize: 76, fontWeight: 900, marginTop: 6, clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` }}>{N("POLIGON")}</div>
          <div style={{ fontSize: 36, fontWeight: 500, lineHeight: 1.3, color: "rgba(255,255,255,0.9)", marginTop: 10, opacity: interpolate(t, [r(14.9), r(15.4)], [0, 1], clamp) }}>
            {N("— yadro qurollari ")}<b style={{ color: "white" }}>{N("sinovi")}</b>{N(" o'tkaziladigan maxsus hudud")}
          </div>
          <div style={{ ...MONO, fontSize: 22, fontWeight: 600, color: GREY, marginTop: 18, opacity: interpolate(t, [r(16.7), r(17.2)], [0, 1], clamp) }}>
            {N("Semipalatinsk · ≈ 18 500 km²")}
          </div>
        </div>
      );
    }}
  </Card>
);

// ── D. mechanical counter 456 ────────────────────────────────────────────────
const Digit: React.FC<{ d: number; t: number; at: number; spins: number }> = ({ d, t, at, spins }) => {
  const p = interpolate(t, [at, at + 34], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const v = p * (spins * 10 + d);
  const H = 170;
  return (
    <div style={{ position: "relative", width: 118, height: H, overflow: "hidden", borderRadius: 14, background: "linear-gradient(180deg,#141927,#0b0e17 50%,#141927)", border: "1px solid rgba(255,255,255,0.15)" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: -(v % 10) * H, transform: `translateY(0)` }}>
        {Array.from({ length: 11 }, (_, i) => (
          <div key={i} style={{ height: H, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 140, fontWeight: 900, fontVariantNumeric: "tabular-nums" }}>{i % 10}</div>
        ))}
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: H / 2 - 1, height: 2, background: "rgba(0,0,0,0.6)" }} />
    </div>
  );
};
const CounterCard = () => (
  <Card a={18.731} b={20.542} h={640}>
    {(t) => (
      <div style={{ padding: "36px 54px" }}>
        <div style={{ ...MONO, fontSize: 22, fontWeight: 700, color: RED }}>{N("Rasmiy hisob · 1949–1989")}</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 20 }}>
          <Digit d={4} t={t} at={4} spins={1} />
          <Digit d={5} t={t} at={7} spins={2} />
          <Digit d={6} t={t} at={10} spins={3} />
          <div style={{ marginLeft: 20, fontSize: 40, fontWeight: 800, lineHeight: 1.15 }}>
            {N("ta yadro")}<br />{N("sinovi")}
          </div>
        </div>
        <div style={{ position: "relative", height: 12 * 19, marginTop: 26 }}>
          {Array.from({ length: 456 }, (_, i) => {
            const at = 4 + i * 0.085;
            const p = interpolate(t, [at, at + 4], [0, 1], clamp);
            const hot = i === 0;
            return <div key={i} style={{ position: "absolute", left: (i % 38) * 22.8, top: Math.floor(i / 38) * 19, width: 12, height: 12, borderRadius: 6, background: hot ? RED : "rgba(255,255,255,0.85)", opacity: p, transform: `scale(${0.4 + 0.6 * p})`, boxShadow: hot ? `0 0 10px ${RED}` : undefined }} />;
          })}
        </div>
        <div style={{ fontSize: 24, fontWeight: 500, color: GREY, marginTop: 18, opacity: interpolate(t, [30, 40], [0, 1], clamp) }}>
          {N("Har bir nuqta — bitta sinov · ko'pincha «500 ga yaqin» deyiladi")}
        </div>
      </div>
    )}
  </Card>
);

// ── F. closure 1991: decree + timeline ───────────────────────────────────────
const ClosureCard = () => (
  <Card a={24.141} b={37.33} h={640}>
    {(t) => {
      const r = (x: number) => s(x) - s(24.141);
      const yr = pop(t, r(25.58));
      const day = interpolate(t, [r(27.2), r(27.8)], [0, 1], { ...clamp, easing: EASE });
      const doc = pop(t, r(29.0));
      const docOut = interpolate(t, [r(30.4), r(30.9)], [1, 0], clamp);
      const tl = interpolate(t, [r(30.6), r(31.0)], [0, 1], clamp);
      const prog = interpolate(t, [r(30.7), r(34.42)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
      const year = Math.round(1949 + prog * 42);
      const stamp = pop(t, r(29.9));
      return (
        <>
          <div style={{ position: "absolute", left: 54, top: 36 }}>
            <div style={{ ...MONO, fontSize: 22, fontWeight: 700, color: RED }}>{N("Poligon yopildi")}</div>
            <div style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 6 }}>
              <div style={{ fontSize: 72, fontWeight: 900, clipPath: `inset(-10% ${(1 - day) * 100}% -10% 0)` }}>{N("29 AVGUST")}</div>
              <div style={{ fontSize: 72, fontWeight: 900, color: RED, transform: `scale(${yr})`, transformOrigin: "left bottom" }}>1991</div>
            </div>
          </div>
          {/* decree */}
          {doc > 0 && docOut > 0 && (
            <div style={{ position: "absolute", left: 120, top: 190, width: 740, height: 390, background: "#efe9dc", borderRadius: 6, transform: `rotate(-2deg) translateY(${(1 - Math.min(doc, 1)) * 80}px)`, opacity: Math.min(1, doc) * docOut, boxShadow: "0 18px 40px rgba(0,0,0,0.5)", color: "#2a2620", padding: "34px 44px", fontFamily: INTER }}>
              <svg width={740} height={390} style={{ position: "absolute", left: 0, top: 0 }}>
                {Array.from({ length: 9 }, (_, i) => <line key={i} x1={44} x2={696} y1={190 + i * 22} y2={190 + i * 22} stroke="rgba(60,50,40,0.18)" strokeWidth={2} />)}
              </svg>
              <div style={{ position: "relative", textAlign: "center", fontSize: 40, fontWeight: 900, letterSpacing: 8 }}>{N("FARMON")}</div>
              <div style={{ position: "relative", textAlign: "center", fontSize: 22, fontWeight: 600, marginTop: 6 }}>{N("Qozog'iston SSR Prezidenti · № 409")}</div>
              <div style={{ position: "relative", textAlign: "center", fontSize: 26, fontWeight: 700, marginTop: 18, lineHeight: 1.25 }}>
                {N("«Semipalatinsk yadro sinov poligonini yopish to'g'risida»")}
              </div>
              <div style={{ position: "absolute", right: 60, bottom: 40, width: 150, height: 150, borderRadius: 75, border: `5px solid rgba(190,50,45,0.75)`, color: "rgba(190,50,45,0.85)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 22, fontWeight: 900, transform: `rotate(-14deg) scale(${1.6 - 0.6 * Math.min(stamp, 1)})`, opacity: Math.min(1, stamp * 2) }}>
                29.08<br />1991
              </div>
            </div>
          )}
          {/* timeline */}
          <div style={{ position: "absolute", left: 70, right: 70, top: 260, opacity: tl }}>
            <div style={{ position: "relative", height: 200 }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 96, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.15)" }} />
              <div style={{ position: "absolute", left: 0, top: 96, height: 6, borderRadius: 3, width: `${prog * 100}%`, background: `linear-gradient(90deg, ${RED}, #9fd6ff)` }} />
              {[
                [0, "1949", "ochildi"],
                [1, "1991", "yopildi"],
              ].map(([p, y, l]) => (
                <div key={y as string} style={{ position: "absolute", left: `${(p as number) * 100}%`, top: 0, transform: "translateX(-50%)", textAlign: "center", opacity: (p as number) === 0 || prog > 0.98 ? 1 : 0.35 }}>
                  <div style={{ fontSize: 46, fontWeight: 900 }}>{y}</div>
                  <div style={{ width: 26, height: 26, borderRadius: 13, background: (p as number) === 0 || prog > 0.98 ? RED : "#333a4a", margin: "20px auto 0", border: "4px solid white" }} />
                  <div style={{ ...MONO, fontSize: 20, fontWeight: 700, color: GREY, marginTop: 14 }}>{N(l as string)}</div>
                </div>
              ))}
              <div style={{ position: "absolute", left: `${prog * 100}%`, top: 128, transform: "translateX(-50%)", opacity: prog > 0.02 && prog < 0.97 ? 1 : 0, ...MONO, fontSize: 26, fontWeight: 800 }}>{year}</div>
            </div>
            <div style={{ fontSize: 28, fontWeight: 500, color: "rgba(255,255,255,0.85)", marginTop: 40, opacity: interpolate(t, [r(29.1), r(29.6)], [0, 1], clamp) }}>
              {N("Qozog'iston Prezidenti farmoni bilan yopilgan")}
            </div>
          </div>
        </>
      );
    }}
  </Card>
);

// ── H. dosimeter HUD ──────────────────────────────────────────────────────────
const DoseHud: React.FC<{ t: number }> = ({ t }) => {
  const lvl = 0.35 + 0.45 * interpolate(t, [0, 40], [0, 1], clamp) + Math.sin(t * 0.9) * 0.05 + Math.sin(t * 2.3) * 0.04;
  return (
    <div style={{ position: "absolute", left: 80, top: 430, width: 360, fontFamily: INTER, color: "white", opacity: interpolate(t, [8, 16], [0, 1], clamp) }}>
      <div style={{ ...MONO, fontSize: 20, fontWeight: 700, color: GREY }}>{N("Gamma-fon")}</div>
      <div style={{ display: "flex", gap: 6, marginTop: 10 }}>
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} style={{ width: 16, height: 40, borderRadius: 3, background: i / 16 < lvl ? (i > 11 ? RED : "#f0f2f7") : "rgba(255,255,255,0.15)" }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        {Array.from({ length: 22 }, (_, i) => {
          const on = (Math.sin(i * 12.9898 + Math.floor(t / 2) * 78.233) * 43758.5453) % 1;
          return <div key={i} style={{ width: 6, height: 6, borderRadius: 3, background: Math.abs(on) > 0.6 ? "white" : "rgba(255,255,255,0.15)" }} />;
        })}
      </div>
    </div>
  );
};

// ── I. science: soil contamination + half-lives ───────────────────────────────
const ISO: [string, string, string][] = [
  ["Cs-137", "≈ 30 yil", "β, γ"],
  ["Sr-90", "≈ 29 yil", "β"],
  ["Pu-239", "≈ 24 100 yil", "α"],
];
const Soil = () => {
  const f = useCurrentFrame();
  const A = s(45.132), B = s(48.128);
  if (f < A || f >= B) return null;
  const t = f - A;
  const r = (x: number) => s(x) - A;
  const out = interpolate(f, [B - 6, B], [1, 0], clamp);
  const GROUND = 820;
  const parts = Array.from({ length: 46 }, (_, i) => {
    const x = 80 + ((i * 197) % 920);
    const depth = 30 + ((i * 89) % 260);
    const start = (i % 12) * 2;
    const p = interpolate(t, [start, start + 40], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
    return { x, y: 300 + p * (GROUND - 300 + depth), o: Math.min(1, (t - start) / 6), r: 5 + (i % 3) * 2 };
  });
  const tags = [
    [r(44.96), "Radiatsiya"],
    [r(45.62), "Tabiat"],
    [r(46.78), "Atmosfera"],
  ] as const;
  return (
    <AbsoluteFill style={{ background: BG, opacity: interpolate(t, [0, 5], [0, 1], clamp) * out, fontFamily: INTER, color: "white" }}>
      <div style={{ position: "absolute", left: 80, top: 170, ...MONO, fontSize: 20, fontWeight: 700, color: GREY, border: "1px solid rgba(255,255,255,0.3)", borderRadius: 8, padding: "6px 12px" }}>{N("Ilmiy animatsiya")}</div>
      <div style={{ position: "absolute", left: 80, top: 230, display: "flex", gap: 14 }}>
        {tags.map(([at, n]) => {
          const p = pop(t, at);
          return <div key={n} style={{ fontSize: 34, fontWeight: 800, padding: "8px 20px", borderRadius: 12, background: "rgba(58,168,255,0.16)", border: `2px solid ${RED}`, transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>{N(n)}</div>;
        })}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={GROUND} width={1080} height={110} fill="#3a2f26" />
        <rect x={0} y={GROUND + 110} width={1080} height={160} fill="#2b231d" />
        <rect x={0} y={GROUND + 270} width={1080} height={200} fill="#1d1814" />
        <line x1={0} x2={1080} y1={GROUND} y2={GROUND} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
        {parts.map((p, i) => (
          <g key={i} opacity={Math.max(0, p.o)}>
            <circle cx={p.x} cy={p.y} r={p.r * 2.4} fill="rgba(58,168,255,0.18)" />
            <circle cx={p.x} cy={p.y} r={p.r} fill={RED} />
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: 80, top: GROUND - 50, ...MONO, fontSize: 18, fontWeight: 700, color: GREY }}>{N("Tuproq kesimi")}</div>
      {/* isotope chips */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 1380, display: "flex", gap: 14 }}>
        {ISO.map(([n, hl, ray], i) => {
          const p = pop(t, r(45.9) + i * 6);
          return (
            <div key={n} style={{ flex: 1, borderRadius: 16, background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.2)", padding: "16px 18px", transform: `translateY(${(1 - Math.min(p, 1)) * 30}px)`, opacity: Math.min(1, p) }}>
              <div style={{ fontSize: 36, fontWeight: 900 }}>{n}</div>
              <div style={{ fontSize: 22, fontWeight: 500, color: GREY, marginTop: 4 }}>{N("yarim yemirilish")}</div>
              <div style={{ fontSize: 30, fontWeight: 800, color: i === 2 ? RED : "white" }}>{N(hl)}</div>
              <div style={{ ...MONO, fontSize: 18, fontWeight: 700, color: GREY, marginTop: 4 }}>{ray}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ── J. still today: Cs-137 decay curve ───────────────────────────────────────
const DecayCard = () => (
  <Card a={48.128} b={50.543} h={420}>
    {(t) => {
      const W = 600, H = 220;
      const p = interpolate(t, [4, 40], [0, 1], { ...clamp, easing: EASE });
      const pts = Array.from({ length: 61 }, (_, i) => {
        const yrs = i;
        return [(i / 60) * W, H - Math.pow(0.5, yrs / 30.1) * H * 0.92] as const;
      });
      const nowX = (35 / 60) * W, nowY = H - Math.pow(0.5, 35 / 30.1) * H * 0.92;
      return (
        <div style={{ padding: "34px 54px" }}>
          <div style={{ ...MONO, fontSize: 22, fontWeight: 700, color: RED }}>{N("Ta'sir hali ham bor")}</div>
          <div style={{ display: "flex", gap: 30, marginTop: 20, alignItems: "flex-end" }}>
            <svg width={W} height={H + 40} style={{ overflow: "visible" }}>
              <line x1={0} y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
              <polyline points={pts.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#9fd6ff" strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
              <circle cx={nowX} cy={nowY} r={10 * (p > 0.6 ? 1 : 0)} fill="white" />
              <text x={0} y={H + 32} fontFamily={INTER} fontWeight={700} fontSize={22} fill={GREY}>1991</text>
              <text x={nowX} y={H + 32} textAnchor="middle" fontFamily={INTER} fontWeight={700} fontSize={22} fill="white" opacity={p > 0.6 ? 1 : 0}>{N("bugun")}</text>
            </svg>
            <div style={{ opacity: interpolate(t, [24, 34], [0, 1], clamp) }}>
              <div style={{ fontSize: 30, fontWeight: 800 }}>Cs-137</div>
              <div style={{ fontSize: 64, fontWeight: 900, color: "#9fd6ff", lineHeight: 1 }}>≈45%</div>
              <div style={{ fontSize: 22, fontWeight: 500, color: GREY }}>{N("hali qolgan")}</div>
            </div>
          </div>
        </div>
      );
    }}
  </Card>
);

// ── end slate ─────────────────────────────────────────────────────────────────
const EndSlate = () => {
  const f = useCurrentFrame();
  const A = s(56.557);
  if (f < A) return null;
  const t = f - A;
  const k = interpolate(t, [2, 16], [0, 1], { ...clamp, easing: EASE });
  const line = interpolate(t, [8, 26], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill style={{ background: BG, fontFamily: INTER, color: "white", alignItems: "center", justifyContent: "center" }}>
      <Grain o={0.07} />
      <div style={{ textAlign: "center", marginTop: -260 }}>
        <div style={{ ...MONO, fontSize: 24, fontWeight: 700, color: RED, opacity: k }}>{N("Yadro sinov poligoni")}</div>
        <div style={{ fontSize: 92, fontWeight: 900, letterSpacing: 6, marginTop: 10, clipPath: `inset(0 ${(1 - k) * 50}% 0 ${(1 - k) * 50}%)` }}>SEMIPALATINSK</div>
        <div style={{ width: 520 * line, height: 3, background: RED, margin: "18px auto" }} />
        <div style={{ fontSize: 56, fontWeight: 800, color: "rgba(255,255,255,0.9)", opacity: line, letterSpacing: 4 }}>1949 — 1991</div>
      </div>
    </AbsoluteFill>
  );
};

// ── subscribe (last 5 s, clean) ──────────────────────────────────────────────
const SubIcon = () => {
  const f = useCurrentFrame();
  const A = POLIGON57_DURATION - 5 * FPS + 6;
  if (f < A) return null;
  const t = f - A;
  const inP = spring({ frame: t, fps: FPS, config: { damping: 16, stiffness: 160 } });
  const PX = [-110, 0, 140], TAP = [14, 24, 36];
  const cx = interpolate(t, [1, TAP[0], TAP[0] + 2, TAP[1], TAP[1] + 2, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [1, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 6 ? 1 - Math.sin((d / 6) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const out = interpolate(f, [POLIGON57_DURATION - 14, POLIGON57_DURATION - 2], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 1250, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * inP})`, opacity: Math.min(1, inP * 1.6) * out, fontFamily: INTER }}>
      <div style={{ position: "relative", background: "rgba(10,12,20,0.88)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14 }}>
        <div style={{ transform: `scale(${press(0)})`, filter: "invert(1)" }}><Plane s={50} /></div>
        <div style={{ transform: `scale(${press(1)})` }}><Heart s={54} col={liked ? "#e8304a" : "rgba(255,255,255,0.7)"} /></div>
        <div style={{ fontWeight: 700, fontSize: 30, color: subbed ? "rgba(255,255,255,0.7)" : BG, padding: "13px 24px", borderRadius: 14, minWidth: 240, textAlign: "center", background: subbed ? "rgba(255,255,255,0.15)" : "white", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 3, TAP[2] + 6, TAP[2] + 10], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions (only where no card / animation) ────────────────────────────────
const CH: [number, number, string][] = [
  [0.0, 2.6, "Akmal aka, Qozog'istonda atom bombasi portlaganmi?"],
  [10.4, 13.8, "Qozog'iston hududida Semipalatinsk degan poligon bo'lgan."],
  [20.542, 24.3, "SSSRning birinchi atom bombasi aynan shu yerda portlatilgan."],
  [37.33, 40.1, "O'sha yerdagi atom bombasi sinovlari to'xtatilgan."],
  [40.18, 42.55, "Hozirgi kunda uning natijalari ko'rinib kelyapti:"],
  [42.741, 44.88, "aholi orasida kasalliklar paydo bo'lishi,"],
  [50.74, 53.32, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang."],
  [53.36, 56.0, "Savollaringiz bo'lsa, yozib qoldiring — javob beramiz."],
];
const HIDE: [number, number][] = [[13.948, 20.542], [24.141, 37.33], [45.132, 50.543]].map(([a, b]) => [s(a), s(b)] as [number, number]);
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

const DOWN = BEATS.filter((_, i) => i % 8 === 0);
const Speaker = () => {
  const f = useCurrentFrame();
  let z = 1;
  DOWN.forEach((d, i) => {
    const v = i % 2 ? 1.1 : 1.0;
    const prev = i % 2 ? 1.0 : 1.1;
    if (f >= s(d)) z = interpolate(f, [s(d), s(d) + 4], [i ? prev : 1, v], { ...clamp, easing: EASE });
  });
  // half-phrase micro punch (beat 4 of every phrase)
  BEATS.forEach((b, i) => {
    if (i % 8 === 4 && f >= s(b) && f < s(b) + 8) z += interpolate(f - s(b), [0, 2, 8], [0, 0.025, 0], clamp);
  });
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 560px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

/** beat engine: pump on every beat, slam + shake + cold flash on phrase downbeats */
const beatAmt = (f: number) => {
  let pump = 0, slam = 0;
  BEATS.forEach((b, i) => {
    const d = f - s(b);
    if (d < 0 || d > 10) return;
    if (i % 8 === 0) slam = Math.max(slam, interpolate(d, [0, 1, 10], [0.6, 1, 0], clamp));
    else pump = Math.max(pump, interpolate(d, [0, 1, 6], [0.5, 1, 0], clamp));
  });
  return { pump, slam };
};
const BeatFX: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  const { pump, slam } = beatAmt(f);
  const sh = slam * 9;
  const k = 1 + pump * 0.012 + slam * 0.04;
  return (
    <AbsoluteFill style={{ transform: `translate(${Math.sin(f * 3.1) * sh}px, ${Math.cos(f * 2.3) * sh}px) scale(${k})` }}>
      {children}
      {slam > 0 && (
        <>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(170,215,255,1), rgba(255,255,255,1))", opacity: slam * 0.18, mixBlendMode: "screen" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: `${(1 - slam) * 100}%`, height: 6, background: "rgba(160,215,255,0.8)", boxShadow: "0 0 30px rgba(120,190,255,0.9)", opacity: slam }} />
        </>
      )}
    </AbsoluteFill>
  );
};
/** 8-step beat ticker under the chapter HUD */
const BeatTicker = () => {
  const f = useCurrentFrame();
  if (f < s(3.151) || f > s(56.4)) return null;
  let cur = -1;
  BEATS.forEach((b, i) => {
    if (f >= s(b)) cur = i;
  });
  const pos = cur % 8;
  return (
    <div style={{ position: "absolute", right: 130, top: 268, display: "flex", gap: 5 }}>
      {Array.from({ length: 8 }, (_, i) => (
        <div key={i} style={{ width: 14, height: i === pos ? 22 : 8, marginTop: i === pos ? 0 : 7, borderRadius: 3, background: i <= pos ? RED : "rgba(255,255,255,0.25)", boxShadow: i === pos ? `0 0 12px ${RED}` : undefined }} />
      ))}
    </div>
  );
};

export const Poligon57: React.FC = () => {
  const f = useCurrentFrame();
  const black = interpolate(f, [POLIGON57_DURATION - 14, POLIGON57_DURATION - 1], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <BeatFX>
      <Speaker />
      <Boom />
      <MapScene />
      <Broll a={10.349} b={13.948} src="steppe.mp4">
        {(t) => (
          <>
            <Label t={t} kicker="50°07′ N · 78°43′ E" title="Semipalatinsk poligoni" sub="Qozog'iston · ≈ 18 500 km²" />
            <Credit text={COMMONS} />
          </>
        )}
      </Broll>
      <Broll a={13.948} b={18.731} src="tank.mp4" push={[1.0, 1.04]} mask="wipe">
        {() => <Credit text="Illyustratsiya · AQSh sinov poligoni, Nevada, 1953 · public domain" />}
      </Broll>
      <PolygonCard />
      <CounterCard />
      <Broll a={20.542} b={24.141} src="rock.mp4" off={1.5} word="1949" mask="wipe">
        {(t) => (
          <>
            <Label t={t} kicker="RDS-1 · «ground zero» · bugun" title="Birinchi bomba portlagan nuqta" sub="Erib, shishaga aylangan tuproq bo'laklari" />
            <Credit text={COMMONS} />
          </>
        )}
      </Broll>
      <ClosureCard />
      <Broll a={37.33} b={42.741} src="lake.mp4" off={2} word="ATOM KO'LI">
        {(t) => (
          <>
            <Label t={t} kicker="Chagan · «atom ko'li»" title="Portlashdan qolgan krater-ko'l" sub="1965-yil 15-yanvar, yer ostidagi portlash" />
            <Credit text={COMMONS} />
          </>
        )}
      </Broll>
      <Broll a={42.741} b={45.132} src="dosi.mp4" off={1.2} push={[1.04, 1.12]} word="RADIATSIYA" mask="wipe">
        {(t) => (
          <>
            <Label t={t} kicker="O'lchov · RDS-1 joyi" title="Radiatsiya hali ham bor" />
            <DoseHud t={t} />
            <Credit text={COMMONS} />
          </>
        )}
      </Broll>
      <Soil />
      <DecayCard />
      <Broll a={50.543} b={56.557} src="wide.mp4" push={[1.0, 1.08]}>
        {(t) => (
          <>
            <Label t={t} kicker="Semipalatinsk · bugun" title="Yopilganiga 30 yildan oshdi" />
            <Credit text={COMMONS} />
          </>
        )}
      </Broll>
      <Flash />
      <EndSlate />
      </BeatFX>
      <BeatTicker />
      <Chapter />
      <SubIcon />
      <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={40} hide={HIDE} />
      <AbsoluteFill style={{ background: "black", opacity: black }} />
    </AbsoluteFill>
  );
};
