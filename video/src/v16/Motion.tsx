import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo as Video, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { INTER } from "../shared/StyleCaptions";
import { toNewAlphabet as N } from "../kiut2/alphabet";
import { BEBAS } from "../v10/Scene";
import { at, FULL, LOW, M } from "./timeline";

/* Graphite + gold "premium construction" look: deep graphite, thin gold rules, big condensed type. */
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EO = Easing.bezier(0.2, 0.9, 0.2, 1);
const k = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { ...cl, easing: EO });
const sp = (f: number, d = 0, damping = 14, stiffness = 170) => spring({ frame: f - d, fps: 30, config: { damping, stiffness, mass: 0.7 } });
const rel = (sec: number, base: { from: number }) => at(sec) - base.from;
const F = (p: string) => staticFile(`v16/${p}`);

const GOLD = "#E2BE7A";
const GOLD2 = "#B8893C";
const GRAPH = "#141518";
const GOLD_TEXT: React.CSSProperties = {
  background: `linear-gradient(180deg, #FFF1C9 0%, ${GOLD} 45%, ${GOLD2} 100%)`,
  WebkitBackgroundClip: "text",
  backgroundClip: "text",
  color: "transparent",
};
const glass: React.CSSProperties = {
  position: "relative",
  background: "linear-gradient(150deg, rgba(34,35,40,0.9), rgba(16,17,20,0.86))",
  backdropFilter: "blur(18px) saturate(1.2)",
  border: `1.5px solid rgba(226,190,122,0.45)`,
  borderRadius: 26,
  boxShadow: "0 30px 70px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)",
  overflow: "hidden",
};
const Head: React.FC<{ s?: number; gold?: boolean; children: React.ReactNode; style?: React.CSSProperties }> = ({ s = 120, gold, children, style }) => (
  <span style={{ fontFamily: BEBAS, fontSize: s, lineHeight: 0.92, letterSpacing: 3, color: "white", ...(gold ? GOLD_TEXT : {}), ...style }}>{children}</span>
);
const T: React.FC<{ s: number; w?: number; c?: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ s, w = 600, c = "white", children, style }) => (
  <span style={{ fontFamily: INTER, fontWeight: w, fontSize: s, color: c, letterSpacing: -s * 0.005, ...style }}>{children}</span>
);
/** thin gold line drawn from the centre */
const Rule: React.FC<{ p: number; w?: number; style?: React.CSSProperties }> = ({ p, w = 560, style }) => (
  <div style={{ width: w * p, height: 2, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, ...style }} />
);
/** corner brackets */
const Corners: React.FC<{ p: number; inset?: number; size?: number }> = ({ p, inset = 18, size = 34 }) => (
  <>
    {[
      { left: inset, top: inset, b: "borderLeft", c: "borderTop" },
      { right: inset, top: inset, b: "borderRight", c: "borderTop" },
      { left: inset, bottom: inset, b: "borderLeft", c: "borderBottom" },
      { right: inset, bottom: inset, b: "borderRight", c: "borderBottom" },
    ].map(({ b, c, ...pos }, i) => (
      <div key={i} style={{ position: "absolute", width: size * p, height: size * p, ...pos, [b]: `3px solid ${GOLD}`, [c]: `3px solid ${GOLD}`, opacity: p }} />
    ))}
  </>
);
const Clip: React.FC<{ src: string; from?: number; dur: number; zoom?: [number, number]; style?: React.CSSProperties; rate?: number }> = ({ src, from = 0, dur, zoom = [1.04, 1.12], style, rate = 1 }) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [from, from + dur], zoom, cl);
  return (
    <Sequence from={from} durationInFrames={dur} layout="none">
      <AbsoluteFill style={{ transform: `scale(${s})`, ...style }}>
        <Video src={F(src)} muted playbackRate={rate} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
    </Sequence>
  );
};
/** clips that dissolve into each other */
const Chain: React.FC<{ items: [string, number][]; xf?: number; zoom?: [number, number] }> = ({ items, xf = 8, zoom }) => {
  const f = useCurrentFrame();
  let t = 0;
  return (
    <>
      {items.map(([src, len], i) => {
        const a = t;
        t += len;
        const o = i === 0 ? 1 : interpolate(f, [a, a + xf], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
        return (
          <AbsoluteFill key={i} style={{ opacity: o }}>
            <Clip src={src} from={a} dur={len + (i < items.length - 1 ? xf : 0)} zoom={zoom} />
          </AbsoluteFill>
        );
      })}
    </>
  );
};
const Shade: React.FC<{ from?: number; to?: number }> = ({ from = 0.15, to = 0.75 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, rgba(10,10,12,${from}) 0%, rgba(10,10,12,0.05) 35%, rgba(10,10,12,${to}) 100%)` }} />
);
const Grain: React.FC = () => <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,0.45) 100%)" }} />;

/* ───────── 0. Hook (full): crane site + "Qurilish kompaniyangiz bormi?" ───────── */
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const a = sp(f, 0, 13);
  const b = sp(f, 5, 13);
  const q = sp(f, 12, 9, 200);
  return (
    <AbsoluteFill style={{ backgroundColor: GRAPH }}>
      <Clip src="c_site.mp4" dur={60} zoom={[1.15, 1.05]} />
      <Shade from={0.2} to={0.85} />
      <Grain />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1020, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
        <Rule p={k(f, 0, 12)} w={620} />
        <div style={{ overflow: "hidden", marginTop: 14 }}>
          <Head s={170} style={{ display: "block", transform: `translateY(${(1 - a) * 180}px)` }}>{N("QURILISH")}</Head>
        </div>
        <div style={{ overflow: "hidden" }}>
          <Head s={132} gold style={{ display: "block", transform: `translateY(${(1 - b) * 160}px)` }}>{N("KOMPANIYANGIZ")}</Head>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 4 }}>
          <Head s={132} style={{ display: "block", opacity: Math.min(1, b * 1.4), transform: `translateY(${(1 - b) * 40}px)` }}>{N("BORMI")}</Head>
          <div style={{ width: 104, height: 104, borderRadius: 52, background: `linear-gradient(160deg, ${GOLD}, ${GOLD2})`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${q}) rotate(${(1 - q) * -90}deg)` }}>
            <Head s={96} style={{ color: GRAPH, lineHeight: 1, marginTop: 8 }}>?</Head>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 1. Maxsus taklif badge (on speaker, below the chin) ───────── */
export const Taklif: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = sp(f, 0, 13);
  const out = 1 - interpolate(f, [dur - 7, dur], [0, 1], cl);
  const word = sp(f, rel(2.1, M.taklif), 10, 200);
  const shine = interpolate(f, [rel(2.2, M.taklif), rel(2.2, M.taklif) + 20], [-30, 130], cl);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(out, k(f, 0, 6)) }}>
      <div style={{ ...glass, padding: "26px 54px 30px", display: "flex", flexDirection: "column", alignItems: "center", transform: `translateY(${(1 - s) * 90}px) scale(${0.9 + 0.1 * s})`, clipPath: `inset(0 ${(1 - s) * 40}% 0 ${(1 - s) * 40}% round 26px)` }}>
        <Corners p={k(f, 4, 16)} inset={12} size={24} />
        <T s={30} w={600} c="rgba(255,255,255,0.75)" style={{ letterSpacing: 6 }}>{N("SIZ UCHUN")}</T>
        <div style={{ position: "relative", overflow: "hidden", marginTop: 6, transform: `scale(${0.6 + 0.4 * word})`, opacity: Math.min(1, word * 1.5) }}>
          <Head s={128} gold>{N("MAXSUS TAKLIF")}</Head>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "16%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)", transform: "skewX(-20deg)", mixBlendMode: "overlay" }} />
        </div>
        <Rule p={k(f, 18, 34)} w={420} style={{ marginTop: 6 }} />
      </div>
    </div>
  );
};

/* ───────── 2. Three disciplines (full): Arxitektura / Fasad / Interyer tiles ───────── */
export const Tri: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.tri;
  const hits = [rel(3.95, R), rel(5.1, R), rel(6.08, R)];
  const items: { t: string; n: string; el: React.ReactNode }[] = [
    { t: "ARXITEKTURA", n: "01", el: <Video src={F("c_timelapse.mp4")} muted playbackRate={1.4} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> },
    { t: "FASAD", n: "02", el: <Video src={F("c_crane.mp4")} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} /> },
    { t: "INTERYER", n: "03", el: <Img src={F("r_kitchen.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> },
  ];
  const head = sp(f, 0, 14);
  const focus = rel(7.0, R);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 30%, #24252B 0%, ${GRAPH} 70%)` }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(226,190,122,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(226,190,122,0.05) 1px, transparent 1px)", backgroundSize: "60px 60px", backgroundPosition: `0 ${f * 0.6}px` }} />
      <div style={{ position: "absolute", top: 150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: head, transform: `translateY(${(1 - head) * -40}px)` }}>
        <T s={30} w={600} c={GOLD} style={{ letterSpacing: 8 }}>{N("QURILISH JARAYONIDA")}</T>
        <Head s={92} style={{ marginTop: 8 }}>{N("ALOHIDA E’TIBOR")}</Head>
        <Rule p={k(f, 6, 22)} w={520} style={{ marginTop: 10 }} />
      </div>
      <div style={{ position: "absolute", top: 400, left: 60, right: 60, display: "flex", flexDirection: "column", gap: 30 }}>
        {items.map((it, i) => {
          const s = sp(f, hits[i], 15);
          const wipe = k(f, hits[i], hits[i] + 14);
          const lit = f >= focus ? 1 : 0.92;
          return (
            <div key={i} style={{ position: "relative", height: 420, borderRadius: 24, overflow: "hidden", border: `1.5px solid rgba(226,190,122,${0.25 + 0.4 * s})`, boxShadow: "0 24px 60px rgba(0,0,0,0.5)", opacity: Math.min(1, s * 1.6), transform: `translateX(${(1 - s) * (i % 2 ? 140 : -140)}px)`, clipPath: `inset(0 ${(1 - wipe) * 100}% 0 0 round 24px)` }}>
              <AbsoluteFill style={{ transform: `scale(${1.12 - 0.08 * k(f, hits[i], hits[i] + 90)})`, filter: `brightness(${lit})` }}>
                <Sequence from={hits[i] - 6} layout="none">{it.el}</Sequence>
              </AbsoluteFill>
              <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(12,12,14,0.85) 0%, rgba(12,12,14,0.35) 45%, transparent 70%)" }} />
              <div style={{ position: "absolute", left: 40, bottom: 34, display: "flex", flexDirection: "column" }}>
                <Head s={44} gold>{it.n}</Head>
                <Head s={104} style={{ marginTop: 4 }}>{N(it.t)}</Head>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 3. Quality project = key stage (full): work B-roll + stage tracker ───────── */
export const Loyiha: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.loyiha;
  const steps = ["LOYIHA", "POYDEVOR", "KARKAS", "FASAD"];
  const bar = sp(f, 4, 15);
  const hl = sp(f, rel(9.2, R), 11, 200);
  const title = sp(f, rel(8.6, R), 14);
  return (
    <AbsoluteFill style={{ backgroundColor: GRAPH }}>
      <Chain items={[["c_weld.mp4", 38], ["c_bucket.mp4", 40], ["c_worker.mp4", 50]]} />
      <Shade from={0.1} to={0.9} />
      <Grain />
      <div style={{ position: "absolute", left: 0, right: 0, top: 1000, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ overflow: "hidden" }}>
          <Head s={120} style={{ display: "block", transform: `translateY(${(1 - title) * 140}px)` }}>{N("SIFATLI LOYIHA")}</Head>
        </div>
        <T s={36} w={500} c="rgba(255,255,255,0.85)" style={{ marginTop: 8, opacity: title }}>{N("qurilishning eng muhim bosqichi")}</T>
        <div style={{ ...glass, marginTop: 44, padding: "30px 34px", width: 940, opacity: bar, transform: `translateY(${(1 - bar) * 80}px)` }}>
          <div style={{ position: "relative", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div style={{ position: "absolute", left: 60, right: 60, top: 27, height: 3, background: "rgba(255,255,255,0.15)" }}>
              <div style={{ width: `${k(f, 10, 60) * 100}%`, height: "100%", background: `linear-gradient(90deg, ${GOLD}, rgba(226,190,122,0.2))` }} />
            </div>
            {steps.map((s, i) => {
              const on = i === 0;
              const d = sp(f, 8 + i * 6, 12, 200);
              const sc = on ? 1 + 0.25 * hl : 1;
              return (
                <div key={i} style={{ position: "relative", width: 200, display: "flex", flexDirection: "column", alignItems: "center", gap: 14, transform: `scale(${d})` }}>
                  <div style={{ width: 56, height: 56, borderRadius: 28, background: on ? `linear-gradient(160deg, #FFE7B0, ${GOLD2})` : "#2A2B30", border: on ? "none" : "2px solid rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sc})`, boxShadow: on ? `0 0 ${30 * hl}px rgba(226,190,122,0.8)` : undefined }}>
                    <Head s={34} style={{ color: on ? GRAPH : "rgba(255,255,255,0.6)", lineHeight: 1, marginTop: 4 }}>{i + 1}</Head>
                  </div>
                  <Head s={44} gold={on} style={on ? {} : { color: "rgba(255,255,255,0.55)" }}>{N(s)}</Head>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 4. A.D.C Studio ready for partnership (full): team B-roll + gold glass ───────── */
const AdcGlass: React.FC<{ f: number; sub: string }> = ({ f, sub }) => {
  const frame = sp(f, 0, 14, 150);
  const letters = ["A", ".", "D", ".", "C"];
  const shine = interpolate(f, [20, 44], [-30, 130], cl);
  const s2 = k(f, 22, 32);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
      <div style={{ position: "relative", overflow: "hidden", borderRadius: 38, padding: "22px 70px 12px", background: "linear-gradient(135deg, rgba(22,23,27,0.78), rgba(40,36,28,0.62))", backdropFilter: "blur(18px) saturate(1.4)", border: "1.5px solid rgba(255,255,255,0.35)", boxShadow: "0 30px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.35)", transform: `scale(${0.85 + 0.15 * frame})`, clipPath: `inset(0 ${(1 - frame) * 50}% 0 ${(1 - frame) * 50}% round 38px)` }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,255,255,0.2), transparent 45%)" }} />
        <Corners p={1} inset={14} size={28} />
        <div style={{ display: "flex", alignItems: "baseline", position: "relative" }}>
          {letters.map((ch, i) => {
            const s = sp(f, 6 + i * 3, 10, 150);
            const dot = ch === ".";
            return (
              <span key={i} style={{ fontFamily: BEBAS, fontSize: dot ? 170 : 210, lineHeight: 1, letterSpacing: 6, ...GOLD_TEXT, display: "inline-block", opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 60}px) scale(${dot ? s : 1})`, filter: `blur(${(1 - Math.min(1, s)) * 8}px) drop-shadow(0 4px 12px rgba(0,0,0,0.35))` }}>
                {ch}
              </span>
            );
          })}
          <div style={{ position: "absolute", top: 0, bottom: 0, left: `${shine}%`, width: "18%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)", transform: "skewX(-20deg)", mixBlendMode: "overlay" }} />
        </div>
      </div>
      <div style={{ marginTop: 14, fontFamily: INTER, fontWeight: 700, fontSize: 36, letterSpacing: 14, color: GOLD, opacity: s2, transform: `translateY(${(1 - s2) * 14}px)` }}>{N(sub)}</div>
    </div>
  );
};
export const Adc: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.adc;
  const h = sp(f, rel(14.2, R), 13);
  return (
    <AbsoluteFill style={{ backgroundColor: GRAPH }}>
      <Chain items={[["t0173.mp4", 52], ["t0168.mp4", 60]]} zoom={[1.03, 1.1]} />
      <Shade from={0.15} to={0.85} />
      <Grain />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <AdcGlass f={f} sub="STUDIO" />
        <div style={{ ...glass, marginTop: 40, padding: "22px 40px", display: "flex", alignItems: "center", gap: 26, opacity: h, transform: `translateY(${(1 - h) * 60}px)` }}>
          <Head s={58}>{N("QURILISH KOMPANIYALARI")}</Head>
          <div style={{ width: 2, height: 54, background: GOLD }} />
          <Head s={58} gold>{N("HAMKORLIK")}</Head>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 5. You build — we design (full split) ───────── */
export const Split: React.FC = () => {
  const f = useCurrentFrame();
  const R = FULL.split;
  const biz = rel(21.15, R);
  const jam = rel(22.42, R);
  const top = sp(f, 2, 14);
  const bot = sp(f, biz, 14);
  const dim = interpolate(f, [biz - 4, biz + 10], [0.25, 1], cl);
  const topDim = interpolate(f, [biz - 4, biz + 10], [1, 0.6], cl);
  const jb = sp(f, jam, 11, 200);
  const H = 960;
  const Label: React.FC<{ who: string; what: string; p: number; gold?: boolean }> = ({ who, what, p, gold }) => (
    <div style={{ ...glass, padding: "18px 34px", display: "flex", alignItems: "baseline", gap: 18, opacity: p, transform: `translateY(${(1 - p) * 40}px)` }}>
      <T s={30} w={700} c={GOLD} style={{ letterSpacing: 6 }}>{N(who)}</T>
      <Head s={78} gold={gold}>{N(what)}</Head>
    </div>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: GRAPH }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: H, overflow: "hidden", filter: `brightness(${topDim})` }}>
        <Chain items={[["c_aerial.mp4", 78], ["c_eng.mp4", 55], ["c_worker.mp4", 40]]} />
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,10,12,0.4), transparent 40%)" }} />
        <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
          <Label who="SIZ" what="QURILISH" p={top} />
        </div>
      </div>
      <div style={{ position: "absolute", top: H, left: 0, right: 0, height: 1920 - H, overflow: "hidden", filter: `brightness(${dim}) saturate(${dim})` }}>
        <Chain items={[["t0169.mp4", 60], ["t0171.mp4", 52], ["t0174.mp4", 52]]} zoom={[1.03, 1.1]} />
        <AbsoluteFill style={{ background: "linear-gradient(0deg, rgba(10,10,12,0.55), transparent 45%)" }} />
        <div style={{ position: "absolute", bottom: 130, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
          <Label who="BIZ" what="LOYIHALASH" p={bot} gold />
          <div style={{ padding: "12px 28px", borderRadius: 40, background: `linear-gradient(160deg, ${GOLD}, ${GOLD2})`, transform: `scale(${jb})`, opacity: Math.min(1, jb * 1.5) }}>
            <T s={32} w={800} c={GRAPH} style={{ letterSpacing: 4 }}>{N("A.D.C JAMOASI")}</T>
          </div>
        </div>
      </div>
      {/* gold seam with a handshake "+" */}
      <div style={{ position: "absolute", top: H - 1, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)`, transform: `scaleX(${k(f, 0, 16)})` }} />
      <div style={{ position: "absolute", top: H - 46, left: 540 - 46, width: 92, height: 92, borderRadius: 46, background: GRAPH, border: `3px solid ${GOLD}`, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${sp(f, biz, 10, 220)}) rotate(${(1 - sp(f, biz, 10, 220)) * 180}deg)` }}>
        <Head s={70} gold style={{ lineHeight: 1, marginTop: 6 }}>+</Head>
      </div>
    </AbsoluteFill>
  );
};

/* ───────── 6. CTA: "Biz bilan bog‘laning" button with a click (below the chin) ───────── */
export const Cta: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const s = sp(f, 0, 13);
  const click = rel(28.25, M.cta);
  const cur = interpolate(f, [6, click], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const press = f >= click ? 1 - 0.06 * Math.sin(Math.min(1, (f - click) / 6) * Math.PI) : 1;
  const ring = interpolate(f, [click, click + 16], [0, 1], cl);
  const out = 1 - interpolate(f, [dur - 4, dur], [0, 1], cl);
  return (
    <div style={{ position: "absolute", top: LOW, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: Math.min(out, k(f, 0, 5)) }}>
      <div style={{ position: "relative", transform: `translateY(${(1 - s) * 90}px) scale(${(0.9 + 0.1 * s) * press})` }}>
        <div style={{ position: "absolute", inset: -14 - 30 * ring, borderRadius: 70, border: `3px solid rgba(226,190,122,${0.8 * (1 - ring)})` }} />
        <div style={{ ...glass, borderRadius: 60, padding: "24px 56px", display: "flex", alignItems: "center", gap: 24, background: `linear-gradient(160deg, #F3D38F, ${GOLD2})`, border: "1.5px solid rgba(255,255,255,0.5)" }}>
          <svg width={58} height={58} viewBox="0 0 24 24" fill="none" stroke={GRAPH} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
          </svg>
          <Head s={84} style={{ color: GRAPH, lineHeight: 1, marginTop: 6 }}>{N("BIZ BILAN BOG‘LANING")}</Head>
        </div>
        {/* cursor */}
        <svg width={64} height={64} viewBox="0 0 24 24" style={{ position: "absolute", left: interpolate(cur, [0, 1], [820, 560]), top: interpolate(cur, [0, 1], [190, 70]), opacity: k(f, 4, 10), transform: `scale(${f >= click && f < click + 5 ? 0.85 : 1})` }}>
          <path d="M4 2l16 9.5-7 1.5 4 7.5-3 1.5-4-7.5-5 5z" fill="white" stroke={GRAPH} strokeWidth={1.4} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
};
