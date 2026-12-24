import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { D, N, clamp, EASE, sec, Paper, Ink, Mark, pop, DoskaHeader, DoskaHook, DoskaSub, Chip, Note, CAVEAT, FPS } from "../shared/Doska";

/**
 * v67 — kadrlar/60 "Ekvivalent tushunchasi" (tuxum / uzum metaforasi). DOSKA format, no watermark.
 * Cards below the chin (chin ≤ 927). No cuts.
 */
const F = (p: string) => staticFile(`v67/${p}`);
export const DOSKA67_DURATION = 3037;
const CT = 1060;
const CAP_TOP = 990;

const B: React.FC<{ s: string; c?: string }> = ({ s, c = D.blue }) => <span style={{ color: c }}>{s}</span>;
const Def: React.FC<{ t: number; at: number; children: React.ReactNode; size?: number }> = ({ t, at, children, size = 36 }) => {
  const k = interpolate(t, [at, at + 16], [0, 1], { ...clamp, easing: EASE });
  return <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: size, color: D.ink, lineHeight: 1.22, clipPath: `inset(-10% ${(1 - k) * 100}% -10% 0)` }}>{children}</div>;
};

/** egg tray (cols × rows); `hi` eggs highlighted (taken), appearing from `hiAt` */
export const Tray: React.FC<{ t: number; at: number; cols?: number; rows?: number; hi?: number; hiAt?: number; w?: number; col?: string }> = ({ t, at, cols = 6, rows = 5, hi = 0, hiAt = 0, w = 360, col = D.blue }) => {
  const p = pop(t, at);
  const cw = w / cols, H = cw * rows;
  return (
    <svg width={w + 20} height={H + 20} viewBox={`-10 -10 ${w + 20} ${H + 20}`} style={{ transform: `scale(${p})`, opacity: Math.min(1, p * 2), overflow: "visible" }}>
      <rect x={-8} y={-8} width={w + 16} height={H + 16} rx={18} fill="#c9a77c" opacity={0.35} stroke="#a8855a" strokeWidth={3} />
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = (i % cols) * cw + cw / 2, y = Math.floor(i / cols) * cw + cw / 2;
        const isHi = i < hi;
        const k = isHi ? interpolate(t, [hiAt + i * 3, hiAt + i * 3 + 8], [0, 1], clamp) : 0;
        return (
          <g key={i} transform={`translate(${x} ${y - k * 6})`}>
            <ellipse rx={cw * 0.34} ry={cw * 0.42} fill={k > 0.5 ? "#fff" : "#f6efe4"} stroke={k > 0.5 ? col : "#d8cbb5"} strokeWidth={k > 0.5 ? 5 : 2} />
          </g>
        );
      })}
    </svg>
  );
};
export const Grapes: React.FC<{ t: number; at: number }> = ({ t, at }) => {
  const p = pop(t, at);
  const pts: [number, number][] = [];
  [5, 4, 4, 3, 2, 1].forEach((n, r) => {
    for (let i = 0; i < n; i++) pts.push([(i - (n - 1) / 2) * 34, 30 + r * 30]);
  });
  return (
    <svg width={220} height={240} viewBox="-110 -20 220 240" style={{ transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
      <path d="M0 -10 Q6 8 0 22" stroke="#6b4f2a" strokeWidth={6} fill="none" />
      <path d="M4 0 Q40 -18 60 4 Q34 10 4 0" fill={D.ok} />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={17} fill="#7c4bd6" stroke="#5a2fb0" strokeWidth={2} />)}
    </svg>
  );
};
const Person: React.FC<{ s?: number; col?: string }> = ({ s = 1, col = D.ink }) => (
  <svg width={70 * s} height={96 * s} viewBox="0 0 70 96">
    <circle cx={35} cy={22} r={18} fill="none" stroke={col} strokeWidth={6} />
    <path d="M6 94 Q6 50 35 50 Q64 50 64 94" fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" />
  </svg>
);

// ── 1. definition ────────────────────────────────────────────────────────────
const Tarif = () => {
  const A = sec(5.96);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(14.55)} top={CT} h={500} tab="Ekvivalent — ta'rif">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 90, right: 60, top: 50 }}>
            <Def t={t} at={r(8.0)}>{N("Moddaning shunday miqdoriki, u ")}</Def>
          </div>
          <div style={{ position: "absolute", left: 90, top: 130, display: "flex", alignItems: "center", gap: 20 }}>
            <Chip t={t} at={r(9.1)} size={40}>8 g <B s="O" /></Chip>
            <Ink t={t} at={r(10.6)} size={50} dur={6}>{N("yoki")}</Ink>
            <Chip t={t} at={r(10.9)} size={40}>1 g <B s="H" /></Chip>
          </div>
          <div style={{ position: "absolute", left: 90, right: 60, top: 260 }}>
            <Def t={t} at={r(11.7)}>{N("bilan to'liq birika oladi")}</Def>
          </div>
          <div style={{ position: "absolute", left: 90, top: 360 }}>
            <Chip t={t} at={r(13.4)} dark size={32}>{N("→ ekvivalent massa")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 2. mol = a whole tray / bunch ────────────────────────────────────────────
const MolYashik = () => {
  const A = sec(14.56);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(25.2)} top={CT} h={600} tab="Eslaymiz: mol">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 90, right: 60, top: 46 }}>
            <Note t={t} at={4} size={32}>{N("Mol — bu butun «to'plam»:")}</Note>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 120, display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
            <div style={{ textAlign: "center" }}>
              <Grapes t={t} at={r(18.6)} />
              <Note t={t} at={r(19.1)} size={28}>{N("1 shingil uzum")}</Note>
            </div>
            <div style={{ textAlign: "center" }}>
              <Tray t={t} at={r(20.2)} w={300} />
              <Note t={t} at={r(20.5)} size={28}>{N("1 yashik tuxum")}</Note>
            </div>
          </div>
          <div style={{ position: "absolute", left: 90, top: 500 }}>
            <Chip t={t} at={r(22.3)} dark size={28}>{N("1 yashik, 2 yashik… · 1 shingil, 2 shingil…")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 3. equivalent = what ONE person can eat ──────────────────────────────────
const BirOdam = () => {
  const A = sec(25.2);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(51.85)} top={CT} h={640} tab="Ekvivalent — «bir kishilik» miqdor">
      {(t) => {
        const no = pop(t, r(35.0));
        return (
          <>
            <div style={{ position: "absolute", left: 90, right: 60, top: 46 }}>
              <Def t={t} at={r(27.6)} size={34}>{N("Bitta odam ")}<B s={N("yeya oladigan")} />{N(" tuxum miqdori")}</Def>
            </div>
            <div style={{ position: "absolute", left: 60, top: 140, display: "flex", alignItems: "center", gap: 26 }}>
              <div style={{ position: "relative" }}>
                <Tray t={t} at={r(34.6)} w={300} />
                {no > 0 && (
                  <div style={{ position: "absolute", right: -10, top: -10, transform: `scale(${no})` }}>
                    <Mark t={t} at={r(35.0)} ok={false} s={80} />
                  </div>
                )}
                <Note t={t} at={r(35.9)} size={24} color={D.no}>{N("bir yashikni yeya olmaydi")}</Note>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {[
                  [r(39.4), 2],
                  [r(41.2), 4],
                ].map(([at, n], i) => {
                  const p = pop(t, at);
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, transform: `scale(${p})`, opacity: Math.min(1, p * 2), transformOrigin: "left center" }}>
                      <Person s={0.7} col={i ? D.blue : D.ok} />
                      <div style={{ display: "flex", gap: 6 }}>
                        {Array.from({ length: n }, (_, k) => <svg key={k} width={30} height={38}><ellipse cx={15} cy={19} rx={12} ry={16} fill="white" stroke={i ? D.blue : D.ok} strokeWidth={4} /></svg>)}
                      </div>
                      <div style={{ fontFamily: INTER, fontWeight: 900, fontSize: 30, color: D.ink }}>{n} {N("ta")}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{ position: "absolute", left: 90, right: 60, top: 500 }}>
              <Chip t={t} at={r(44.5)} dark size={28}>{N("Reaksiyaga kirisha oladigan miqdor = ekvivalent")}</Chip>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 4. 1 ekv ≠ 1 mol ─────────────────────────────────────────────────────────
const NotMol = () => {
  const A = sec(51.84);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(65.0)} top={CT} h={560} tab="1 ekvivalent ≠ 1 mol">
      {(t) => {
        const b1 = interpolate(t, [r(57.0), r(58.4)], [0, 1], { ...clamp, easing: EASE });
        const b2 = interpolate(t, [r(61.0), r(62.4)], [0, 1], { ...clamp, easing: EASE });
        const bar = (k: number, w: number, col: string, label: string, val: string, at: number) => (
          <div style={{ display: "flex", alignItems: "center", gap: 18, opacity: interpolate(t, [at, at + 6], [0, 1], clamp) }}>
            <div style={{ width: 220, fontFamily: INTER, fontWeight: 800, fontSize: 30, color: D.ink }}>{N(label)}</div>
            <div style={{ width: w * k, height: 56, borderRadius: 12, background: col }} />
            <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 56, color: col }}>{val}</div>
          </div>
        );
        return (
          <>
            <div style={{ position: "absolute", left: 90, top: 50 }}>
              <Note t={t} at={r(54.2)} size={32}>{N("Misol: kislorod")}</Note>
            </div>
            <div style={{ position: "absolute", left: 80, right: 40, top: 130, display: "flex", flexDirection: "column", gap: 30 }}>
              {bar(b1, 480, D.navy, "1 mol O₂", "32 g", r(55.3))}
              {bar(b2, 120, D.blue, "1 ekv O", "8 g", r(59.8))}
            </div>
            <div style={{ position: "absolute", left: 90, top: 400 }}>
              <Chip t={t} at={r(63.0)} dark size={30}>{N("Ekvivalent moldan ancha kichik bo'lishi mumkin")}</Chip>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 5. tray with 4 eggs taken = equivalent ───────────────────────────────────
const TortTuxum = () => {
  const A = sec(65.0);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(87.3)} top={CT} h={620} tab="Ekvivalent miqdor">
      {(t) => {
        const two = t >= r(76.1);
        return (
          <>
            <div style={{ position: "absolute", left: 60, top: 60 }}>
              <Tray t={t} at={r(65.8)} w={360} hi={two ? 2 : 4} hiAt={two ? r(76.7) : r(69.2)} col={two ? D.ok : D.blue} />
            </div>
            <div style={{ position: "absolute", left: 470, right: 40, top: 80, display: "flex", flexDirection: "column", gap: 16 }}>
              <Note t={t} at={r(66.2)} size={28} color={D.mute}>{N("1 yashik = ma'lum sondagi tuxum")}</Note>
              {!two ? (
                <Ink t={t} at={r(71.7)} size={58} dur={14}>{N("ekv = ")}<B s="4" /> {N("ta")}</Ink>
              ) : (
                <Ink t={t} at={r(77.0)} size={58} dur={14}>{N("ekv = ")}<B s="2" c={D.ok} /> {N("ta")}</Ink>
              )}
              {two && <Note t={t} at={r(79.0)} size={26} color={D.mute}>{N("— undan ham kichikroq")}</Note>}
            </div>
            <div style={{ position: "absolute", left: 60, right: 40, top: 470 }}>
              <Chip t={t} at={r(83.8)} dark size={28}>{N("Har bir moddaning o'z ekvivalent miqdori bor")}</Chip>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 6. law of equivalents ────────────────────────────────────────────────────
const Qonun = () => {
  const A = sec(87.32);
  const r = (x: number) => sec(x) - A;
  const fr = (num: string, den: string, at: number) => (
    <div style={{ display: "inline-flex", flexDirection: "column", alignItems: "center" }}>
      <Ink t={t0} at={at} size={96} dur={10}>{num}</Ink>
      <div style={{ alignSelf: "stretch", height: 5, background: D.ink, borderRadius: 3, transform: `scaleX(${interpolate(t0, [at, at + 8], [0, 1], clamp)})` }} />
      <Ink t={t0} at={at + 8} size={96} dur={10}>{den}</Ink>
    </div>
  );
  let t0 = 0;
  return (
    <Paper a={A} b={sec(94.9)} top={CT} h={420} tab="Ekvivalentlar qonuni">
      {(t) => {
        t0 = t;
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
            {fr("m₁", "m₂", r(89.6))}
            <Ink t={t} at={r(90.8)} size={96} dur={6}>=</Ink>
            {fr("E₁", "E₂", r(91.9))}
          </div>
        );
      }}
    </Paper>
  );
};

const CH: [number, number, string][] = [
  [94.96, 97.52, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang"],
  [97.52, 101.2, "va keyingi darsda qaysi mavzuni tushuntirishimizni yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const STEPS = [5.96, 14.56, 25.2, 51.84, 65.0, 87.32].map(sec);

// punch-ins on section starts and key moments (alternating framing)
const PUNCH: [number, number][] = [[0, 1.0], [5.96, 1.1], [14.56, 1.0], [25.2, 1.1], [34.58, 1.0], [42.26, 1.08], [51.84, 1.0], [59.4, 1.1], [65.0, 1.0], [76.12, 1.1], [80.26, 1.0], [87.32, 1.1], [94.96, 1.0]];
const SECTIONS = [5.96, 14.56, 25.2, 51.84, 65.0, 87.32];
const Plate = () => {
  const f = useCurrentFrame();
  let k = 1;
  PUNCH.forEach(([t0, v], i) => {
    const prev = i ? PUNCH[i - 1][1] : 1;
    if (f >= sec(t0)) k = interpolate(f, [sec(t0), sec(t0) + 5], [prev, v], { ...clamp, easing: EASE });
  });
  const z = k * interpolate(f, [0, DOSKA67_DURATION], [1.0, 1.03], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 520px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};
/** soft light sweep on section changes */
const Sweep = () => {
  const f = useCurrentFrame();
  let o = 0, x = 0;
  SECTIONS.forEach((t0) => {
    const d = f - sec(t0);
    if (d >= -2 && d < 12) {
      o = Math.max(o, interpolate(d, [-2, 1, 12], [0, 0.5, 0], clamp));
      x = interpolate(d, [-2, 12], [-40, 140], clamp);
    }
  });
  if (o <= 0) return null;
  return <AbsoluteFill style={{ background: `linear-gradient(105deg, rgba(255,255,255,0) ${x - 40}%, rgba(210,228,255,0.95) ${x}%, rgba(255,255,255,0) ${x + 40}%)`, opacity: o, mixBlendMode: "screen" }} />;
};
/** progress line at the very bottom */
const Progress = () => {
  const f = useCurrentFrame();
  const p = f / DOSKA67_DURATION;
  return <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${p * 100}%`, background: `linear-gradient(90deg, ${D.blue}, ${D.sky})` }} />;
};

export const Doska67: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <Sweep />
    <DoskaHeader topic="Ekvivalent" steps={STEPS} end={DOSKA67_DURATION - 5 * FPS} />
    <DoskaHook kicker="Kimyo" title="Ekvivalent nima?" sub="— tuxum misolida tushunamiz" end={sec(5.9)} top={CT} />
    <Tarif />
    <MolYashik />
    <BirOdam />
    <NotMol />
    <TortTuxum />
    <Qonun />
    <DoskaSub dur={DOSKA67_DURATION} top={1380} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
    <Progress />
  </AbsoluteFill>
);
