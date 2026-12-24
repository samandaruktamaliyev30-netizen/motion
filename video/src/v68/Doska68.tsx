import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { D, N, clamp, EASE, sec, Paper, Ink, pop, DoskaHeader, DoskaHook, DoskaSub, Chip, Note, CAVEAT, FPS } from "../shared/Doska";
import { Tray, Grapes } from "../v67/Doska67";

/**
 * v68 — kadrlar/61 "Moddaning mol miqdori" (uzum shingili / tuxum yashigi). DOSKA format, no watermark,
 * with the v67 extras the user liked: punch-ins, section light sweeps, bottom progress bar.
 * Cards below the chin (chin ≤ 1017). Source jump-cut at 92.37 s covered by a punch-in.
 */
const F = (p: string) => staticFile(`v68/${p}`);
export const DOSKA68_DURATION = 2938;
const CT = 1110;
const CAP_TOP = 1060;

const B: React.FC<{ s: string; c?: string }> = ({ s, c = D.blue }) => <span style={{ color: c }}>{s}</span>;
const NA: React.FC<{ k?: string }> = ({ k }) => (
  <span>
    {k}6,02·10<sup style={{ fontSize: "0.5em" }}>23</sup>
  </span>
);
const Def: React.FC<{ t: number; at: number; children: React.ReactNode; size?: number }> = ({ t, at, children, size = 36 }) => {
  const k = interpolate(t, [at, at + 16], [0, 1], { ...clamp, easing: EASE });
  return <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: size, color: D.ink, lineHeight: 1.22, clipPath: `inset(-10% ${(1 - k) * 100}% -10% 0)` }}>{children}</div>;
};

// ── 1. mol — unit of amount of substance ─────────────────────────────────────
const Birlik = () => {
  const A = sec(2.76);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(13.7)} top={CT} h={560} tab="Mol">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 90, right: 60, top: 46 }}>
            <Def t={t} at={r(3.8)}>{N("Modda miqdorini o'lchash birligi — ")}<B s="mol" /></Def>
          </div>
          <div style={{ position: "absolute", left: 60, right: 60, top: 140, display: "flex", justifyContent: "space-around", alignItems: "flex-end" }}>
            <div style={{ textAlign: "center" }}>
              <Grapes t={t} at={r(9.0)} />
              <Note t={t} at={r(9.5)} size={28}>{N("uzum shingili")}</Note>
            </div>
            <div style={{ textAlign: "center" }}>
              <Tray t={t} at={r(11.8)} w={300} />
              <Note t={t} at={r(12.4)} size={28}>{N("tuxum yashigi")}</Note>
            </div>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 2. not one by one ────────────────────────────────────────────────────────
const Donalab = () => {
  const A = sec(13.78);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(35.3)} top={CT} h={600} tab="Donalab emas">
      {(t) => {
        const strike = (at: number) => interpolate(t, [at, at + 8], [0, 1], { ...clamp, easing: EASE });
        const row = (at: number, txt: string, sAt: number, good: string, gAt: number) => (
          <div style={{ display: "flex", alignItems: "center", gap: 20, opacity: interpolate(t, [at, at + 6], [0, 1], clamp) }}>
            <div style={{ position: "relative", fontFamily: INTER, fontWeight: 800, fontSize: 38, color: D.mute }}>
              {N(txt)}
              <div style={{ position: "absolute", left: -6, right: -6, top: "52%", height: 6, borderRadius: 3, background: D.no, transform: `scaleX(${strike(sAt)}) rotate(-4deg)`, transformOrigin: "left" }} />
            </div>
            <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 52, color: D.ink, opacity: interpolate(t, [gAt, gAt + 6], [0, 1], clamp) }}>→</div>
            <div style={{ transform: `scale(${pop(t, gAt)})` }}>
              <Chip t={t} at={gAt} dark size={36}>{N(good)}</Chip>
            </div>
          </div>
        );
        return (
          <>
            <div style={{ position: "absolute", left: 80, right: 40, top: 60, display: "flex", flexDirection: "column", gap: 34 }}>
              {row(r(13.8), "tuxum donalab", r(18.8), "yashiklab", r(17.6))}
              {row(r(20.8), "uzum donalab", r(21.5), "shingillab", r(22.3))}
            </div>
            <div style={{ position: "absolute", left: 80, right: 40, top: 300 }}>
              <Note t={t} at={r(19.3)} size={30} color={D.mute}>{N("Donalab sanash — juda mayda, noqulay")}</Note>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 3. molecules are too many to count ───────────────────────────────────────
const Sanab = () => {
  const A = sec(35.3);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(52.3)} top={CT} h={600} tab="Modda ham shunday">
      {(t) => {
        const many = Math.round(interpolate(t, [r(43.6), r(46.5)], [0, 160], clamp));
        return (
          <>
            <div style={{ position: "absolute", left: 90, right: 60, top: 46 }}>
              <Def t={t} at={r(39.6)} size={34}>{N("Modda — molekulalardan, molekula — atomlardan")}</Def>
            </div>
            <div style={{ position: "absolute", left: 70, right: 60, top: 140, height: 220, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "flex-start", overflow: "hidden" }}>
              {Array.from({ length: many }, (_, i) => (
                <svg key={i} width={36} height={22}><circle cx={11} cy={11} r={9} fill={D.blue} /><circle cx={25} cy={11} r={9} fill={D.sky} /></svg>
              ))}
            </div>
            <div style={{ position: "absolute", left: 90, top: 380, display: "flex", flexDirection: "column", gap: 14 }}>
              <Note t={t} at={r(45.4)} size={30} color={D.no}>✕ {N("bittalab sanashga vaqt ham, imkon ham yo'q")}</Note>
              <Chip t={t} at={r(49.2)} dark size={34}>{N("→ mol bilan o'lchaymiz")}</Chip>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 4. 1 mol = N_A particles ─────────────────────────────────────────────────
const Avogadro = () => {
  const A = sec(52.32);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(68.7)} top={CT} h={560} tab="1 mol = ?">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 90, top: 50 }}>
            <Ink t={t} at={r(52.9)} size={86} dur={22}>1 mol = <B s="" /><NA /></Ink>
          </div>
          <div style={{ position: "absolute", left: 90, right: 50, top: 190, display: "flex", flexDirection: "column", gap: 14 }}>
            <Note t={t} at={r(56.5)} size={32}><B s="●" /> {N("dona molekula")}</Note>
            <Note t={t} at={r(60.1)} size={32}><B s="●" c={D.ok} /> {N("yoki dona atom — atom tuzilishli moddalarda")}</Note>
            <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
              <Chip t={t} at={r(62.8)} size={30}>{N("temir (Fe)")}</Chip>
              <Chip t={t} at={r(63.6)} size={30}>{N("metallar")}</Chip>
            </div>
          </div>
          <div style={{ position: "absolute", left: 90, top: 450 }}>
            <Chip t={t} at={r(66.9)} dark size={30}>{N("= moddaning 1 moli")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 5. 2 mol, 3 mol … ────────────────────────────────────────────────────────
const Kopaytma = () => {
  const A = sec(68.72);
  const r = (x: number) => sec(x) - A;
  const rows: [number, string, string][] = [
    [r(69.2), "1 mol", "1·Nₐ"],
    [r(70.1), "2 mol", "2·Nₐ"],
    [r(76.5), "3 mol", "3·Nₐ"],
  ];
  return (
    <Paper a={A} b={sec(87.4)} top={CT} h={600} tab="Mol miqdori">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 70, right: 50, top: 50, display: "flex", flexDirection: "column", gap: 18 }}>
            {rows.map(([at, a, b], i) => {
              const p = pop(t, at);
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 22, transform: `translateX(${(1 - Math.min(p, 1)) * 60}px)`, opacity: Math.min(1, p * 2) }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    {Array.from({ length: i + 1 }, (_, k) => <div key={k} style={{ width: 54, height: 46, borderRadius: 8, background: "#f6efe4", border: "3px solid #c9a77c" }} />)}
                  </div>
                  <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 60, color: D.ink }}>{a} → <B s={b} /></div>
                </div>
              );
            })}
            <Note t={t} at={r(79.0)} size={30} color={D.mute}>{N("va hokazo…")}</Note>
          </div>
          <div style={{ position: "absolute", left: 70, right: 50, top: 440 }}>
            <Chip t={t} at={r(83.4)} dark size={30}>{N("Har bir mol — ")}<NA />{N(" dona zarracha")}</Chip>
          </div>
        </>
      )}
    </Paper>
  );
};

// ── 6. summary analogy ───────────────────────────────────────────────────────
const Xulosa = () => {
  const A = sec(87.44);
  const r = (x: number) => sec(x) - A;
  return (
    <Paper a={A} b={sec(92.3)} top={CT} h={420} tab="Xulosa">
      {(t) => (
        <div style={{ position: "absolute", left: 60, right: 60, top: 60, display: "flex", justifyContent: "space-around", alignItems: "center" }}>
          {[
            [r(87.9), "1 shingil"],
            [r(90.1), "1 yashik"],
            [r(91.2), "1 mol"],
          ].map(([at, l], i) => {
            const p = pop(t, at as number);
            return (
              <div key={i} style={{ textAlign: "center", transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>
                <div style={{ width: 200, height: 160, borderRadius: 24, background: i === 2 ? D.navy : "#eef4ff", border: `3px solid ${i === 2 ? D.navy : D.blue}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: CAVEAT, fontWeight: 700, fontSize: 64, color: i === 2 ? "white" : D.ink }}>{N(l as string)}</div>
              </div>
            );
          })}
        </div>
      )}
    </Paper>
  );
};

const CH: [number, number, string][] = [
  [92.16, 94.85, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang"],
  [94.9, 97.9, "va keyingi darsda nimani tushuntirishimizni yozib qoldiring."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const SECTIONS = [2.76, 13.78, 35.3, 52.32, 68.72, 87.44];
const STEPS = SECTIONS.map(sec);
const PUNCH: [number, number][] = [[0, 1.0], [2.76, 1.1], [13.78, 1.0], [20.84, 1.08], [35.3, 1.0], [43.6, 1.1], [52.32, 1.0], [57.54, 1.08], [64.5, 1.0], [68.72, 1.1], [79.52, 1.0], [87.44, 1.1], [92.37, 1.0]];

const Plate = () => {
  const f = useCurrentFrame();
  let k = 1;
  PUNCH.forEach(([t0, v], i) => {
    const prev = i ? PUNCH[i - 1][1] : 1;
    if (f >= sec(t0)) k = interpolate(f, [sec(t0), sec(t0) + 5], [prev, v], { ...clamp, easing: EASE });
  });
  const z = k * interpolate(f, [0, DOSKA68_DURATION], [1.0, 1.03], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 520px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};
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
const Progress = () => {
  const f = useCurrentFrame();
  return <div style={{ position: "absolute", left: 0, bottom: 0, height: 8, width: `${(f / DOSKA68_DURATION) * 100}%`, background: `linear-gradient(90deg, ${D.blue}, ${D.sky})` }} />;
};

export const Doska68: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <Sweep />
    <DoskaHeader topic="Mol miqdori" steps={STEPS} end={DOSKA68_DURATION - 5 * FPS} />
    <DoskaHook kicker="Kimyo" title="Mol nima?" sub="— uzum shingili misolida" end={sec(2.75)} top={CT} />
    <Birlik />
    <Donalab />
    <Sanab />
    <Avogadro />
    <Kopaytma />
    <Xulosa />
    <DoskaSub dur={DOSKA68_DURATION} top={1400} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
    <Progress />
  </AbsoluteFill>
);
