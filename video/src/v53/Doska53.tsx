import React from "react";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { Plane, Heart, Hand } from "../v40/Kanal40";
import { D, N, FPS, clamp, EASE, sec, Paper, Ink, Nuc, Underline, Circle, Mark, pop, count, DoskaHeader, WaveFlag, CAVEAT } from "../shared/Doska";

/**
 * v53 — kadrlar/43 (uran va AES) — first edit in the reusable "DOSKA" style (shared/Doska.tsx).
 * No cuts. Each step from the board is re-written as a clean notebook card below the chin;
 * the ranking part shows waving Uzbekistan (4-o'rin) and Kazakhstan (1-o'rin) flags.
 */
const F = (p: string) => staticFile(`v53/${p}`);
export const DOSKA53_DURATION = 2388;
const CT = 1110; // card top (chin ≤ ~964)
const CAP_TOP = 1040;

const Row: React.FC<{ x: number; y: number; children: React.ReactNode; s?: number; o?: number }> = ({ x, y, children, s = 1, o = 1 }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: `scale(${s})`, transformOrigin: "left center", opacity: o, display: "flex", alignItems: "center", gap: 12 }}>{children}</div>
);

// ── 1. subscriber question ────────────────────────────────────────────────────
const Q_WORDS = N("Nega O'zbekistondagi uranni AES uchun ishlatib bo'lmaydi?").split(" ");
const Question = () => {
  const A = sec(0.15);
  return (
    <Paper a={A} b={sec(5.72)} top={CT} h={330} tab="Obunachi savoli">
      {(t) => (
        <>
          <div style={{ position: "absolute", left: 96, top: 70, width: 640, fontSize: 50, fontWeight: 800, color: D.ink, lineHeight: 1.18, display: "flex", flexWrap: "wrap", gap: "0 14px" }}>
            {Q_WORDS.map((w, i) => {
              const at = 8 + i * 9;
              const p = interpolate(t, [at, at + 8], [0, 1], { ...clamp, easing: EASE });
              const hi = /urann|AES/i.test(w);
              return (
                <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 18}px)`, color: hi ? D.blue : D.ink }}>
                  {w}
                </span>
              );
            })}
          </div>
          <div style={{ position: "absolute", right: 60, top: 40, fontFamily: CAVEAT, fontWeight: 700, fontSize: 230, color: D.sky, lineHeight: 1, transform: `rotate(${12 + Math.sin(t / 9) * 6}deg) scale(${pop(t, 20)})` }}>?</div>
        </>
      )}
    </Paper>
  );
};

// ── 2. isotopes ───────────────────────────────────────────────────────────────
const Isotopes = () => {
  const A = sec(5.8);
  const r = (s: number) => sec(s) - A;
  return (
    <Paper a={A} b={sec(17.72)} top={CT} h={520} tab="AES yoqilg'isi">
      {(t) => {
        const fill = interpolate(t, [r(10.3), r(11.1)], [0, 1], { ...clamp, easing: EASE });
        const p235 = pop(t, r(11.08));
        const lab = interpolate(t, [r(14.08), r(14.5)], [0, 1], clamp);
        return (
          <>
            <Row x={96} y={44}>
              <Ink t={t} at={6} size={60}>{N("AESga kerak:")}</Ink>
            </Row>
            <div style={{ position: "absolute", left: 470, top: 26, transform: `scale(${pop(t, r(7.72))})` }}>
              <Nuc m={235} s="U" size={92} color={D.blue} />
            </div>
            <Circle t={t} at={r(7.9)} cx={530} cy={82} rx={92} ry={62} />
            <Row x={96} y={172}>
              <Ink t={t} at={r(9.32)} size={50} dur={22}>{N("O'zbekiston urani — aralashma:")}</Ink>
            </Row>
            {/* bar */}
            <div style={{ position: "absolute", left: 96, top: 270, width: 760, height: 70, borderRadius: 18, border: `3px solid ${D.ink}`, overflow: "hidden", background: "white", opacity: interpolate(t, [r(9.9), r(10.3)], [0, 1], clamp) }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${fill * 97.5}%`, background: `linear-gradient(180deg,#2a3a86,${D.navy})` }} />
              <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${2.5 * p235}%`, background: D.sky }} />
              <div style={{ position: "absolute", left: 22, top: 0, bottom: 0, display: "flex", alignItems: "center", color: "white", fontWeight: 900, fontSize: 34, opacity: lab }}>
                {N("99,3%")}
              </div>
            </div>
            {/* labels */}
            <div style={{ position: "absolute", left: 100, top: 360, opacity: fill, display: "flex", alignItems: "center", gap: 10 }}>
              <Nuc m={238} s="U" size={64} color={D.ink} />
              <span style={{ fontWeight: 800, fontSize: 34, color: D.ink }}>{count(t, r(14.08), r(14.8), 99)},3%</span>
            </div>
            <div style={{ position: "absolute", left: 98, top: 448 }}>
              <Underline t={t} at={r(16.64)} w={250} />
            </div>
            <div style={{ position: "absolute", right: 70, top: 356, opacity: Math.min(1, p235), transform: `translateY(${(1 - Math.min(1, p235)) * 20}px)`, display: "flex", alignItems: "center", gap: 10 }}>
              <svg width="40" height="50" style={{ position: "absolute", right: 8, top: -40 }}>
                <path d="M20 46 L20 8 M8 20 L20 6 L32 20" fill="none" stroke={D.sky} strokeWidth="5" strokeLinecap="round" />
              </svg>
              <Nuc m={235} s="U" size={64} color={D.blue} />
              <span style={{ fontWeight: 800, fontSize: 34, color: D.blue }}>0,7%</span>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 3. path to AES ────────────────────────────────────────────────────────────
const Node: React.FC<{ x: number; on: number; children: React.ReactNode }> = ({ x, on, children }) => (
  <div style={{ position: "absolute", left: x - 95, top: 190, width: 190, height: 120, borderRadius: 22, border: `3px ${on > 0.5 ? "solid" : "dashed"} ${on > 0.5 ? D.navy : "rgba(27,42,107,0.35)"}`, background: on > 0.5 ? D.navy : "rgba(230,235,255,0.6)", color: on > 0.5 ? "white" : D.mute, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontWeight: 800, fontSize: 30, lineHeight: 1.1, transform: `scale(${0.92 + 0.08 * Math.min(on, 1.15)})` }}>
    {children}
  </div>
);
const Path = () => {
  const A = sec(17.84);
  const r = (s: number) => sec(s) - A;
  return (
    <Paper a={A} b={sec(25.02)} top={CT} h={430} tab="AESga yo'l">
      {(t) => {
        const X = [150, 370, 590, 810];
        const arc = interpolate(t, [r(18.2), r(18.8)], [0, 1], { ...clamp, easing: EASE });
        const arcOut = interpolate(t, [r(19.7), r(20.3)], [1, 0], clamp);
        const step = [0, r(23.22), r(24.4), r(24.8)];
        const on = step.map((s, i) => (i === 0 ? 1 : pop(t, s)));
        const arrow = (i: number) => interpolate(t, [step[i + 1] - 8, step[i + 1]], [0, 1], { ...clamp, easing: EASE });
        return (
          <>
            {/* "to'g'ridan-to'g'ri" — crossed */}
            <svg width={940} height={200} style={{ position: "absolute", left: 0, top: 0, opacity: arcOut }}>
              <path d={`M${X[0]} 180 C ${X[0] + 120} 40, ${X[3] - 120} 40, ${X[3]} 180`} fill="none" stroke={D.mute} strokeWidth="5" strokeDasharray="14 12" pathLength={1} opacity={arc} />
            </svg>
            <div style={{ position: "absolute", left: 480 - 30, top: 46, opacity: arcOut }}>
              <Mark t={t} at={r(18.68)} ok={false} s={64} />
            </div>
            <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: CAVEAT, fontWeight: 700, fontSize: 42, color: D.no, opacity: arcOut * interpolate(t, [r(18.9), r(19.2)], [0, 1], clamp) }}>
              {N("to'g'ridan-to'g'ri bo'lmaydi")}
            </div>
            {[0, 1, 2].map((i) => (
              <svg key={i} width={40} height={30} style={{ position: "absolute", left: X[i] + 95 - 6, top: 235, opacity: arrow(i) }}>
                <path d="M2 15 H30 M20 5 L32 15 L20 25" fill="none" stroke={D.blue} strokeWidth="5" strokeLinecap="round" />
              </svg>
            ))}
            <Node x={X[0]} on={on[0]}>{N("Tabiiy")}<br />uran</Node>
            <Node x={X[1]} on={on[1]}>
              <span>
                UF<sub style={{ fontSize: 20 }}>6</sub>
                <br />
                <span style={{ fontSize: 24, fontWeight: 600 }}>gaz</span>
              </span>
            </Node>
            <Node x={X[2]} on={on[2]}>{N("Boyitish")}</Node>
            <Node x={X[3]} on={on[3]}>AES</Node>
            <div style={{ position: "absolute", left: X[3] + 52, top: 160 }}>
              <Mark t={t} at={r(24.9)} ok s={50} />
            </div>
            <div style={{ position: "absolute", left: 96, top: 345 }}>
              <Ink t={t} at={r(22.4)} size={44} color={D.blue} dur={22}>{N("gaz holatiga o'tkazib, boyitish kerak")}</Ink>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 4. enrichment ─────────────────────────────────────────────────────────────
const Enrich = () => {
  const A = sec(25.08);
  const r = (s: number) => sec(s) - A;
  return (
    <Paper a={A} b={sec(31.85)} top={CT} h={470} tab="Boyitish nima?">
      {(t) => {
        const g = interpolate(t, [r(28.9), r(29.9)], [0.07, 0.42], { ...clamp, easing: EASE });
        const bar = (y: number, label: string, w: number, val: string, o: number, col: string) => (
          <div style={{ position: "absolute", left: 96, top: y, display: "flex", alignItems: "center", gap: 20, opacity: o }}>
            <div style={{ width: 210, fontWeight: 800, fontSize: 32, color: D.ink }}>{N(label)}</div>
            <div style={{ position: "relative", width: 440, height: 46, borderRadius: 12, border: `3px solid ${D.ink}`, background: "white", overflow: "hidden" }}>
              <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${w * 100}%`, background: col }} />
            </div>
            <div style={{ fontWeight: 900, fontSize: 34, color: col }}>{val}</div>
          </div>
        );
        const st = pop(t, r(30.86));
        return (
          <>
            <div style={{ position: "absolute", left: 96, top: 40, display: "flex", alignItems: "center", gap: 14 }}>
              <Ink t={t} at={r(26.4)} size={58} dur={10}>=</Ink>
              <div style={{ opacity: interpolate(t, [r(27.04), r(27.3)], [0, 1], clamp) }}>
                <Nuc m={235} s="U" size={78} color={D.blue} />
              </div>
              <Ink t={t} at={r(27.86)} size={54} dur={20}>{N("ulushini oshirish")}</Ink>
            </div>
            {bar(175, "Tabiiy", 0.07, "0,7%", interpolate(t, [r(27.2), r(27.7)], [0, 1], clamp), D.mute)}
            {bar(255, "Boyitilgan", g, "3–5%", interpolate(t, [r(28.6), r(28.9)], [0, 1], clamp), D.blue)}
            <div style={{ position: "absolute", left: 96, top: 345 }}>
              <Ink t={t} at={r(30.16)} size={44} dur={16} color={D.ink}>{N("Bizda-chi? Demak —")}</Ink>
            </div>
            <div style={{ position: "absolute", left: 500, top: 330, transform: `rotate(-7deg) scale(${1.6 - 0.6 * Math.min(st, 1)})`, opacity: Math.min(1, st * 2), border: `5px solid ${D.blue}`, borderRadius: 14, padding: "6px 26px", color: D.blue, fontWeight: 900, fontSize: 46, letterSpacing: 4 }}>
              EKSPORT
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 5. enrichment plants ──────────────────────────────────────────────────────
const Factory: React.FC<{ dashed?: boolean }> = ({ dashed }) => (
  <svg width="170" height="120" viewBox="0 0 170 120">
    <path d="M10 110 V55 L45 35 V55 L80 35 V55 L115 35 V110 Z M125 110 V15 H150 V110 Z" fill={dashed ? "none" : D.navy} stroke={dashed ? D.mute : D.navy} strokeWidth="4" strokeDasharray={dashed ? "10 8" : undefined} strokeLinejoin="round" />
    {!dashed && [0, 1, 2].map((i) => <rect key={i} x={22 + i * 32} y={72} width={18} height={18} rx={3} fill={D.sky} />)}
  </svg>
);
const Plants = () => {
  const A = sec(31.96);
  const r = (s: number) => sec(s) - A;
  return (
    <Paper a={A} b={sec(38.2)} top={CT} h={420} tab="Boyitish zavodlari">
      {(t) => {
        const col = (x: number, at: number, dashed: boolean, title: string, mk: number, ok: boolean, note: string) => {
          const p = pop(t, at);
          return (
            <div style={{ position: "absolute", left: x, top: 60, width: 380, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: Math.min(1, p), transform: `translateY(${(1 - Math.min(1, p)) * 30}px)` }}>
              <Factory dashed={dashed} />
              <div style={{ fontWeight: 800, fontSize: 36, color: D.ink }}>{N(title)}</div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, height: 70 }}>
                <Mark t={t} at={mk} ok={ok} s={60} />
                <Ink t={t} at={mk + 4} size={46} color={ok ? D.ok : D.no} dur={14}>{N(note)}</Ink>
              </div>
            </div>
          );
        };
        return (
          <>
            {col(80, r(32.7), false, "Boshqa davlatlarda", r(35.78), true, "bor")}
            <div style={{ position: "absolute", left: 468, top: 70, width: 4, height: 280, borderRadius: 2, background: "rgba(27,42,107,0.15)" }} />
            {col(490, r(36.72), true, "O'zbekistonda", r(37.54), false, "hali yo'q")}
          </>
        );
      }}
    </Paper>
  );
};

// ── 6. chain reaction ─────────────────────────────────────────────────────────
const Chain = () => {
  const A = sec(39.7);
  const r = (s: number) => sec(s) - A;
  return (
    <Paper a={A} b={sec(51.68)} top={CT} h={590} tab="Zanjir reaksiya">
      {(t) => {
        const T0 = r(42.8), T1 = r(44.56), T2 = r(47.46);
        const G0 = { x: 200, y: 200, r: 46 };
        const G1 = [70, 200, 330].map((y) => ({ x: 480, y, r: 32 }));
        const G2 = Array.from({ length: 9 }, (_, j) => ({ x: 770, y: 25 + j * 44, r: 17 }));
        const neutron = (x0: number, y0: number, x1: number, y1: number, a: number, b: number, key: string) => {
          if (t < a || t > b + 1) return null;
          const p = interpolate(t, [a, b], [0, 1], { ...clamp, easing: EASE });
          return <circle key={key} cx={x0 + (x1 - x0) * p} cy={y0 + (y1 - y0) * p} r={8} fill={D.blue} stroke="white" strokeWidth={3} />;
        };
        const nucleus = (n: { x: number; y: number; r: number }, T: number, appear: number, key: string, label?: string) => {
          const o = interpolate(t, [appear, appear + 8], [0, 1], clamp);
          if (o <= 0) return null;
          if (t < T)
            return (
              <g key={key} opacity={o}>
                <circle cx={n.x} cy={n.y} r={n.r} fill={D.sky} stroke={D.navy} strokeWidth={3} />
                {label && <text x={n.x} y={n.y + 10} textAnchor="middle" fontFamily={INTER} fontWeight={900} fontSize={26} fill="white">{label}</text>}
              </g>
            );
          const d = t - T;
          const sp = interpolate(d, [0, 14], [0, n.r * 1.4], { ...clamp, easing: EASE });
          const fo = interpolate(d, [6, 26], [1, 0.4], clamp);
          const ring = interpolate(d, [0, 16], [n.r, n.r * 3], { ...clamp, easing: EASE });
          return (
            <g key={key}>
              <circle cx={n.x} cy={n.y} r={ring} fill="none" stroke={D.sky} strokeWidth={4} opacity={interpolate(d, [0, 16], [0.8, 0], clamp)} />
              <circle cx={n.x - sp * 0.3} cy={n.y - sp} r={n.r * 0.65} fill={D.navy} opacity={fo} />
              <circle cx={n.x + sp * 0.3} cy={n.y + sp} r={n.r * 0.55} fill="#5a6488" opacity={fo} />
            </g>
          );
        };
        const nCount = t >= T2 ? 27 : t >= T1 ? 9 : t >= T0 ? 3 : 1;
        const badge = pop(t, r(49.86));
        return (
          <>
            <svg width={940} height={430} style={{ position: "absolute", left: 0, top: 40, overflow: "visible" }}>
              {neutron(20, 200, G0.x - G0.r, 200, r(40.08), r(41.7), "n0")}
              {nucleus(G0, T0, 0, "u0", "235")}
              {G1.map((g, i) => neutron(G0.x, G0.y, g.x - g.r, g.y, T0, T1 - 4, `n1${i}`))}
              {G1.map((g, i) => nucleus(g, T1, r(42.0), `u1${i}`))}
              {G2.map((g, j) => {
                const s = G1[Math.floor(j / 3)];
                return neutron(s.x, s.y, g.x - g.r, g.y, T1, T2 - 4, `n2${j}`);
              })}
              {G2.map((g, j) => nucleus(g, T2, r(44.0), `u2${j}`))}
              {t >= T2 &&
                G2.map((g, j) =>
                  [0, 1, 2, 3, 4, 5, 6, 7].map((w) => {
                    const a0 = T2 + w * 14 + (j % 3) * 3;
                    return [-1, 0, 1].map((k) => neutron(g.x, g.y, 960, g.y + k * 14, a0, a0 + 20, `n3${j}${w}${k}`));
                  })
                )}
            </svg>
            <div style={{ position: "absolute", left: 96, top: 30, fontWeight: 800, fontSize: 30, color: D.mute, opacity: interpolate(t, [r(40.1), r(40.4)], [0, 1], clamp) }}>
              {N("neytronlar:")} <span style={{ color: D.blue, fontSize: 40, fontWeight: 900 }}>{nCount}</span>
            </div>
            <div style={{ position: "absolute", right: 40, top: 30, transform: `scale(${badge}) rotate(-4deg)`, background: D.navy, color: "white", borderRadius: 16, padding: "10px 22px", fontWeight: 900, fontSize: 32 }}>
              {N("To'xtatib bo'lmaydi!")}
            </div>
            <div style={{ position: "absolute", left: 70, top: 480 }}>
              <Ink t={t} at={r(40.4)} size={52} dur={50}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                  <Nuc m={235} s="U" size={52} /> + <Nuc m={1} z={0} s="n" size={52} /> → <Nuc m={141} s="Ba" size={52} /> + <Nuc m={92} s="Kr" size={52} /> + 3<Nuc m={1} z={0} s="n" size={52} /> + 200 MeV
                </span>
              </Ink>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 7. energy: 1 kg U = 3 000 000 kg coal ─────────────────────────────────────
const Energy = () => {
  const A = sec(51.68);
  const r = (s: number) => sec(s) - A;
  const COLS = 16, ROWS = 9;
  return (
    <Paper a={A} b={sec(59.62)} top={CT} h={520} tab="Energiya">
      {(t) => {
        const cube = pop(t, r(52.18));
        return (
          <>
            <div style={{ position: "absolute", left: 90, top: 90, width: 170, height: 170, borderRadius: 26, background: `linear-gradient(145deg,${D.sky},${D.blue} 60%,#2a3a9a)`, boxShadow: "0 16px 30px rgba(63,91,216,0.45)", transform: `scale(${cube}) rotate(${(1 - Math.min(cube, 1)) * -20}deg)`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "white" }}>
              <div style={{ fontWeight: 900, fontSize: 56, lineHeight: 1 }}>1 kg</div>
              <div style={{ fontWeight: 700, fontSize: 30 }}>uran</div>
            </div>
            <div style={{ position: "absolute", left: 285, top: 110 }}>
              <Ink t={t} at={r(53.5)} size={120} dur={8} color={D.blue}>=</Ink>
            </div>
            <div style={{ position: "absolute", left: 380, top: 60, width: COLS * 30, height: ROWS * 30 }}>
              {Array.from({ length: COLS * ROWS }, (_, i) => {
                const row = ROWS - 1 - Math.floor(i / COLS);
                const c = i % COLS;
                const at = r(54.4) + i * 0.35;
                const p = pop(t, at);
                if (p <= 0) return null;
                const shade = 30 + ((i * 37) % 24);
                return <div key={i} style={{ position: "absolute", left: c * 30, top: row * 30, width: 26, height: 26, borderRadius: 6, background: `rgb(${shade},${shade + 4},${shade + 14})`, transform: `scale(${Math.min(p, 1.1)})` }} />;
              })}
            </div>
            <div style={{ position: "absolute", left: 380, top: 345, display: "flex", alignItems: "baseline", gap: 14, opacity: interpolate(t, [r(54.4), r(54.7)], [0, 1], clamp) }}>
              <span style={{ fontWeight: 900, fontSize: 58, color: D.ink }}>{count(t, r(54.4), r(56.2), 3000000)} kg</span>
              <span style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 50, color: D.blue }}>{N("ko'mir")}</span>
            </div>
            <div style={{ position: "absolute", left: 96, top: 430 }}>
              <Ink t={t} at={r(57.94)} size={50} dur={20} color={D.blue}>{N("— bir xil energiya beradi!")}</Ink>
            </div>
          </>
        );
      }}
    </Paper>
  );
};

// ── 8. world ranking: waving flags ────────────────────────────────────────────
const Medal: React.FC<{ n: number; t: number; at: number; s: number }> = ({ n, t, at, s }) => {
  const p = pop(t, at);
  const d = t - at;
  return (
    <div style={{ position: "relative", width: s, height: s, transform: `scale(${p})` }}>
      {d > 0 && d < 24 &&
        Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const r0 = s * 0.55 + d * 3.2;
          const o = interpolate(d, [0, 24], [1, 0], clamp);
          return <div key={i} style={{ position: "absolute", left: s / 2 + Math.cos(a) * r0 - 4, top: s / 2 + Math.sin(a) * r0 - 4, width: 8, height: 8, borderRadius: 4, background: i % 2 ? D.sky : "#ffffff", opacity: o, boxShadow: "0 0 6px rgba(111,140,255,0.8)" }} />;
        })}
      <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: `linear-gradient(150deg,#2c3f9e,${D.navy})`, border: "5px solid #dfe4ff", boxShadow: "0 8px 20px rgba(13,21,48,0.4)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: 900, fontSize: s * 0.5, lineHeight: 1 }}>
        {n}
      </div>
      <div style={{ position: "absolute", left: "50%", bottom: -s * 0.18, transform: "translateX(-50%)", background: D.sky, color: "white", borderRadius: 10, padding: "2px 10px", fontWeight: 800, fontSize: s * 0.2, whiteSpace: "nowrap" }}>
        {N("o'rin")}
      </div>
    </div>
  );
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const Tag: React.FC<{ t: number; at: number; ok: boolean; text: string }> = ({ t, at, ok, text }) => {
  const p = pop(t, at);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, opacity: Math.min(1, p), transform: `translateX(${(1 - Math.min(1, p)) * 30}px)`, background: ok ? "rgba(47,158,106,0.12)" : "rgba(216,74,90,0.1)", border: `2px solid ${ok ? D.ok : D.no}`, borderRadius: 12, padding: "4px 14px", color: ok ? D.ok : D.no, fontWeight: 800, fontSize: 26 }}>
      {ok ? "✓" : "✕"} {N(text)}
    </div>
  );
};
const Ranking = () => {
  const A = sec(66.7);
  const r = (s: number) => sec(s) - A;
  return (
    <Paper a={A} b={sec(74.3)} top={CT} h={600} tab="Uran qazib olish · dunyo">
      {(t) => {
        const TB = r(70.14);
        const m = t < TB ? 0 : Math.min(1, spring({ frame: t - TB, fps: FPS, config: { damping: 17, stiffness: 120 } }));
        // UZ: hero → row 4
        const uz = { x: lerp(110, 170, m), y: lerp(70, 380, m), w: lerp(560, 280, m), h: lerp(300, 150, m) };
        const kzIn = t < TB ? 0 : spring({ frame: t - TB, fps: FPS, config: { damping: 15, stiffness: 110 } });
        const ghost = interpolate(t, [TB + 8, TB + 18], [0, 1], clamp);
        return (
          <>
            {/* UZ */}
            <div style={{ position: "absolute", left: uz.x, top: uz.y }}>
              <WaveFlag src={F("uz.jpg")} w={uz.w} h={uz.h} t={t} at={4} amp={lerp(12, 6, m)} />
            </div>
            <div style={{ position: "absolute", left: lerp(720, 40, m), top: lerp(110, 410, m) }}>
              <Medal n={4} t={t} at={r(67.42)} s={lerp(150, 96, m)} />
            </div>
            <div style={{ position: "absolute", left: lerp(110, 520, m), top: lerp(400, 385, m), fontWeight: 900, fontSize: lerp(52, 44, m), color: D.ink, opacity: interpolate(t, [6, 14], [0, 1], clamp) }}>
              {N("O'zbekiston")}
            </div>
            <div style={{ position: "absolute", left: 520, top: 450, display: "flex", flexDirection: "column", gap: 8 }}>
              <Tag t={t} at={r(70.9)} ok text="qazib oladi" />
              <Tag t={t} at={r(72.82)} ok={false} text="boyitmaydi" />
            </div>
            {/* ghost ranks 2–3 */}
            <div style={{ position: "absolute", left: 60, top: 268, display: "flex", flexDirection: "column", gap: 10, opacity: ghost * 0.55 }}>
              {[2, 3].map((n) => (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: 18 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 23, border: `3px dashed ${D.mute}`, color: D.mute, fontWeight: 900, fontSize: 24, display: "flex", alignItems: "center", justifyContent: "center" }}>{n}</div>
                  <div style={{ width: 280, height: 8, borderRadius: 4, background: "rgba(27,42,107,0.18)" }} />
                </div>
              ))}
            </div>
            {/* KZ */}
            {t >= TB && (
              <>
                <div style={{ position: "absolute", left: 170, top: 40, transform: `translateX(${(1 - kzIn) * 760}px) perspective(900px) rotateY(${(1 - Math.min(kzIn, 1)) * -55}deg)`, opacity: Math.min(1, kzIn * 2) }}>
                  <WaveFlag src={F("kz.jpg")} w={300} h={170} t={t} at={TB} amp={8} />
                </div>
                <div style={{ position: "absolute", left: 40, top: 76 }}>
                  <Medal n={1} t={t} at={r(70.48)} s={104} />
                </div>
                <div style={{ position: "absolute", left: 520, top: 44, fontWeight: 900, fontSize: 44, color: D.ink, opacity: Math.min(1, kzIn) }}>
                  {N("Qozog'iston")}
                </div>
                <div style={{ position: "absolute", left: 520, top: 108, display: "flex", flexDirection: "column", gap: 8 }}>
                  <Tag t={t} at={r(70.9) + 4} ok text="qazib oladi" />
                  <Tag t={t} at={r(72.82) + 4} ok={false} text="boyitmaydi" />
                </div>
              </>
            )}
          </>
        );
      }}
    </Paper>
  );
};

// ── 9. three different concepts ───────────────────────────────────────────────
const Concepts = () => {
  const A = sec(74.16);
  const r = (s: number) => sec(s) - A;
  return (
    <Paper a={A} b={sec(76.9)} top={CT} h={210} tab="Boshqa-boshqa tushunchalar">
      {(t) => {
        const chip = (txt: string, at: number) => {
          const p = pop(t, at);
          return <div style={{ background: D.navy, color: "white", borderRadius: 16, padding: "14px 24px", fontWeight: 800, fontSize: 34, transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>{N(txt)}</div>;
        };
        const ne = (at: number) => <div style={{ fontFamily: CAVEAT, fontWeight: 700, fontSize: 64, color: D.blue, opacity: interpolate(t, [at, at + 6], [0, 1], clamp) }}>≠</div>;
        return (
          <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center", alignItems: "center", gap: 14 }}>
            {chip("Qazib olish", r(74.86))}
            {ne(r(75.0))}
            {chip("Boyitish", 2)}
            {ne(r(75.7))}
            {chip("Zaxira", r(75.66))}
          </div>
        );
      }}
    </Paper>
  );
};

// ── subscribe icon (last 5 s, no CTA text) ────────────────────────────────────
const SubIcon = () => {
  const f = useCurrentFrame();
  const A = DOSKA53_DURATION - 5 * FPS + 6;
  if (f < A) return null;
  const t = f - A;
  const inP = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const PX = [-110, 0, 140], TAP = [14, 24, 36];
  const cx = interpolate(t, [1, TAP[0], TAP[0] + 2, TAP[1], TAP[1] + 2, TAP[2]], [260, PX[0], PX[0], PX[1], PX[1], PX[2] + 40], { ...clamp, easing: EASE });
  const cy = interpolate(t, [1, TAP[0]], [220, 30], { ...clamp, easing: EASE });
  const press = (i: number) => {
    const d = t - TAP[i];
    return d >= 0 && d < 6 ? 1 - Math.sin((d / 6) * Math.PI) * 0.18 : 1;
  };
  const liked = t >= TAP[1];
  const subbed = t >= TAP[2] + 2;
  const hp = liked ? spring({ frame: t - TAP[1], fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: 1400, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6), fontFamily: INTER }}>
      <div style={{ position: "relative", background: "white", borderRadius: 22, padding: "12px 14px", display: "flex", alignItems: "center", gap: 14, boxShadow: "0 14px 40px rgba(0,0,0,0.35)" }}>
        <div style={{ transform: `scale(${press(0)})` }}><Plane s={52} /></div>
        <div style={{ transform: `scale(${press(1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.25 : 1)})` }}>
          <Heart s={56} col={liked ? "#e8304a" : "#f07ba0"} />
        </div>
        <div style={{ fontWeight: 700, fontSize: 30, color: "white", padding: "13px 24px", borderRadius: 14, minWidth: 240, textAlign: "center", background: subbed ? "#a9a9a9" : "#2731d6", transform: `scale(${press(2)})` }}>
          {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
        </div>
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 3, TAP[2] + 6, TAP[2] + 10], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions only where no card is on screen ──────────────────────────────────
const CH: [number, number, string][] = [
  [38.25, 39.68, "Uning holati boshqacha bo'lishi kerak."],
  [59.66, 62.0, "Shuning uchun ham atom elektr stansiyalari"],
  [62.0, 65.45, "har qanday davlat uchun, tinch maqsadda ishlatilsa,"],
  [65.45, 66.68, "juda effektiv hisoblanadi."],
  [76.94, 79.55, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang!"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: sec(a), to: sec(b), text }));
const STEPS = [0, 5.8, 17.84, 25.08, 31.96, 39.7, 51.68, 66.7].map(sec);

const Plate = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, DOSKA53_DURATION], [1.0, 1.035], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 700px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Doska53: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <DoskaHeader topic="Uran va AES" steps={STEPS} end={DOSKA53_DURATION - 5 * FPS} />
    <Question />
    <Isotopes />
    <Path />
    <Enrich />
    <Plants />
    <Chain />
    <Energy />
    <Ranking />
    <Concepts />
    <SubIcon />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={42} />
  </AbsoluteFill>
);

