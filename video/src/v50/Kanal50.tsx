import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { StyleCaptions, INTER } from "../shared/StyleCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";
import { Plane, Heart, Hand } from "../v40/Kanal40";

/**
 * v50 — "Kimyoni bepul o'rganing" (3 YouTube kanal) in the user's reference format:
 * navy grid stage, the speaker morphs from full screen into a rounded card,
 * glossy navy 3D number tiles, white heavy titles, slate pills that wipe in.
 */
const F = (p: string) => staticFile(`v39/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
export const EASE = Easing.bezier(0.22, 1, 0.36, 1);
export const NAVY = "#0d1530";
export const SLATE = "rgba(150,160,205,0.55)";
const CAP_TOP = 1200; // chin ≤ ~1055

// ── cuts (same as v44) ────────────────────────────────────────────────────────
const END_SRC = 54.95;
const SIL: [number, number][] = [
  [6.11, 6.721], [7.128, 7.672], [8.79, 9.246], [11.018, 11.499], [22.115, 22.58], [37.095, 37.802], [47.813, 48.343], [49.353, 49.758],
];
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
export const KANAL50_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return KANAL50_DURATION;
};

// ── layouts: where the speaker frame sits ─────────────────────────────────────
type L = { x: number; y: number; w: number; h: number; s: number; fx: number; fy: number; c: number };
const FULL: L = { x: 0, y: 0, w: 1080, h: 1920, s: 1, fx: 540, fy: 960, c: 0 };
const INTRO_L: L = { x: 200, y: 330, w: 680, h: 820, s: 0.74, fx: 500, fy: 800, c: 1 };
const NUM_L: L = { x: 270, y: 290, w: 540, h: 600, s: 0.58, fx: 500, fy: 780, c: 1 };
const FEAT_L: L = { x: 380, y: 330, w: 620, h: 800, s: 0.7, fx: 500, fy: 800, c: 1 };

type Kind = "full" | "intro" | "num" | "feat";
const LAY: Record<Kind, L> = { full: FULL, intro: INTRO_L, num: NUM_L, feat: FEAT_L };
// [start src second, kind]
const SCENES: [number, Kind][] = [
  [0, "full"],
  [3.2, "intro"],
  [6.3, "num"],
  [11.06, "full"],
  [15.45, "feat"],
  [19.46, "num"],
  [23.5, "full"],
  [29.08, "feat"],
  [33.96, "full"],
  [37.85, "num"],
  [41.74, "feat"],
  [47.85, "full"],
];
const SC = SCENES.map(([t, k]) => ({ f: at(t), k }));
const TR = 10;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const layoutAt = (f: number): L => {
  let i = 0;
  for (let j = 0; j < SC.length; j++) if (f >= SC[j].f) i = j;
  const cur = LAY[SC[i].k];
  if (i === 0) return cur;
  const prev = LAY[SC[i - 1].k];
  const k = interpolate(f, [SC[i].f, SC[i].f + TR], [0, 1], { ...clamp, easing: EASE });
  const o = {} as L;
  (Object.keys(cur) as (keyof L)[]).forEach((key) => (o[key] = lerp(prev[key], cur[key], k)));
  return o;
};
const sceneWin = (t: number) => {
  const i = SCENES.findIndex(([s]) => s === t);
  return [at(t), i + 1 < SCENES.length ? at(SCENES[i + 1][0]) : KANAL50_DURATION] as const;
};

// ── stage ─────────────────────────────────────────────────────────────────────
export const Grid = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <AbsoluteFill
      style={{
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(255,255,255,0.05) 2px, transparent 2px)",
        backgroundSize: "68px 68px",
        backgroundPosition: "-8px -8px",
      }}
    />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(60,80,150,0.22) 0%, rgba(13,21,48,0) 60%)" }} />
  </AbsoluteFill>
);

const Speaker: React.FC = () => {
  const f = useCurrentFrame();
  const l = layoutAt(f);
  const tx = l.w / 2 - l.fx * l.s;
  const ty = l.h / 2 - l.fy * l.s;
  const bw = 8 * l.c;
  return (
    <div
      style={{
        position: "absolute",
        left: l.x - bw,
        top: l.y - bw,
        width: l.w,
        height: l.h,
        borderRadius: 54 * l.c,
        overflow: "hidden",
        border: `${bw}px solid ${SLATE}`,
        boxShadow: l.c > 0.01 ? `0 30px 80px rgba(0,0,0,${0.55 * l.c})` : "none",
        background: "black",
      }}
    >
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${tx}px, ${ty}px) scale(${l.s})` }}>
        {CLIPS.map((c, i) => (
          <Sequence key={i} from={c.out} durationInFrames={c.len} layout="none">
            <AbsoluteFill>
              <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
            </AbsoluteFill>
          </Sequence>
        ))}
      </div>
    </div>
  );
};

// ── pieces ────────────────────────────────────────────────────────────────────
export const Tile: React.FC<{ n: number; s: number }> = ({ n, s }) => (
  <div
    style={{
      position: "relative",
      width: s,
      height: s,
      borderRadius: s * 0.22,
      background: "linear-gradient(150deg, #6f7bab 0%, #444f84 48%, #2b3364 100%)",
      border: `${Math.max(2, s * 0.02)}px solid rgba(190,200,240,0.4)`,
      boxShadow: `0 ${s * 0.1}px ${s * 0.22}px rgba(0,0,0,0.5), inset 0 ${s * 0.025}px 0 rgba(255,255,255,0.3)`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: INTER,
      fontWeight: 800,
      fontStyle: "italic",
      fontSize: s * 0.74,
      color: "white",
      lineHeight: 1,
      paddingRight: s * 0.06,
      boxSizing: "border-box",
    }}
  >
    {n}
    <div style={{ position: "absolute", right: s * 0.08, bottom: s * 0.08, width: s * 0.15, height: s * 0.15, borderRadius: "50%", border: `${Math.max(2, s * 0.022)}px solid rgba(255,255,255,0.85)`, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: s * 0.045, height: s * 0.045, borderRadius: "50%", background: "rgba(255,255,255,0.85)" }} />
    </div>
  </div>
);

/** tile that flies in with a 3D turn */
export const FlyTile: React.FC<{ n: number; s: number; t: number; x: number; y: number; from?: [number, number] }> = ({ n, s, t, x, y, from = [260, 40] }) => {
  if (t < 0) return null;
  const k = spring({ frame: t, fps: FPS, config: { damping: 14, stiffness: 150 } });
  return (
    <div style={{ position: "absolute", left: x, top: y, perspective: 900, opacity: Math.min(1, k * 2) }}>
      <div style={{ transform: `translate(${(1 - k) * from[0]}px, ${(1 - k) * from[1]}px) rotateY(${(1 - k) * -70}deg) rotateZ(${(1 - k) * 25 + 6}deg)` }}>
        <Tile n={n} s={s} />
      </div>
    </div>
  );
};

/** slate pill that wipes in from the left */
export const Pill: React.FC<{ t: number; children: React.ReactNode; size?: number; strong?: boolean; maxWidth?: number }> = ({ t, children, size = 40, strong, maxWidth }) => {
  if (t < 0) return null;
  const k = interpolate(t, [0, 10], [0, 1], { ...clamp, easing: EASE });
  const txt = interpolate(t, [4, 14], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ display: "inline-block", clipPath: `inset(-20px ${(1 - k) * 100}% -20px -20px)`, transform: `translateX(${(1 - k) * -40}px)` }}>
      <div
        style={{
          background: strong ? "linear-gradient(180deg, #4a5588, #364070)" : "linear-gradient(180deg, rgba(78,90,140,0.95), rgba(56,66,112,0.95))",
          border: "2px solid rgba(175,185,235,0.45)",
          borderRadius: 16,
          padding: `${size * 0.32}px ${size * 0.6}px`,
          fontFamily: INTER,
          fontWeight: 500,
          fontSize: size,
          color: "white",
          lineHeight: 1.18,
          boxShadow: "0 12px 30px rgba(0,0,0,0.4)",
          maxWidth,
          opacity: 0.35 + 0.65 * txt,
        }}
      >
        <span style={{ display: "inline-block", transform: `translateX(${(1 - txt) * 18}px)` }}>{children}</span>
      </div>
    </div>
  );
};

export const Title: React.FC<{ t: number; text: string; size: number }> = ({ t, text, size }) => {
  if (t < 0) return null;
  const letters = N(text).split("");
  return (
    <span style={{ fontFamily: INTER, fontWeight: 800, fontSize: size, color: "white", letterSpacing: -1, lineHeight: 1, whiteSpace: "pre" }}>
      {letters.map((ch, i) => {
        const k = interpolate(t, [i * 1.2, i * 1.2 + 7], [0, 1], { ...clamp, easing: EASE });
        return (
          <span key={i} style={{ display: "inline-block", opacity: k, transform: `translateX(${(1 - k) * 26}px)` }}>
            {ch}
          </span>
        );
      })}
    </span>
  );
};

const YtChip: React.FC<{ t: number }> = ({ t }) => {
  if (t < 0) return null;
  const k = interpolate(t, [0, 10], [0, 1], { ...clamp, easing: EASE });
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 12, padding: "10px 20px 10px 12px", borderRadius: 30, background: "rgba(206,210,238,0.92)", boxShadow: "0 10px 24px rgba(0,0,0,0.35)", clipPath: `inset(-20px ${(1 - k) * 100}% -20px -20px)`, transform: `translateX(${(1 - k) * -40}px)` }}>
      <div style={{ width: 46, height: 32, borderRadius: 9, background: "#e9352f", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 0, height: 0, borderTop: "8px solid transparent", borderBottom: "8px solid transparent", borderLeft: "13px solid white", marginLeft: 3 }} />
      </div>
      <span style={{ fontFamily: INTER, fontWeight: 600, fontStyle: "italic", fontSize: 30, color: "#2d3566" }}>{N("YouTube'da")}</span>
    </div>
  );
};

const fadeOut = (f: number, B: number) => interpolate(f, [B - 6, B], [1, 0], clamp);

// ── 1. intro card ─────────────────────────────────────────────────────────────
const Intro = () => {
  const f = useCurrentFrame();
  const [A, B] = sceneWin(3.2);
  if (f < A || f >= B) return null;
  const o = fadeOut(f, B);
  const L = INTRO_L;
  const T = (s: number) => f - at(s);
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <FlyTile n={1} s={128} t={T(3.46)} x={L.x + L.w - 70} y={L.y + 70} />
      <FlyTile n={2} s={128} t={T(3.8)} x={L.x + L.w - 60} y={L.y + 220} />
      <FlyTile n={3} s={128} t={T(4.04)} x={L.x + L.w - 70} y={L.y + 370} />
      <div style={{ position: "absolute", left: L.x - 40, top: L.y + 560 }}>
        <YtChip t={T(4.32)} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.y + L.h + 70, textAlign: "center" }}>
        <Title t={T(3.3)} text="KIMYONI BEPUL" size={92} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.y + L.h + 190, textAlign: "center" }}>
        <Title t={T(3.6)} text="O'RGANING" size={92} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: L.y + L.h + 320, display: "flex", justifyContent: "center" }}>
        <Pill t={T(4.96)} size={42}>{N("3 ta foydali kanal")}</Pill>
      </div>
    </AbsoluteFill>
  );
};

// ── 2. channel card ───────────────────────────────────────────────────────────
type Ch = { n: number; id: string; name: string; subs: string; start: number; numT: number; nameT: number };
const CHS: Ch[] = [
  { n: 1, id: "easy", name: "Ximiya – Prosto", subs: "1,05 mln obunachi", start: 6.3, numT: 6.36, nameT: 8.12 },
  { n: 2, id: "step", name: "Stepenin va Datsuk", subs: "151 ming obunachi", start: 19.46, numT: 19.5, nameT: 20.78 },
  { n: 3, id: "ums", name: "Umskul · Kimyo", subs: "49,3 ming obunachi", start: 37.85, numT: 38.0, nameT: 39.14 },
];
const Channel: React.FC<{ c: Ch }> = ({ c }) => {
  const f = useCurrentFrame();
  const [A, B] = sceneWin(c.start);
  if (f < A || f >= B) return null;
  const o = fadeOut(f, B);
  const L = NUM_L;
  const T = (s: number) => f - at(s);
  const ROW = L.y + L.h + 60;
  const others = [1, 2, 3].filter((x) => x !== c.n);
  // the other two tiles flash in the corner and leave, the active one lands in the title row
  const tOther = f - A;
  const ok = interpolate(tOther, [0, 8, 26, 34], [0, 1, 1, 0], clamp);
  const bk = f >= at(c.nameT) + 10 ? spring({ frame: f - at(c.nameT) - 10, fps: FPS, config: { damping: 16, stiffness: 140 } }) : 0;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      {others.map((n, i) => (
        <div key={n} style={{ position: "absolute", left: 90 + i * 120, top: ROW + 160 + i * 40, opacity: ok * 0.55, transform: `rotate(${-8 + i * 14}deg) translateY(${(1 - ok) * 30}px)` }}>
          <Tile n={n} s={96} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 0, right: 0, top: ROW, display: "flex", justifyContent: "center", alignItems: "center", gap: 30 }}>
        <div style={{ width: 150, height: 150, position: "relative" }}>
          <FlyTile n={c.n} s={150} t={T(c.numT)} x={0} y={0} from={[-320, 260]} />
        </div>
        <div style={{ width: 430 }}>
          <Title t={T(c.numT) - 4} text="KANAL" size={136} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: ROW + 200, display: "flex", justifyContent: "center" }}>
        <Pill t={T(c.nameT)} size={46} strong>{c.name}</Pill>
      </div>
      {f >= at(c.nameT) + 10 ? (
        <div style={{ position: "absolute", left: 150, right: 150, top: ROW + 310, opacity: Math.min(1, bk * 1.5), transform: `translateY(${(1 - bk) * 60}px) scale(${0.9 + 0.1 * bk})` }}>
          <div style={{ position: "relative", borderRadius: 26, overflow: "hidden", border: `5px solid ${SLATE}`, boxShadow: "0 20px 50px rgba(0,0,0,0.5)", height: 214, background: "#000" }}>
            <Img src={F(`${c.id}_banner.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ position: "absolute", left: -30, bottom: -46, display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 112, height: 112, borderRadius: 56, overflow: "hidden", border: "5px solid #c9cfee", boxShadow: "0 10px 24px rgba(0,0,0,0.45)" }}>
              <Img src={F(`${c.id}_ava.png`)} style={{ width: "100%", height: "100%" }} />
            </div>
            <div style={{ marginTop: 50 }}>
              <Pill t={f - at(c.nameT) - 18} size={30}>{N(c.subs)}</Pill>
            </div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ── 3. features: pills stack over the card's left edge ────────────────────────
type Feat = { start: number; n: number; items: [number, string][] };
const FEATS: Feat[] = [
  { start: 15.45, n: 1, items: [[15.5, "Kimyoviy tajribalar"], [16.1, "Oddiy tilda tushuntirish"], [18.08, "Qiyin reaksiyalar ham oson"]] },
  { start: 29.08, n: 2, items: [[29.1, "Testlar va masalalar"], [30.42, "Yechimlari bilan"], [31.74, "Sodda yechish usullari"]] },
  { start: 41.74, n: 3, items: [[41.78, "Organik kimyo"], [43.06, "Juda ko'p ma'lumot"], [45.02, "Qiyin masalalar"], [46.38, "Oddiy tilda yechiladi"]] },
];
const Features: React.FC<{ d: Feat }> = ({ d }) => {
  const f = useCurrentFrame();
  const [A, B] = sceneWin(d.start);
  if (f < A || f >= B) return null;
  const o = fadeOut(f, B);
  const L = FEAT_L;
  const top0 = d.items.length > 3 ? L.y + L.h - 250 : L.y + L.h - 170;
  return (
    <AbsoluteFill style={{ opacity: o }}>
      <FlyTile n={d.n} s={120} t={f - A - 4} x={L.x - 70} y={L.y - 50} from={[-200, -120]} />
      <div style={{ position: "absolute", left: 70, top: top0, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 22 }}>
        {d.items.map(([t, s], i) => (
          <div key={s} style={{ marginLeft: i % 2 ? 60 : 0 }}>
            <Pill t={f - at(t)} size={46} strong={i === 0}>{N(s)}</Pill>
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ── 4. «3» comment card (reference "+" card) ──────────────────────────────────
const Three = () => {
  const f = useCurrentFrame();
  const A = at(50.95), B = at(53.3);
  if (f < A || f >= B) return null;
  const t = f - A;
  const k = spring({ frame: t, fps: FPS, config: { damping: 12, stiffness: 180 } });
  const q = interpolate(t, [6, 14], [0, 1], { ...clamp, easing: EASE });
  const o = fadeOut(f, B);
  return (
    <div style={{ position: "absolute", top: 1150, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: o }}>
      <div style={{ transform: `scale(${0.4 + 0.6 * k})`, opacity: Math.min(1, k * 2), padding: "16px 60px 22px", borderRadius: 28, background: "linear-gradient(180deg, #3a4579, #283161)", border: "3px solid rgba(175,185,235,0.5)", boxShadow: "0 20px 50px rgba(0,0,0,0.5)", fontFamily: INTER, fontWeight: 800, color: "white", display: "flex", alignItems: "flex-start", gap: 10 }}>
        <span style={{ fontSize: 110, lineHeight: 0.9, opacity: q, transform: `translateX(${(1 - q) * 20}px)` }}>“</span>
        <span style={{ fontSize: 150, lineHeight: 1 }}>3</span>
        <span style={{ fontSize: 110, lineHeight: 0.9, opacity: q, transform: `translateX(${(1 - q) * -20}px)` }}>”</span>
      </div>
      <Pill t={t - 10} size={40}>{N("Izohga yozing — linklarni yuboramiz")}</Pill>
    </div>
  );
};

// ── 5. subscribe (house widget) ───────────────────────────────────────────────
const Subscribe: React.FC<{ a: number; b?: number }> = ({ a, b }) => {
  const f = useCurrentFrame();
  const A = at(a);
  const B = b !== undefined ? at(b) : 1e9;
  if (f < A || f >= B) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const o = b !== undefined ? fadeOut(f, B) : 1;
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [8, 16, 25];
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
    <div style={{ position: "absolute", top: 1170, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6) * o, transformOrigin: "50% 100%", fontFamily: INTER }}>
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
        <div style={{ position: "absolute", left: `calc(50% + ${cx}px)`, top: 40 + cy, opacity: interpolate(t, [1, 3, TAP[2] + 6, TAP[2] + 10], [0, 1, 1, 0], clamp) }}>
          <Hand />
        </div>
      </div>
    </div>
  );
};

// ── captions (house style, full-screen parts only) ────────────────────────────
const CH: [number, number, string][] = [
  [0.0, 1.52, "Kimyoga tayyorlanishni boshlagan bo'lsangiz,"],
  [1.52, 3.2, "qimmat kurslarga pul to'lashdan oldin"],
  [11.5, 13.75, "Bu yerda turli xil kimyoviy tajribalar,"],
  [13.75, 15.45, "kimyoviy jarayonlarni"],
  [23.5, 24.8, "MGU bitiruvchisi,"],
  [24.8, 26.02, "kimyo fakultetini bitirgan."],
  [26.04, 29.08, "Maktab dasturidagi barcha ma'lumotlar bo'yicha"],
  [47.9, 50.95, "Uchala kanalning linkini olmoqchi bo'lsangiz,"],
];
const PHRASES = CH.map(([a, b, text]) => ({ from: at(a), to: at(b), text }));
const HIDE: [number, number][] = [[at(33.96), at(37.85)], [at(50.95), 1e9]];

export const Kanal50: React.FC = () => (
  <AbsoluteFill style={{ background: NAVY }}>
    <Grid />
    <Speaker />
    <Intro />
    {CHS.map((c) => (
      <Channel key={c.id} c={c} />
    ))}
    {FEATS.map((d) => (
      <Features key={d.start} d={d} />
    ))}
    <Subscribe a={34.0} b={37.8} />
    <Three />
    <Subscribe a={53.3} />
    <StyleCaptions phrases={PHRASES} top={CAP_TOP} hide={HIDE} />
  </AbsoluteFill>
);
