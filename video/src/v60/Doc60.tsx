import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { Plane, Heart, Hand } from "../v40/Kanal40";
import { Watermark } from "../shared/Watermark";
import GTJ from "../v57/globetrack.json";
import SPJ from "./spread.json";

/**
 * v60 — Semipalatinsk, voice-over documentary (no presenter). Narration = footage/v60/vo.mp3 placed at +0.5 s.
 * Visuals: real-Earth globe, terrain map, 456-dot site map, archival Commons clips, motion graphics.
 */
const FPS = 30;
const N = toNewAlphabet;
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const DOC60_DURATION = 3075;
const BG = "#05070d";
const ACC = "#5bb4ff";
const HOT = "#ff6a5f";
const GREY = "#a7b0c2";
const MONO: React.CSSProperties = { fontFamily: INTER, fontVariantNumeric: "tabular-nums", letterSpacing: 3, textTransform: "uppercase" };
const GT = GTJ as number[][];
const SP = SPJ as Record<string, number[]>;
const P = (p: string) => staticFile(p);
const pop = (t: number, at: number) => (t < at ? 0 : spring({ frame: t - at, fps: FPS, config: { damping: 14, stiffness: 170 } }));
const COMMONS = "Haqiqiy kadr · Semipalatinsk · Wikimedia Commons, CC BY 3.0";
const NEVADA = "Illyustratsiya · AQSh yadro sinovi, Nevada, 1953 · public domain";

// ── shared pieces ─────────────────────────────────────────────────────────────
const Vignette = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.6) 100%)" }} />;
const Grain: React.FC<{ o?: number }> = ({ o = 0.08 }) => {
  const f = useCurrentFrame();
  return <Img src={P(`v54/grain${Math.floor(f / 2) % 4}.png`)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity: o, mixBlendMode: "overlay" }} />;
};
const Credit: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: "absolute", right: 60, bottom: 60, fontFamily: INTER, fontSize: 18, fontWeight: 500, color: "rgba(255,255,255,0.55)" }}>{N(text)}</div>
);
const Kicker: React.FC<{ t: number; text: string; top?: number; left?: number }> = ({ t, text, top = 200, left = 80 }) => {
  const k = interpolate(t, [3, 14], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ position: "absolute", left, top, ...MONO, fontSize: 24, fontWeight: 800, color: ACC, opacity: k, display: "flex", alignItems: "center", gap: 12, textShadow: "0 2px 10px rgba(0,0,0,0.7)" }}>
      <span style={{ width: 12, height: 12, borderRadius: 6, background: ACC, boxShadow: `0 0 12px ${ACC}` }} />
      {N(text)}
    </div>
  );
};
const Title: React.FC<{ t: number; at?: number; text: string; top?: number; size?: number; color?: string }> = ({ t, at = 6, text, top = 250, size = 72, color = "white" }) => {
  const k = interpolate(t, [at, at + 14], [0, 1], { ...clamp, easing: EASE });
  return <div style={{ position: "absolute", left: 80, right: 80, top, fontFamily: INTER, fontWeight: 900, fontSize: size, lineHeight: 1.04, color, clipPath: `inset(-10% ${(1 - k) * 100}% -10% 0)`, textShadow: "0 6px 26px rgba(0,0,0,0.6)" }}>{N(text)}</div>;
};
/** outlined kinetic word */
const KWord: React.FC<{ t: number; w: string; top?: number; at?: number; size?: number }> = ({ t, w, top = 820, at = 4, size }) => {
  const L = N(w).split("");
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, display: "flex", justifyContent: "center", fontFamily: INTER, fontWeight: 900, fontSize: size ?? (L.length > 9 ? 110 : 140), letterSpacing: 6 }}>
      {L.map((c, i) => {
        const p = interpolate(t, [at + i * 2, at + 12 + i * 2], [0, 1], { ...clamp, easing: EASE });
        return <span key={i} style={{ color: "transparent", WebkitTextStroke: "3px rgba(255,255,255,0.9)", opacity: p, transform: `translateY(${(1 - p) * 70}px)`, display: "inline-block", whiteSpace: "pre" }}>{c}</span>;
      })}
    </div>
  );
};
/** a scene window: renders children with local frame t, fades in/out */
const Scene: React.FC<{ a: number; b: number; children: (t: number) => React.ReactNode; fade?: number; bg?: string }> = ({ a, b, children, fade = 5, bg = BG }) => {
  const f = useCurrentFrame();
  if (f < s(a) || f >= s(b)) return null;
  const t = f - s(a);
  const o = interpolate(f, [s(a), s(a) + fade, s(b) - 3, s(b)], [0, 1, 1, 0.0], clamp);
  return <AbsoluteFill style={{ background: bg, opacity: Math.max(o, 0.001) }}>{children(t)}</AbsoluteFill>;
};
/** clip that starts with the scene; push-in, slam on entry */
const Clip: React.FC<{ a: number; src: string; off?: number; rate?: number; push?: [number, number]; len: number }> = ({ a, src, off = 0, rate = 1, push = [1.04, 1.12], len }) => {
  const f = useCurrentFrame();
  const t = f - s(a);
  const m = interpolate(t, [0, 7], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const z = interpolate(t, [0, len], push, clamp) + (1 - m) * 0.18;
  return (
    <AbsoluteFill style={{ transform: `scale(${z})` }}>
      <Sequence from={s(a)} layout="none">
        <Video src={P(src)} muted trimBefore={s(off)} playbackRate={rate} />
      </Sequence>
    </AbsoluteFill>
  );
};
const Gradients = () => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.6), rgba(0,0,0,0) 30%)" }} />
    <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.7), rgba(0,0,0,0) 32%)" }} />
  </>
);

// ── A. 0–3.9  explosion + date ────────────────────────────────────────────────
const SA = 0, SB = 3.9;
const Boom = () => (
  <Scene a={SA} b={SB} fade={1} bg="black">
    {(t) => {
      const sh = t > 2 && t < 24 ? (1 - (t - 2) / 22) * 12 : 0;
      const flash = interpolate(t, [1, 3, 12], [0, 0.9, 0], clamp);
      const d = interpolate(t, [s(1.6), s(2.2)], [0, 1], { ...clamp, easing: EASE });
      const y = pop(t, s(0.6));
      return (
        <>
          <AbsoluteFill style={{ transform: `translate(${Math.sin(t * 2.1) * sh}px, ${Math.cos(t * 2.9) * sh}px) scale(${interpolate(t, [0, 117], [1.14, 1.02], clamp)})` }}>
            <Video src={P("v54/boom.mp4")} muted />
          </AbsoluteFill>
          <Vignette />
          <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(0,0,0,0.75), rgba(0,0,0,0) 45%)" }} />
          <AbsoluteFill style={{ background: "white", opacity: flash }} />
          <div style={{ position: "absolute", left: 80, top: 1150, fontFamily: INTER, color: "white", textShadow: "0 6px 30px rgba(0,0,0,0.6)" }}>
            <div style={{ fontSize: 230, fontWeight: 900, lineHeight: 0.9, letterSpacing: -6, transform: `translateY(${(1 - Math.min(y, 1)) * 80}px)`, opacity: Math.min(1, y * 1.6) }}>1949</div>
            <div style={{ fontSize: 92, fontWeight: 900, marginTop: 10, clipPath: `inset(-10% ${(1 - d) * 100}% -10% 0)` }}>{N("29 AVGUST")}</div>
          </div>
          <Credit text={NEVADA} />
        </>
      );
    }}
  </Scene>
);

// ── B. 3.9–8.1  globe → Kazakhstan ───────────────────────────────────────────
const NBL: [string, boolean][] = [["O'ZBEKISTON", true], ["QIRG'IZISTON", false], ["TURKMANISTON", false], ["TOJIKISTON", false], ["ROSSIYA", false], ["XITOY", false], ["MONG'OLIYA", false]];
const GlobeLabels: React.FC<{ gi: number; kz: number; nb: number }> = ({ gi, kz, nb }) => {
  const tr = GT[Math.max(0, Math.min(GT.length - 1, gi))];
  return (
    <>
      <div style={{ position: "absolute", left: tr[2], top: tr[3], transform: "translate(-50%,-50%)", opacity: kz, fontFamily: INTER, fontWeight: 800, fontSize: 34, letterSpacing: 10, color: "white", textShadow: "0 2px 14px rgba(0,0,0,0.85)" }}>{N("QOZOG'ISTON")}</div>
      {NBL.map(([name, big], j) => {
        const lx = tr[6 + j * 3], ly = tr[7 + j * 3], lc = tr[8 + j * 3];
        if (lc < 0.15 || lx < 40 || lx > 1040 || ly < 120 || ly > 1400) return null;
        return <div key={name} style={{ position: "absolute", left: lx, top: ly, transform: "translate(-50%,-50%)", opacity: nb, fontFamily: INTER, fontWeight: big ? 800 : 700, fontSize: big ? 26 : 21, letterSpacing: 6, color: big ? "white" : "rgba(255,255,255,0.82)", textShadow: "0 2px 10px rgba(0,0,0,0.9)", whiteSpace: "nowrap" }}>{N(name)}</div>;
      })}
    </>
  );
};
const GA = 3.9, GB = 8.1;
const Globe1 = () => (
  <Scene a={GA} b={GB} fade={6} bg="black">
    {(t) => (
      <>
        <Sequence from={s(GA)} layout="none">
          <Video src={P("v57/globe.mp4")} muted />
        </Sequence>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0) 25%)" }} />
        <GlobeLabels gi={t} kz={interpolate(t, [36, 54], [0, 1], clamp)} nb={interpolate(t, [62, 80], [0, 1], clamp)} />
        <Kicker t={t} text="SSSR · ilk atom bombasi" />
        <Credit text="Yer tasviri: NASA Blue Marble · relyef: AWS Terrain Tiles" />
      </>
    )}
  </Scene>
);

// ── C1. 8.1–10.8 mushroom: "oddiy sinov emas" ────────────────────────────────
const Mush = () => (
  <Scene a={8.1} b={10.85} fade={2}>
    {(t) => (
      <>
        <Clip a={8.1} src="v60/mush.mp4" off={2.6} push={[1.0, 1.08]} len={s(2.75)} />
        <Vignette />
        <Gradients />
        <KWord t={t} w="ODDIY SINOV" top={300} at={6} size={104} />
        <KWord t={t} w="EMAS" top={430} at={22} size={140} />
        <Credit text={NEVADA} />
      </>
    )}
  </Scene>
);

// ── C2. 10.8–16.4 RDS-1 blueprint ─────────────────────────────────────────────
const Blueprint = () => (
  <Scene a={10.85} b={16.4} fade={4} bg="#071a36">
    {(t) => {
      const draw = interpolate(t, [4, 46], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
      const dim = interpolate(t, [40, 60], [0, 1], clamp);
      const spec = (i: number) => interpolate(t, [60 + i * 12, 72 + i * 12], [0, 1], { ...clamp, easing: EASE });
      const grid = Array.from({ length: 40 }, (_, i) => i * 60);
      return (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            {grid.map((g) => <line key={`v${g}`} x1={g} y1={0} x2={g} y2={1920} stroke="rgba(140,190,255,0.10)" strokeWidth={g % 300 === 0 ? 2 : 1} />)}
            {grid.map((g) => <line key={`h${g}`} x1={0} y1={g} x2={1080} y2={g} stroke="rgba(140,190,255,0.10)" strokeWidth={g % 300 === 0 ? 2 : 1} />)}
            <g transform="translate(540 860) rotate(-90)" fill="none" stroke="#cfe6ff" strokeWidth={4} strokeLinejoin="round">
              {/* RDS-1 casing silhouette (schematic) */}
              <path pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} d="M-330 0 C-330 -150 -220 -250 -40 -250 C160 -250 250 -180 300 -110 L420 -70 L420 70 L300 110 C250 180 160 250 -40 250 C-220 250 -330 150 -330 0 Z" />
              <path pathLength={1} strokeDasharray="1" strokeDashoffset={1 - draw} d="M420 -120 L470 -170 L470 170 L420 120 Z M330 -200 L420 -120 M330 200 L420 120" />
              <circle cx={-40} cy={0} r={130 * draw} stroke="rgba(207,230,255,0.5)" strokeDasharray="10 10" />
              <circle cx={-40} cy={0} r={60 * draw} stroke="rgba(207,230,255,0.5)" />
            </g>
            {/* dimension lines */}
            <g opacity={dim} stroke="#8fc4ff" strokeWidth={2} fill="#8fc4ff" fontFamily={INTER} fontWeight={700} fontSize={30}>
              <line x1={860} y1={390} x2={860} y2={1330} />
              <line x1={840} y1={390} x2={880} y2={390} />
              <line x1={840} y1={1330} x2={880} y2={1330} />
              <text x={890} y={870} stroke="none">≈ 3,3 m</text>
              <line x1={290} y1={1430} x2={790} y2={1430} />
              <text x={470} y={1480} stroke="none">≈ 1,5 m</text>
            </g>
          </svg>
          <Kicker t={t} text="Sxema · RDS-1" top={170} />
          <div style={{ position: "absolute", left: 80, top: 1540, right: 80, display: "flex", gap: 16, fontFamily: INTER, color: "white" }}>
            {[
              ["22 kt", "quvvati"],
              ["≈ 4,7 t", "og'irligi"],
              ["1949", "sinov yili"],
            ].map(([v, l], i) => (
              <div key={i} style={{ flex: 1, border: "1.5px solid rgba(143,196,255,0.5)", borderRadius: 16, padding: "14px 18px", background: "rgba(10,30,60,0.6)", opacity: spec(i), transform: `translateY(${(1 - spec(i)) * 20}px)` }}>
                <div style={{ fontSize: 46, fontWeight: 900 }}>{v}</div>
                <div style={{ ...MONO, fontSize: 18, fontWeight: 700, color: "#8fc4ff" }}>{N(l)}</div>
              </div>
            ))}
          </div>
        </>
      );
    }}
  </Scene>
);

// ── D. 16.4–22.4 globe zoom to the polygon ────────────────────────────────────
const G2A = 16.4, G2B = 22.42, G2OFF = 4.1, G2RATE = 0.55;
const Globe2 = () => (
  <Scene a={G2A} b={G2B} fade={5} bg="black">
    {(t) => {
      const gi = Math.min(GT.length - 1, Math.round(s(G2OFF) + t * G2RATE));
      const tr = GT[gi];
      const [sx, sy] = tr;
      const mk = pop(t, 30);
      const bh = 300 * interpolate(t, [36, 60], [0, 1], { ...clamp, easing: EASE });
      const lab = interpolate(t, [50, 66], [0, 1], { ...clamp, easing: EASE });
      const pulse = (t % 36) / 36;
      const coord = "50°07′ N · 78°43′ E";
      const nC = Math.floor(interpolate(t, [20, 60], [0, coord.length], clamp));
      return (
        <>
          <Sequence from={s(G2A)} layout="none">
            <Video src={P("v57/globe.mp4")} muted trimBefore={s(G2OFF)} playbackRate={G2RATE} />
          </Sequence>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.45), rgba(0,0,0,0) 25%)" }} />
          {[0, 0.5].map((o) => {
            const p = (pulse + o) % 1;
            return <div key={o} style={{ position: "absolute", left: sx, top: sy, width: 28 + p * 150, height: (28 + p * 150) * 0.55, transform: "translate(-50%,-50%)", borderRadius: "50%", border: `3px solid ${ACC}`, opacity: (1 - p) * 0.9 * Math.min(mk, 1) }} />;
          })}
          <div style={{ position: "absolute", left: sx - 4, top: sy - bh, width: 8, height: bh, borderRadius: 4, background: "linear-gradient(0deg, rgba(160,220,255,1), rgba(160,220,255,0))", boxShadow: "0 0 26px rgba(120,190,255,0.9)" }} />
          <div style={{ position: "absolute", left: sx, top: sy, width: 22 * mk, height: 22 * mk, transform: "translate(-50%,-50%)", borderRadius: "50%", background: "white", boxShadow: `0 0 24px ${ACC}` }} />
          <div style={{ position: "absolute", left: sx + 28, top: sy - bh - 12, opacity: lab, fontFamily: INTER, color: "white", textShadow: "0 3px 12px rgba(0,0,0,0.85)" }}>
            <div style={{ fontSize: 36, fontWeight: 800 }}>{N("SEMIPALATINSK")}</div>
            <div style={{ ...MONO, fontSize: 20, fontWeight: 600, color: "#cfe6ff" }}>{N("yadro sinov poligoni")}</div>
          </div>
          <div style={{ position: "absolute", left: 80, top: 200, ...MONO, fontSize: 24, fontWeight: 700, color: "#cfe6ff", textShadow: "0 2px 8px rgba(0,0,0,0.8)" }}>{coord.slice(0, nC)}</div>
          <Credit text="Yer tasviri: NASA Blue Marble · relyef: AWS Terrain Tiles" />
        </>
      );
    }}
  </Scene>
);

// ── E. 22.4–26.8 steppe + area ───────────────────────────────────────────────
const Area = () => (
  <Scene a={22.42} b={26.84} fade={3}>
    {(t) => {
      const v = Math.round(18000 * interpolate(t, [8, 40], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }));
      return (
        <>
          <Clip a={22.42} src="v57/steppe.mp4" len={s(4.4)} />
          <Grain />
          <Vignette />
          <Gradients />
          <Kicker t={t} text="Poligon maydoni" />
          <div style={{ position: "absolute", left: 80, top: 250, fontFamily: INTER, color: "white", textShadow: "0 6px 26px rgba(0,0,0,0.6)" }}>
            <div style={{ fontSize: 150, fontWeight: 900, lineHeight: 1, fontVariantNumeric: "tabular-nums", letterSpacing: -3 }}>{v.toLocaleString("ru-RU").replace(/\u00a0/g, " ")}+</div>
            <div style={{ fontSize: 46, fontWeight: 800, marginTop: 6 }}>{N("kvadrat kilometr")}</div>
          </div>
          <Credit text={COMMONS} />
        </>
      );
    }}
  </Scene>
);

// ── F. 26.8–30.4 classified file ─────────────────────────────────────────────
const Secret = () => (
  <Scene a={26.84} b={30.37} fade={3} bg="#0b0d12">
    {(t) => {
      const folder = pop(t, 2);
      const stamp = pop(t, s(28.6) - s(26.84));
      const lines = Array.from({ length: 9 }, (_, i) => interpolate(t, [8 + i * 3, 18 + i * 3], [0, 1], clamp));
      return (
        <>
          <div style={{ position: "absolute", left: 120, top: 520, width: 840, height: 900, transform: `rotate(-3deg) translateY(${(1 - Math.min(folder, 1)) * 120}px)`, opacity: Math.min(1, folder * 2) }}>
            <div style={{ position: "absolute", left: 0, top: -50, width: 300, height: 70, background: "#b89f72", borderRadius: "14px 14px 0 0" }} />
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg,#d2bc8f,#b9a174)", borderRadius: 10, boxShadow: "0 30px 70px rgba(0,0,0,0.6)" }} />
            <div style={{ position: "absolute", left: 60, top: 60, right: 60, bottom: 60, background: "#efe9dc", borderRadius: 4, padding: "50px 50px", fontFamily: INTER, color: "#2a2620" }}>
              <div style={{ fontSize: 34, fontWeight: 900, letterSpacing: 6 }}>{N("POLIGON")} · 1949</div>
              {lines.map((p, i) => <div key={i} style={{ height: 16, marginTop: 30, width: `${(55 + ((i * 37) % 40)) * p}%`, background: i % 3 === 1 ? "#2a2620" : "rgba(42,38,32,0.35)", borderRadius: 3 }} />)}
            </div>
            <div style={{ position: "absolute", left: 160, top: 360, padding: "16px 40px", border: "8px solid rgba(200,40,40,0.85)", color: "rgba(200,40,40,0.9)", fontFamily: INTER, fontWeight: 900, fontSize: 96, letterSpacing: 10, transform: `rotate(-14deg) scale(${1.8 - 0.8 * Math.min(stamp, 1)})`, opacity: Math.min(1, stamp * 2) }}>{N("MAXFIY")}</div>
          </div>
          <Title t={t} at={4} text="Uzoq yillar sir saqlandi" top={250} size={70} />
        </>
      );
    }}
  </Scene>
);

// ── G. 30.4–40.3 456 tests on the terrain map ────────────────────────────────
const Tests = () => (
  <Scene a={30.37} b={40.3} fade={4} bg="black">
    {(t) => {
      const n = Math.round(456 * interpolate(t, [15, 132], [0, 1], clamp));
      const k116 = interpolate(t, [172, 184], [0, 1], { ...clamp, easing: EASE });
      return (
        <>
          <Sequence from={s(30.37)} layout="none">
            <Video src={P("v60/site2.mp4")} muted />
          </Sequence>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.65), rgba(0,0,0,0) 40%)" }} />
          <Kicker t={t} text="1949 – 1989 · rasmiy hisob" />
          <div style={{ position: "absolute", left: 80, top: 240, fontFamily: INTER, color: "white", textShadow: "0 4px 24px rgba(0,0,0,0.6)" }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
              <div style={{ fontSize: 210, fontWeight: 900, lineHeight: 1, letterSpacing: -6, fontVariantNumeric: "tabular-nums" }}>{n}</div>
              <div style={{ fontSize: 44, fontWeight: 800, lineHeight: 1.1 }}>{N("ta yadro")}<br />{N("sinovi")}</div>
            </div>
            <div style={{ display: "flex", gap: 14, marginTop: 18, opacity: k116, transform: `translateY(${(1 - k116) * 20}px)` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 32, fontWeight: 800, background: "rgba(0,0,0,0.45)", borderRadius: 12, padding: "8px 16px" }}>
                <span style={{ width: 16, height: 16, borderRadius: 8, background: HOT }} />116 {N("— yer usti va havoda")}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 28, fontWeight: 700, marginTop: 10, opacity: k116 * 0.9, color: "#dfeaff" }}>
              <span style={{ width: 16, height: 16, borderRadius: 8, background: "#e6f2ff" }} />340 {N("— yer ostida")}
            </div>
          </div>
          <Credit text="Nuqtalar joylashuvi sxematik" />
        </>
      );
    }}
  </Scene>
);

// ── H. 40.3–48.7 radiation spreads beyond the site ────────────────────────────
const Spread = () => (
  <Scene a={40.3} b={48.72} fade={5} bg="black">
    {(t) => {
      const [sx, sy] = SP.site;
      const z = interpolate(t, [0, s(8.4)], [1.0, 1.12], clamp);
      const vill = (at: number) => pop(t, at);
      const tv = s(45.5) - s(40.3);
      return (
        <>
          <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: `${sx}px ${sy}px` }}>
            <Img src={P("v60/spread.png")} style={{ width: 1080, height: 1920 }} />
            {Array.from({ length: 6 }, (_, i) => {
              const p = ((t - 10 - i * 22) % 132) / 132;
              if (t < 10 + i * 22) return null;
              return <div key={i} style={{ position: "absolute", left: sx, top: sy, width: p * 1500, height: p * 1500, transform: "translate(-50%,-50%)", borderRadius: "50%", border: `4px solid rgba(255,106,95,${0.7 * (1 - p)})`, background: `radial-gradient(circle, rgba(255,106,95,0) 55%, rgba(255,106,95,${0.18 * (1 - p)}) 100%)` }} />;
            })}
            <div style={{ position: "absolute", left: sx, top: sy, width: 26, height: 26, transform: "translate(-50%,-50%)", borderRadius: "50%", background: HOT, boxShadow: `0 0 30px ${HOT}` }} />
            {(["Semey", "Kurchatov"] as const).map((nm, i) => {
              const [x, y] = SP[nm];
              const p = vill(tv + i * 6);
              return (
                <div key={nm} style={{ position: "absolute", left: x, top: y, transform: `translate(-50%,-50%) scale(${p})`, opacity: Math.min(1, p * 2) }}>
                  <div style={{ width: 16, height: 16, borderRadius: 8, background: "white", border: `3px solid ${HOT}`, margin: "0 auto" }} />
                  <div style={{ fontFamily: INTER, fontWeight: 800, fontSize: 24, color: "white", textShadow: "0 2px 8px rgba(0,0,0,0.9)", marginTop: 4, whiteSpace: "nowrap" }}>{N(nm)}</div>
                </div>
              );
            })}
          </AbsoluteFill>
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.65), rgba(0,0,0,0) 35%)" }} />
          <Kicker t={t} text="Radiatsiya" />
          <Title t={t} at={8} text="Faqat poligon bilan cheklanmadi" top={250} size={64} />
          <div style={{ position: "absolute", left: 80, top: 420, fontFamily: INTER, fontSize: 34, fontWeight: 700, color: "#ffd9d6", opacity: interpolate(t, [tv, tv + 10], [0, 1], clamp) }}>{N("→ atrofdagi qishloqlarga tarqaldi")}</div>
          <Credit text="Sxematik tasvir" />
        </>
      );
    }}
  </Scene>
);

// ── I. 48.7–51.45 hundreds of thousands of people ────────────────────────────
const People = () => (
  <Scene a={48.72} b={51.45} fade={4} bg="#0a0c14">
    {(t) => {
      const cols = 14, rows = 18;
      return (
        <>
          <div style={{ position: "absolute", left: 70, top: 520, width: 940, display: "flex", flexWrap: "wrap", gap: "10px 8px" }}>
            {Array.from({ length: cols * rows }, (_, i) => {
              const at = ((i * 37) % 60) * 0.9;
              const p = interpolate(t, [at, at + 8], [0, 1], clamp);
              return (
                <svg key={i} width={59} height={50} viewBox="0 0 40 34">
                  <circle cx={20} cy={8} r={7} fill={p > 0.5 ? HOT : "rgba(255,255,255,0.18)"} />
                  <path d="M6 34 Q6 17 20 17 Q34 17 34 34 Z" fill={p > 0.5 ? HOT : "rgba(255,255,255,0.18)"} />
                </svg>
              );
            })}
          </div>
          <Kicker t={t} text="Ta'sir" />
          <Title t={t} at={4} text="Yuz minglab insonlar" top={250} size={84} />
        </>
      );
    }}
  </Scene>
);

// ── J. 51.45–55.4 soil and nature ────────────────────────────────────────────
const Soil = () => (
  <Scene a={51.45} b={55.42} fade={4}>
    {(t) => {
      const GROUND = 900;
      const parts = Array.from({ length: 60 }, (_, i) => {
        const x = 60 + ((i * 197) % 960);
        const depth = 30 + ((i * 89) % 300);
        const st = (i % 14) * 2;
        const p = interpolate(t, [st, st + 46], [0, 1], { ...clamp, easing: Easing.out(Easing.quad) });
        return { x, y: 520 + p * (GROUND - 520 + depth), o: Math.min(1, Math.max(0, (t - st) / 6)), r: 5 + (i % 3) * 2 };
      });
      return (
        <>
          <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <linearGradient id="sky60" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0b1222" />
                <stop offset="100%" stopColor="#1b2436" />
              </linearGradient>
            </defs>
            <rect width={1080} height={GROUND} fill="url(#sky60)" />
            {Array.from({ length: 22 }, (_, i) => <path key={i} d={`M${30 + i * 48} ${GROUND} q6 -${30 + (i % 4) * 12} 14 -${46 + (i % 3) * 14}`} stroke={interpolate(t, [40, 90], [0, 1], clamp) > 0.5 ? "#6d6a4e" : "#4f8a54"} strokeWidth={4} fill="none" />)}
            <rect x={0} y={GROUND} width={1080} height={140} fill="#3a2f26" />
            <rect x={0} y={GROUND + 140} width={1080} height={200} fill="#2b231d" />
            <rect x={0} y={GROUND + 340} width={1080} height={700} fill="#1d1814" />
            {parts.map((p, i) => (
              <g key={i} opacity={p.o}>
                <circle cx={p.x} cy={p.y} r={p.r * 2.4} fill="rgba(255,106,95,0.18)" />
                <circle cx={p.x} cy={p.y} r={p.r} fill={HOT} />
              </g>
            ))}
          </svg>
          <Kicker t={t} text="Ilmiy animatsiya" />
          <Title t={t} at={4} text="Tuproq va tabiat ifloslandi" top={250} size={68} />
          <div style={{ position: "absolute", left: 80, top: 1500, display: "flex", gap: 14 }}>
            {["Tuproq", "O'simliklar", "Suv"].map((n, i) => {
              const p = pop(t, 20 + i * 10);
              return <div key={n} style={{ fontFamily: INTER, fontSize: 34, fontWeight: 800, color: "white", padding: "8px 20px", borderRadius: 12, background: "rgba(255,106,95,0.16)", border: `2px solid ${HOT}`, transform: `scale(${p})` }}>{N(n)}</div>;
            })}
          </div>
        </>
      );
    }}
  </Scene>
);

// ── K. 55.4–65.3 Chagan / atomic lake ────────────────────────────────────────
const Lake = () => (
  <>
    <Scene a={55.42} b={60.4} fade={3}>
      {(t) => (
        <>
          <Clip a={55.42} src="v57/lake.mp4" len={s(5)} push={[1.02, 1.1]} />
          <Grain />
          <Vignette />
          <Gradients />
          <Kicker t={t} text="Chagan · 1965-yil 15-yanvar" />
          <Title t={t} at={8} text="Yer osti portlashidan katta krater qoldi" top={250} size={62} />
          <Credit text={COMMONS} />
        </>
      )}
    </Scene>
    <Scene a={60.4} b={65.3} fade={2}>
      {(t) => (
        <>
          <Clip a={60.4} src="v54/lake.mp4" off={2.2} len={s(4.9)} push={[1.0, 1.08]} />
          <Grain />
          <Vignette />
          <Gradients />
          <KWord t={t} w="ATOM KO'LI" top={300} at={s(62.2) - s(60.4)} />
          <Credit text={COMMONS} />
        </>
      )}
    </Scene>
  </>
);

// ── L. 65.3–75.0 closure 1991 ────────────────────────────────────────────────
const Closure = () => (
  <Scene a={65.3} b={75.0} fade={4} bg="#0a0d16">
    {(t) => {
      const r = (x: number) => s(x) - s(65.3);
      const yr = pop(t, r(65.6));
      const day = interpolate(t, [r(67.3), r(68.3)], [0, 1], { ...clamp, easing: EASE });
      const prog = interpolate(t, [r(69.0), r(71.4)], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
      const yrs = Math.round(prog * 42);
      const doc = pop(t, r(72.0));
      const stamp = pop(t, r(73.9));
      return (
        <>
          <Kicker t={t} text="Poligon yopildi" />
          <div style={{ position: "absolute", left: 80, top: 250, fontFamily: INTER, color: "white" }}>
            <div style={{ fontSize: 210, fontWeight: 900, lineHeight: 0.9, letterSpacing: -6, transform: `scale(${Math.min(yr, 1.05)})`, transformOrigin: "left bottom" }}>1991</div>
            <div style={{ fontSize: 86, fontWeight: 900, marginTop: 8, clipPath: `inset(-10% ${(1 - day) * 100}% -10% 0)` }}>{N("29 AVGUST")}</div>
          </div>
          {/* timeline */}
          <div style={{ position: "absolute", left: 90, right: 90, top: 720, fontFamily: INTER, color: "white", opacity: interpolate(t, [r(68.8), r(69.2)], [0, 1], clamp) }}>
            <div style={{ position: "relative", height: 160 }}>
              <div style={{ position: "absolute", left: 0, right: 0, top: 80, height: 6, borderRadius: 3, background: "rgba(255,255,255,0.15)" }} />
              <div style={{ position: "absolute", left: 0, top: 80, height: 6, borderRadius: 3, width: `${prog * 100}%`, background: `linear-gradient(90deg, ${HOT}, ${ACC})` }} />
              {[0, 1].map((p) => (
                <div key={p} style={{ position: "absolute", left: `${p * 100}%`, top: 0, transform: "translateX(-50%)", textAlign: "center" }}>
                  <div style={{ fontSize: 44, fontWeight: 900 }}>{p ? 1991 : 1949}</div>
                  <div style={{ width: 24, height: 24, borderRadius: 12, background: p ? ACC : HOT, border: "4px solid white", margin: "12px auto 0" }} />
                </div>
              ))}
              <div style={{ position: "absolute", left: `${prog * 100}%`, top: 120, transform: "translateX(-50%)", fontSize: 34, fontWeight: 800, color: "#dfeaff" }}>{yrs} {N("yil")}</div>
            </div>
          </div>
          {/* decree */}
          <div style={{ position: "absolute", left: 140, top: 1000, width: 800, height: 520, background: "#efe9dc", borderRadius: 6, transform: `rotate(-2deg) translateY(${(1 - Math.min(doc, 1)) * 120}px)`, opacity: Math.min(1, doc * 2), boxShadow: "0 24px 50px rgba(0,0,0,0.6)", color: "#2a2620", padding: "44px 50px", fontFamily: INTER }}>
            <div style={{ textAlign: "center", fontSize: 44, fontWeight: 900, letterSpacing: 8 }}>{N("FARMON")}</div>
            <div style={{ textAlign: "center", fontSize: 24, fontWeight: 600, marginTop: 8 }}>{N("Qozog'iston SSR Prezidenti · № 409")}</div>
            <div style={{ textAlign: "center", fontSize: 30, fontWeight: 700, marginTop: 24, lineHeight: 1.3 }}>{N("«Semipalatinsk yadro sinov poligonini yopish to'g'risida»")}</div>
            {Array.from({ length: 5 }, (_, i) => <div key={i} style={{ height: 12, marginTop: 20, width: `${70 - i * 8}%`, background: "rgba(42,38,32,0.22)", borderRadius: 3 }} />)}
            <div style={{ position: "absolute", right: 60, bottom: 40, width: 170, height: 170, borderRadius: 85, border: "6px solid rgba(190,50,45,0.8)", color: "rgba(190,50,45,0.9)", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontSize: 26, fontWeight: 900, transform: `rotate(-14deg) scale(${1.7 - 0.7 * Math.min(stamp, 1)})`, opacity: Math.min(1, stamp * 2) }}>
              29.08<br />1991
            </div>
          </div>
        </>
      );
    }}
  </Scene>
);

// ── M. 75.0–84.7 consequences: dosimeter + decay curve ───────────────────────
const After = () => (
  <>
    <Scene a={75.0} b={78.5} fade={3}>
      {(t) => (
        <>
          <Clip a={75.0} src="v57/dosi.mp4" len={s(3.5)} push={[1.04, 1.14]} />
          <Grain />
          <Vignette />
          <Gradients />
          <Kicker t={t} text="Oqibatlar" />
          <Title t={t} at={6} text="Yopilgani bilan yo'qolmadi" top={250} size={66} />
          <Credit text={COMMONS} />
        </>
      )}
    </Scene>
    <Scene a={78.5} b={84.74} fade={4} bg="#080b14">
      {(t) => {
        const W = 860, H = 420;
        const p = interpolate(t, [10, 80], [0, 1], { ...clamp, easing: EASE });
        const pts = Array.from({ length: 101 }, (_, i) => [(i / 100) * W, H - Math.pow(0.5, (i * 1.2) / 30.1) * H * 0.92] as const);
        const now = 35 / 1.2;
        return (
          <>
            <Kicker t={t} text="Seziy-137 · yarim yemirilish ≈ 30 yil" />
            <Title t={t} at={6} text="Ta'siri yillar davomida saqlanadi" top={250} size={64} />
            <svg width={W} height={H + 60} style={{ position: "absolute", left: 110, top: 640, overflow: "visible" }}>
              {[0, 1, 2, 3].map((k) => <line key={k} x1={(k * 30 / 120) * W} y1={0} x2={(k * 30 / 120) * W} y2={H} stroke="rgba(255,255,255,0.12)" strokeWidth={2} />)}
              <line x1={0} y1={H} x2={W} y2={H} stroke="rgba(255,255,255,0.4)" strokeWidth={3} />
              <polyline points={pts.map(([x, y]) => `${x},${y}`).join(" ")} fill="none" stroke={ACC} strokeWidth={7} pathLength={1} strokeDasharray="1" strokeDashoffset={1 - p} />
              {[0, 30, 60, 90, 120].map((y) => <text key={y} x={(y / 120) * W} y={H + 44} textAnchor="middle" fontFamily={INTER} fontWeight={700} fontSize={26} fill={GREY}>{1991 + y}</text>)}
              <circle cx={(now / 100) * W} cy={H - Math.pow(0.5, 35 / 30.1) * H * 0.92} r={p > 0.4 ? 12 : 0} fill="white" />
              <text x={(now / 100) * W + 20} y={H - Math.pow(0.5, 35 / 30.1) * H * 0.92 - 20} fontFamily={INTER} fontWeight={800} fontSize={30} fill="white" opacity={p > 0.4 ? 1 : 0}>{N("bugun")} ≈ 45%</text>
            </svg>
          </>
        );
      }}
    </Scene>
  </>
);

// ── N. 84.7–91.8 29 August calendar ───────────────────────────────────────────
const Calendar = () => (
  <Scene a={84.74} b={91.8} fade={4} bg="#0a0d16">
    {(t) => {
      const flip = interpolate(t, [s(86.2) - s(84.74), s(86.9) - s(84.74)], [0, 1], { ...clamp, easing: EASE });
      const day = pop(t, s(86.6) - s(84.74));
      const txt = interpolate(t, [s(87.6) - s(84.74), s(88.4) - s(84.74)], [0, 1], { ...clamp, easing: EASE });
      return (
        <>
          <Kicker t={t} text="Har yili" />
          <div style={{ position: "absolute", left: 240, top: 420, width: 600, height: 640, perspective: 1600 }}>
            <div style={{ position: "absolute", inset: 0, borderRadius: 30, background: "white", boxShadow: "0 30px 70px rgba(0,0,0,0.6)", overflow: "hidden" }}>
              <div style={{ height: 150, background: HOT, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 900, fontSize: 64, color: "white", letterSpacing: 6 }}>{N("AVGUST")}</div>
              <div style={{ textAlign: "center", fontFamily: INTER, fontWeight: 900, fontSize: 330, color: "#13203f", lineHeight: 1.3, transform: `scale(${day})` }}>29</div>
            </div>
            {flip < 1 && (
              <div style={{ position: "absolute", left: 0, right: 0, top: 150, bottom: 0, background: "#f4f6fa", borderRadius: "0 0 30px 30px", transformOrigin: "50% 0%", transform: `rotateX(${flip * 100}deg)`, backfaceVisibility: "hidden", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: INTER, fontWeight: 900, fontSize: 330, color: "#c9d0dc" }}>28</div>
            )}
          </div>
          <div style={{ position: "absolute", left: 80, right: 80, top: 1160, textAlign: "center", fontFamily: INTER, color: "white", opacity: txt, transform: `translateY(${(1 - txt) * 30}px)` }}>
            <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.1 }}>{N("Yadro sinovlariga qarshi")}</div>
            <div style={{ fontSize: 58, fontWeight: 900, lineHeight: 1.1, color: ACC }}>{N("xalqaro kun")}</div>
            <div style={{ ...MONO, fontSize: 22, fontWeight: 700, color: GREY, marginTop: 14 }}>{N("BMT · 2009-yildan")}</div>
          </div>
        </>
      );
    }}
  </Scene>
);

// ── O. 91.8–97.0 generations ─────────────────────────────────────────────────
const Generations = () => (
  <Scene a={91.8} b={97.0} fade={4}>
    {(t) => (
      <>
        <Clip a={91.8} src="v57/wide.mp4" len={s(5.2)} push={[1.0, 1.1]} />
        <Grain />
        <Vignette />
        <Gradients />
        <Kicker t={t} text="Bir kunlik portlash" />
        <KWord t={t} w="AVLODLARGA" top={300} at={s(95.0) - s(91.8)} size={118} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 470, display: "flex", justifyContent: "center", gap: 70, opacity: interpolate(t, [s(95.6) - s(91.8), s(96.2) - s(91.8)], [0, 1], clamp) }}>
          {[1.0, 0.82, 0.64].map((k, i) => (
            <svg key={i} width={90 * k} height={150 * k} viewBox="0 0 40 66">
              <circle cx={20} cy={10} r={9} fill="rgba(255,255,255,0.9)" />
              <path d="M4 66 V34 Q4 22 20 22 Q36 22 36 34 V66 Z" fill="rgba(255,255,255,0.9)" />
            </svg>
          ))}
        </div>
        <Credit text={COMMONS} />
      </>
    )}
  </Scene>
);

// ── P. 97.0–end globe pull-out + title ───────────────────────────────────────
const End = () => (
  <Scene a={97.0} b={DOC60_DURATION / FPS} fade={3} bg="black">
    {(t) => {
      const k = interpolate(t, [50, 66], [0, 1], { ...clamp, easing: EASE });
      const line = interpolate(t, [58, 76], [0, 1], { ...clamp, easing: EASE });
      return (
        <>
          <Sequence from={s(97.0)} layout="none">
            <Video src={P("v57/globe_end.mp4")} muted playbackRate={0.42} />
          </Sequence>
          <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center", fontFamily: INTER, color: "white", textShadow: "0 4px 24px rgba(0,0,0,0.8)" }}>
            <div style={{ ...MONO, fontSize: 24, fontWeight: 700, color: "#9fd6ff", opacity: k }}>{N("Yadro sinov poligoni")}</div>
            <div style={{ fontSize: 88, fontWeight: 900, letterSpacing: 6, marginTop: 10, clipPath: `inset(0 ${(1 - k) * 50}% 0 ${(1 - k) * 50}%)` }}>SEMIPALATINSK</div>
            <div style={{ width: 520 * line, height: 3, background: ACC, margin: "18px auto" }} />
            <div style={{ fontSize: 56, fontWeight: 800, opacity: line, letterSpacing: 4 }}>1949 — 1991</div>
          </div>
        </>
      );
    }}
  </Scene>
);

// ── subscribe (last 5 s) ─────────────────────────────────────────────────────
const SubIcon = () => {
  const f = useCurrentFrame();
  const A = DOC60_DURATION - 5 * FPS + 6;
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
  const out = interpolate(f, [DOC60_DURATION - 12, DOC60_DURATION - 2], [1, 0], clamp);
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

// ── narration captions (VO + 0.5 s); hidden on full-text graphics ─────────────
const O = 0.5;
const CH: [number, number, string][] = [
  [3.42, 7.6, "Qozog'istonda Sovet Ittifoqi ilk atom bombasini portlatdi."],
  [15.9, 21.92, "Atom bombasi Qozog'istonning shimoli-sharqidagi Semipalatinsk poligonida sinovdan o'tkazildi."],
  [21.92, 26.34, "Bu poligonning maydoni 18 ming kvadrat kilometrdan ortiq edi."],
  [39.84, 44.6, "Ammo bu sinovlarning zarari faqat portlash sodir bo'lgan hudud bilan cheklanib qolmadi."],
  [45.0, 47.86, "Radiatsiya atrofdagi qishloqlarga ham tarqaldi."],
  [54.94, 61.38, "1965-yilda o'tkazilgan yer osti portlashidan keyin katta krater hosil bo'ldi."],
  [61.68, 64.2, "Bugun u «Atom ko'li» deb ataladi."],
  [74.56, 77.9, "Lekin poligon yopilgani bilan, uning oqibatlari yo'qolib ketmadi."],
  [91.36, 96.44, "Chunki bir kunlik portlashning oqibatlari butun avlodlarga yetib borishi mumkin."],
  [97.26, 100.38, "Video foydali bo'lgan bo'lsa, obuna bo'lishni unutmang."],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: s(a + O), to: s(b + O), text }));

export const Doc60: React.FC = () => {
  const f = useCurrentFrame();
  const black = interpolate(f, [DOC60_DURATION - 10, DOC60_DURATION - 1], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Boom />
      <Globe1 />
      <Mush />
      <Blueprint />
      <Globe2 />
      <Area />
      <Secret />
      <Tests />
      <Spread />
      <People />
      <Soil />
      <Lake />
      <Closure />
      <After />
      <Calendar />
      <Generations />
      <End />
      <Grain o={0.05} />
      <SubIcon />
      <StyleCaptions phrases={PHRASES} top={1520} size={40} />
      <Watermark />
      <AbsoluteFill style={{ background: "black", opacity: black }} />
    </AbsoluteFill>
  );
};
