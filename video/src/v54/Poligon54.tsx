import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { Plane, Heart, Hand } from "../v40/Kanal40";
import { MAP_W, MAP_H, SITE, SHAPES } from "./map54";

/**
 * v54 — kadrlar/44 "Semipalatinsk poligoni" — dark documentary style.
 * Real Semipalatinsk footage (Wikimedia Commons, CC BY 3.0) for the site, the fused soil, the dosimeter
 * and Lake Chagan; the opening explosion is a US test (public domain) and is labelled as an illustration.
 * Map from Natural Earth (public domain). Speaker footage is not graded.
 */
const F = (p: string) => staticFile(`v54/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const POLIGON54_DURATION = 1680;
const CT = 1040; // card top (chin ≤ ~956)
const CAP_TOP = 1010;
const BG = "#07090f";
const RED = "#e0413a";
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
const Broll: React.FC<{ a: number; b: number; src: string; off?: number; push?: [number, number]; children?: (t: number) => React.ReactNode }> = ({ a, b, src, off = 0, push = [1.02, 1.1], children }) => (
  <Sequence from={s(a)} durationInFrames={s(b) - s(a)}>
    <BrollIn len={s(b) - s(a)} src={src} off={off} push={push}>{children}</BrollIn>
  </Sequence>
);
const BrollIn: React.FC<{ len: number; src: string; off: number; push: [number, number]; children?: (t: number) => React.ReactNode }> = ({ len, src, off, push, children }) => {
  const t = useCurrentFrame();
  const z = interpolate(t, [0, len], push, clamp);
  const o = interpolate(t, [0, 5], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ transform: `scale(${z})`, opacity: o }}>
        <Video src={F(src)} muted trimBefore={s(off)} />
      </AbsoluteFill>
      <Vignette />
      <Brackets o={interpolate(t, [2, 10], [0, 1], clamp)} />
      {children?.(t)}
    </AbsoluteFill>
  );
};

/** short film-flash on cuts */
const FLASHES = [2.93, 10.3, 20.72, 37.16, 42.6, 50.72];
const Flash = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const c of FLASHES) {
    const d = f - s(c);
    if (d >= -1 && d < 7) o = Math.max(o, interpolate(d, [-1, 0, 6], [0, 0.55, 0], clamp));
  }
  return o > 0 ? <AbsoluteFill style={{ background: "linear-gradient(120deg, rgba(255,236,214,1), rgba(255,255,255,1) 50%, rgba(214,226,255,1))", opacity: o }} /> : null;
};

// ── A. opening explosion (illustration) ───────────────────────────────────────
const Boom = () => {
  const f = useCurrentFrame();
  if (f >= s(2.93)) return null;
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
      <Vignette />
      <AbsoluteFill style={{ background: "white", opacity: flash }} />
      <div style={{ position: "absolute", left: 80, top: 180, ...MONO, fontSize: 20, fontWeight: 700, color: "rgba(255,255,255,0.8)", opacity: interpolate(f, [12, 20], [0, 1], clamp) }}>
        {N("Illyustratsiya · AQSh yadro sinovi, Nevada, 1953")}
      </div>
    </AbsoluteFill>
  );
};

// ── B. map: Kazakhstan → Semipalatinsk, 29 avgust 1949 ────────────────────────
const LABELS: [string, number, number, number][] = [
  ["Qozog'iston", 470, 300, 30],
  ["O'zbekiston", 360, 560, 22],
  ["Rossiya", 330, 80, 22],
  ["Xitoy", 900, 650, 22],
];
const MapScene = () => {
  const f = useCurrentFrame();
  const A = s(2.93), B = s(10.3);
  if (f < A || f >= B) return null;
  const t = f - A;
  const r = (x: number) => s(x) - A;
  const z = interpolate(t, [r(4.2), r(8.6)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const sc = 1 + z * 1.9;
  const cx = SITE.x + (540 - SITE.x) * z, cy = SITE.y + (380 - SITE.y) * z;
  const kz = interpolate(t, [r(3.0), r(3.8)], [0, 1], clamp);
  const mk = pop(t, r(4.6));
  const pulse = (t % 36) / 36;
  const coord = "50°07′ N · 78°43′ E";
  const nC = Math.floor(interpolate(t, [r(5.0), r(6.2)], [0, coord.length], clamp));
  const yr = pop(t, r(3.48));
  const dt = interpolate(t, [r(4.86), r(5.4)], [0, 1], { ...clamp, easing: EASE });
  const rds = interpolate(t, [r(6.2), r(6.8)], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(f, [B - 6, B], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: BG, opacity: interpolate(t, [0, 6], [0, 1], clamp) * out }}>
      <div style={{ position: "absolute", left: 0, top: 260, width: MAP_W, height: MAP_H, overflow: "hidden" }}>
        <svg width={MAP_W} height={MAP_H} viewBox={`0 0 ${MAP_W} ${MAP_H}`}>
          <g transform={`translate(${cx - SITE.x * sc} ${cy - SITE.y * sc}) scale(${sc})`}>
            {Object.entries(SHAPES).map(([k, d]) => (
              <path key={k} d={d} fill={k === "KAZ" ? `rgba(224,65,58,${0.08 + 0.14 * kz})` : "rgba(255,255,255,0.035)"} stroke={k === "KAZ" ? `rgba(255,120,110,${0.35 + 0.6 * kz})` : "rgba(170,180,205,0.35)"} strokeWidth={k === "KAZ" ? 2.2 : 1.2} vectorEffect="non-scaling-stroke" />
            ))}
            {LABELS.map(([n, x, y, fs]) => (
              <text key={n} x={x} y={y} textAnchor="middle" fontFamily={INTER} fontWeight={800} fontSize={fs / sc} letterSpacing={4 / sc} fill={n === "Qozog'iston" ? "rgba(255,255,255,0.9)" : "rgba(200,206,222,0.45)"} opacity={n === "Qozog'iston" ? kz : 1 - z * 0.7}>
                {N(n).toUpperCase()}
              </text>
            ))}
            {mk > 0 && (
              <g transform={`translate(${SITE.x} ${SITE.y}) scale(${1 / sc})`}>
                {[0, 0.5].map((o) => {
                  const p = (pulse + o) % 1;
                  return <circle key={o} r={14 + p * 60} fill="none" stroke={RED} strokeWidth={3} opacity={(1 - p) * 0.8 * Math.min(mk, 1)} />;
                })}
                <circle r={13 * mk} fill={RED} />
                <circle r={5 * mk} fill="white" />
              </g>
            )}
          </g>
        </svg>
        {/* leader + coordinates */}
        <div style={{ position: "absolute", left: 590, top: 300, opacity: z, fontFamily: INTER, color: "white" }}>
          <div style={{ width: 2, height: 60, background: "rgba(255,255,255,0.6)", position: "absolute", left: -26, top: 40, transform: "rotate(40deg)" }} />
          <div style={{ fontSize: 30, fontWeight: 800, letterSpacing: 1 }}>{N("SEMIPALATINSK")}</div>
          <div style={{ ...MONO, fontSize: 20, fontWeight: 600, color: GREY }}>{N("yadro sinov poligoni")}</div>
        </div>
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
  <Card a={13.84} b={18.6} h={330}>
    {(t) => {
      const k = interpolate(t, [6, 20], [0, 1], { ...clamp, easing: EASE });
      const r = (x: number) => s(x) - s(13.84);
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
  <Card a={18.68} b={20.7} h={420}>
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
        <div style={{ fontSize: 24, fontWeight: 500, color: GREY, marginTop: 22, opacity: interpolate(t, [30, 40], [0, 1], clamp) }}>
          {N("Ko'pincha «500 ga yaqin» deyiladi")}
        </div>
      </div>
    )}
  </Card>
);

// ── F. closure 1991: decree + timeline ───────────────────────────────────────
const ClosureCard = () => (
  <Card a={24.36} b={37.04} h={640}>
    {(t) => {
      const r = (x: number) => s(x) - s(24.36);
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
              <div style={{ position: "absolute", left: 0, top: 96, height: 6, borderRadius: 3, width: `${prog * 100}%`, background: `linear-gradient(90deg, ${RED}, #ff8a7a)` }} />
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
  const A = s(44.9), B = s(48.12);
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
          return <div key={n} style={{ fontSize: 34, fontWeight: 800, padding: "8px 20px", borderRadius: 12, background: "rgba(224,65,58,0.16)", border: `2px solid ${RED}`, transform: `scale(${p})`, opacity: Math.min(1, p * 2) }}>{N(n)}</div>;
        })}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <rect x={0} y={GROUND} width={1080} height={110} fill="#3a2f26" />
        <rect x={0} y={GROUND + 110} width={1080} height={160} fill="#2b231d" />
        <rect x={0} y={GROUND + 270} width={1080} height={200} fill="#1d1814" />
        <line x1={0} x2={1080} y1={GROUND} y2={GROUND} stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
        {parts.map((p, i) => (
          <g key={i} opacity={Math.max(0, p.o)}>
            <circle cx={p.x} cy={p.y} r={p.r * 2.4} fill="rgba(224,65,58,0.18)" />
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
  <Card a={48.12} b={50.7} h={420}>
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
              <polyline points={pts.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke="#ff8a7a" strokeWidth={5} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
              <circle cx={nowX} cy={nowY} r={10 * (p > 0.6 ? 1 : 0)} fill="white" />
              <text x={0} y={H + 32} fontFamily={INTER} fontWeight={700} fontSize={22} fill={GREY}>1991</text>
              <text x={nowX} y={H + 32} textAnchor="middle" fontFamily={INTER} fontWeight={700} fontSize={22} fill="white" opacity={p > 0.6 ? 1 : 0}>{N("bugun")}</text>
            </svg>
            <div style={{ opacity: interpolate(t, [24, 34], [0, 1], clamp) }}>
              <div style={{ fontSize: 30, fontWeight: 800 }}>Cs-137</div>
              <div style={{ fontSize: 64, fontWeight: 900, color: "#ff8a7a", lineHeight: 1 }}>≈45%</div>
              <div style={{ fontSize: 22, fontWeight: 500, color: GREY }}>{N("hali qolgan")}</div>
            </div>
          </div>
        </div>
      );
    }}
  </Card>
);

// ── subscribe (last 5 s, clean) ──────────────────────────────────────────────
const SubIcon = () => {
  const f = useCurrentFrame();
  const A = POLIGON54_DURATION - 5 * FPS + 6;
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
  const out = interpolate(f, [POLIGON54_DURATION - 14, POLIGON54_DURATION - 2], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: 1330, left: 0, right: 0, display: "flex", justifyContent: "center", transform: `scale(${0.7 + 0.3 * inP})`, opacity: Math.min(1, inP * 1.6) * out, fontFamily: INTER }}>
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
  [20.72, 24.3, "SSSRning birinchi atom bombasi aynan shu yerda portlatilgan."],
  [37.16, 40.1, "O'sha yerdagi atom bombasi sinovlari to'xtatilgan."],
  [40.18, 42.55, "Hozirgi kunda uning natijalari ko'rinib kelyapti:"],
  [42.6, 44.88, "aholi orasida kasalliklar paydo bo'lishi,"],
  [50.74, 53.32, "Videomiz foydali bo'lsa, obuna bo'lishni unutmang."],
  [53.36, 56.0, "Savollaringiz bo'lsa, yozib qoldiring — javob beramiz."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a), to: s(b), text }));

const Speaker = () => {
  const f = useCurrentFrame();
  const z = interpolate(f, [0, POLIGON54_DURATION], [1.0, 1.04], clamp);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 650px" }}>
      <Video src={F("plate.mp4")} muted />
    </AbsoluteFill>
  );
};

export const Poligon54: React.FC = () => {
  const f = useCurrentFrame();
  const black = interpolate(f, [POLIGON54_DURATION - 14, POLIGON54_DURATION - 1], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Speaker />
      <Boom />
      <MapScene />
      <Broll a={10.3} b={13.84} src="steppe.mp4">
        {(t) => (
          <>
            <Label t={t} kicker="50°07′ N · 78°43′ E" title="Semipalatinsk poligoni" sub="Qozog'iston · ≈ 18 500 km²" />
            <Credit text={COMMONS} />
          </>
        )}
      </Broll>
      <PolygonCard />
      <CounterCard />
      <Broll a={20.72} b={24.36} src="rock.mp4" off={1.5}>
        {(t) => (
          <>
            <Label t={t} kicker="RDS-1 · «ground zero» · bugun" title="Birinchi bomba portlagan nuqta" sub="Erib, shishaga aylangan tuproq bo'laklari" />
            <Credit text={COMMONS} />
          </>
        )}
      </Broll>
      <ClosureCard />
      <Broll a={37.16} b={42.6} src="lake.mp4" off={2}>
        {(t) => (
          <>
            <Label t={t} kicker="Chagan · «atom ko'li»" title="Portlashdan qolgan krater-ko'l" sub="1965-yil 15-yanvar, yer ostidagi portlash" />
            <Credit text={COMMONS} />
          </>
        )}
      </Broll>
      <Broll a={42.6} b={44.9} src="dosi.mp4" off={1.2} push={[1.04, 1.12]}>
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
      <Broll a={50.72} b={56.0} src="wide.mp4" push={[1.0, 1.08]}>
        {(t) => (
          <>
            <Label t={t} kicker="Semipalatinsk · bugun" title="Yopilganiga 30 yildan oshdi" />
            <Credit text={COMMONS} />
          </>
        )}
      </Broll>
      <Flash />
      <SubIcon />
      <StyleCaptions phrases={PHRASES} top={CAP_TOP} size={40} />
      <AbsoluteFill style={{ background: "black", opacity: black }} />
    </AbsoluteFill>
  );
};
