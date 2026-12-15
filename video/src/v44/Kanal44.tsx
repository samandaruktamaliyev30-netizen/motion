import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { toNewAlphabet } from "../kiut2/alphabet";
import { INTER } from "../shared/StyleCaptions";

// v44 — "3 ta YouTube kanal" (kadrlar/15.mp4) re-made in an Apple / iOS "liquid glass" look:
// every graphic is a frosted transparent glass panel (backdrop blur + hairline white border + inner highlight),
// icons are iOS-style squircles with soft gradients and white line glyphs, Inter type (SF-like),
// cut-aways blur the live video behind like an iOS sheet. Music: Top Flow — Silver Wind.
const MONT = "Montserrat44";
const LAT = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: LAT });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-cyrillic.woff2"), weight: "100 900", unicodeRange: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" });
const SF = `${INTER}, ${MONT}, sans-serif`;

const F = (p: string) => staticFile(`v39/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const TOP = 1150; // chin ≤ ~1055
const CHIP_TOP = 1215;
const BLUE = "#0A84FF";

// ── cuts ──────────────────────────────────────────────────────────────────────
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
export const KANAL44_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return KANAL44_DURATION;
};




// ── channels ──────────────────────────────────────────────────────────────────
type Ic = "flask" | "bubble" | "bolt" | "cap" | "list" | "bulb" | "hex" | "target";
type Ch = { id: string; n: number; name: string; handle: string; subs: string; cut: [number, number]; numT: number; nameT: number; feat: [number, number]; tags: [number, string, Ic, [string, string]][] };
const CH: Ch[] = [
  { id: "easy", n: 1, name: "Химия – Просто", handle: "@ChemistryEasy", subs: "1,05 mln", cut: [6.3, 11.06], numT: 6.36, nameT: 8.12, feat: [12.7, 19.42],
    tags: [[13.16, "Kimyoviy tajribalar", "flask", ["#5ac8fa", "#0a7aff"]], [15.48, "Oddiy tilda", "bubble", ["#4cd964", "#28a745"]], [18.08, "Qiyin reaksiyalar", "bolt", ["#a78bfa", "#5e5ce6"]]] },
  { id: "step", n: 2, name: "Степенин и Дацук", handle: "@stepenin", subs: "151 ming", cut: [19.46, 22.15], numT: 19.5, nameT: 20.78, feat: [23.5, 33.94],
    tags: [[24.2, "MGU bitiruvchisi", "cap", ["#64a8ff", "#3a56e8"]], [29.1, "Testlar va masalalar", "list", ["#ff6b8b", "#e5294f"]], [33.04, "Sodda yechimlar", "bulb", ["#5be0c8", "#20a8a0"]]] },
  { id: "ums", n: 3, name: "Татьяна Граева | Умскул", handle: "@umschegechem", subs: "49,3 ming", cut: [37.9, 40.8], numT: 38.0, nameT: 39.14, feat: [41.4, 47.8],
    tags: [[41.78, "Organik kimyo", "hex", ["#4cd964", "#1f9d55"]], [45.02, "Qiyin masalalar", "target", ["#ff7a7a", "#e0344a"]], [46.38, "Oddiy tilda", "bubble", ["#7ab8ff", "#0a84ff"]]] },
];
const INTRO: [number, number] = [0, 3.3];

// ── glass + iOS bits ──────────────────────────────────────────────────────────
const glass = (r = 40, tint = 0.14): React.CSSProperties => ({
  background: `linear-gradient(140deg, rgba(255,255,255,${tint + 0.1}) 0%, rgba(255,255,255,${tint}) 45%, rgba(255,255,255,${Math.max(0.03, tint - 0.07)}) 100%)`,
  backdropFilter: "blur(34px) saturate(185%)",
  WebkitBackdropFilter: "blur(34px) saturate(185%)",
  border: "1.5px solid rgba(255,255,255,0.42)",
  borderRadius: r,
  boxShadow: "0 24px 60px rgba(0,0,0,0.30), inset 0 1.5px 0 rgba(255,255,255,0.6), inset 0 -1px 0 rgba(255,255,255,0.15)",
});
const Glyph: React.FC<{ k: Ic | "play" | "bell" | "heart" | "send" | "up" | "check" | "person"; s: number; c?: string }> = ({ k, s, c = "white" }) => {
  const st = { fill: "none", stroke: c, strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const P: Record<string, React.ReactNode> = {
    play: <path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7Z" fill={c} />,
    flask: <><path d="M9.5 3h5M10.3 3v6.2L4.9 18.4A1.9 1.9 0 0 0 6.5 21.3h11a1.9 1.9 0 0 0 1.6-2.9l-5.4-9.2V3" {...st} /><path d="M7.4 15.5h9.2l1.6 2.8a1 1 0 0 1-.9 1.5H6.7a1 1 0 0 1-.9-1.5Z" fill={c} opacity={0.9} /></>,
    bubble: <><path d="M12 4c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.1-2.9-.4L5 19.5l1.1-3.6C4.5 14.6 3.5 12.9 3.5 11c0-3.9 3.8-7 8.5-7Z" {...st} /><circle cx={8.6} cy={11} r={1.1} fill={c} /><circle cx={12} cy={11} r={1.1} fill={c} /><circle cx={15.4} cy={11} r={1.1} fill={c} /></>,
    bolt: <path d="M13.2 2.8 5.6 13.2h5.6l-1 8 7.6-10.4h-5.6Z" fill={c} />,
    cap: <><path d="M2.5 9.5 12 5l9.5 4.5L12 14Z" {...st} fill={c} fillOpacity={0.95} /><path d="M6.5 11.6v4.2c1.4 1.4 3.4 2.2 5.5 2.2s4.1-.8 5.5-2.2v-4.2M21.5 9.5v5" {...st} /></>,
    list: <><path d="M4 6.5l1.4 1.4L8 5.3M4 12.5l1.4 1.4L8 11.3M4 18.5l1.4 1.4L8 17.3" {...st} /><path d="M11 6.6h9M11 12.6h9M11 18.6h9" {...st} /></>,
    bulb: <><path d="M9 17.5h6M10 20.5h4M8.6 14.6A6 6 0 1 1 15.4 14.6c-.6.5-.9 1.2-.9 1.9v1H9.5v-1c0-.7-.3-1.4-.9-1.9Z" {...st} /></>,
    hex: <><path d="M12 3.2 19.6 7.6v8.8L12 20.8 4.4 16.4V7.6Z" {...st} /><circle cx={12} cy={12} r={3.6} {...st} /></>,
    target: <><circle cx={12} cy={12} r={8.5} {...st} /><circle cx={12} cy={12} r={5} {...st} /><circle cx={12} cy={12} r={1.7} fill={c} /></>,
    bell: <path d="M12 3.5a5.5 5.5 0 0 0-5.5 5.5v3.6L5 15.5h14l-1.5-2.9V9A5.5 5.5 0 0 0 12 3.5ZM10 18.5a2 2 0 0 0 4 0" {...st} />,
    heart: <path d="M12 20s-7.2-4.4-9.2-8.7C1.3 8.1 3.1 4.5 6.6 4.5c2.1 0 3.6 1.3 4.4 2.6h2c.8-1.3 2.3-2.6 4.4-2.6 3.5 0 5.3 3.6 3.8 6.8C19.2 15.6 12 20 12 20Z" fill={c} />,
    send: <path d="M4 12 20 4l-4.5 16-3.5-6.5Z" {...st} />,
    up: <path d="M12 19V5M6 11l6-6 6 6" {...st} strokeWidth={2.6} />,
    check: <path d="M5 12.5l4.5 4.5L19 7.5" {...st} strokeWidth={2.8} />,
    person: <><circle cx={12} cy={8.5} r={3.8} {...st} /><path d="M4.5 20c1-3.6 4-5.5 7.5-5.5s6.5 1.9 7.5 5.5" {...st} /></>,
  };
  return <svg width={s} height={s} viewBox="0 0 24 24">{P[k]}</svg>;
};
// iOS app icon: squircle, soft vertical gradient, top sheen
const AppIcon: React.FC<{ s: number; g: [string, string]; children: React.ReactNode }> = ({ s, g, children }) => (
  <div style={{ width: s, height: s, borderRadius: s * 0.235, background: `linear-gradient(180deg, ${g[0]}, ${g[1]})`, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 8px 20px rgba(0,0,0,0.25), inset 0 1px 0 rgba(255,255,255,0.45)", overflow: "hidden", flexShrink: 0 }}>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: "50%", background: "linear-gradient(180deg, rgba(255,255,255,0.28), rgba(255,255,255,0))" }} />
    <div style={{ position: "relative", display: "flex" }}>{children}</div>
  </div>
);
const Touch: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  if (t < -6 || t > 12) return null;
  const o = interpolate(t, [-6, -2, 4, 12], [0, 0.9, 0.9, 0], clamp);
  const sc = interpolate(t, [-6, 0, 3, 12], [1.3, 0.85, 1, 1.5], clamp);
  return <div style={{ position: "absolute", left: x - 34, top: y - 34, width: 68, height: 68, borderRadius: 34, background: "rgba(255,255,255,0.55)", border: "2px solid rgba(255,255,255,0.9)", boxShadow: "0 4px 18px rgba(0,0,0,0.25)", opacity: o, transform: `scale(${sc})` }} />;
};
const pressK = (t: number) => (t >= 0 && t < 8 ? 1 - Math.sin((t / 8) * Math.PI) * 0.1 : 1);

// ── intro ─────────────────────────────────────────────────────────────────────
const Intro = () => {
  const f = useCurrentFrame();
  const B = at(INTRO[1]);
  if (f >= B) return null;
  const k = spring({ frame: f - 2, fps: FPS, config: { damping: 16, stiffness: 120 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const ic = spring({ frame: f - 8, fps: FPS, config: { damping: 10, stiffness: 160 } });
  const w = (d: number) => spring({ frame: f - d, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const l1 = w(12), l2 = w(20);
  return (
    <div style={{ position: "absolute", top: TOP + 10, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: Math.min(1, k * 1.4) * (1 - out), transform: `translateY(${(1 - k) * 80 + out * 40}px) scale(${0.92 + 0.08 * k - out * 0.05})`, filter: `blur(${(1 - Math.min(1, k)) * 12 + out * 10}px)` }}>
      <div style={{ ...glass(52), padding: "34px 46px 34px 34px", display: "flex", alignItems: "center", gap: 34, fontFamily: SF }}>
        <div style={{ transform: `scale(${ic}) rotate(${(1 - ic) * -25}deg)` }}>
          <AppIcon s={170} g={["#ff5a52", "#e0162b"]}><Glyph k="play" s={100} /></AppIcon>
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: 96, color: "white", letterSpacing: -2.5, lineHeight: 1, opacity: l1, transform: `translateY(${(1 - l1) * 30}px)`, textShadow: "0 4px 20px rgba(0,0,0,0.25)" }}>{N("Kimyoni")}</div>
          <div style={{ fontWeight: 600, fontSize: 58, color: "rgba(255,255,255,0.92)", letterSpacing: -1, marginTop: 8, opacity: l2, transform: `translateY(${(1 - l2) * 30}px)`, textShadow: "0 4px 20px rgba(0,0,0,0.25)" }}>{N("bepul o'rganing")}</div>
        </div>
      </div>
    </div>
  );
};

// ── channel cut-away: iOS sheet over the blurred live video ───────────────────
const NumberScene: React.FC<{ c: Ch }> = ({ c }) => {
  const f = useCurrentFrame();
  const A = at(c.cut[0]), B = at(c.cut[1]), T = at(c.nameT);
  if (f < A || f >= B) return null;
  const bin = interpolate(f, [A, A + 7], [0, 1], { ...clamp, easing: EASE });
  const bout = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const bl = bin * (1 - bout);
  const num = spring({ frame: f - at(c.numT), fps: FPS, config: { damping: 13, stiffness: 110 } });
  const rev = f >= T ? spring({ frame: f - T, fps: FPS, config: { damping: 16, stiffness: 140 } }) : 0;
  const tapT = Math.min(T + 22, B - 18);
  const subbed = f >= tapT + 3;
  const sub = subbed ? spring({ frame: f - tapT - 3, fps: FPS, config: { damping: 12, stiffness: 200 } }) : 0;
  return (
    <AbsoluteFill style={{ fontFamily: SF }}>
      <AbsoluteFill style={{ backdropFilter: `blur(${bl * 46}px) saturate(${1 + bl * 0.6}) brightness(${1 - bl * 0.22})`, WebkitBackdropFilter: `blur(${bl * 46}px) saturate(${1 + bl * 0.6}) brightness(${1 - bl * 0.22})` }} />
      <AbsoluteFill style={{ opacity: 1 - bout, transform: `scale(${1 - bout * 0.06})` }}>
        {/* glass number */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 250 - rev * 70, textAlign: "center", fontWeight: 800, fontSize: 620 - rev * 300, lineHeight: 1, letterSpacing: -20,
          color: "rgba(255,255,255,0.16)", WebkitTextStroke: "3px rgba(255,255,255,0.75)", textShadow: "0 10px 60px rgba(255,255,255,0.25)",
          opacity: Math.min(1, num * 1.4), transform: `translateY(${(1 - num) * 300}px) scale(${0.8 + 0.2 * num})` }}>{c.n}</div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 200, display: "flex", justifyContent: "center", opacity: num * (1 - rev) }}>
          <div style={{ ...glass(30, 0.12), padding: "12px 30px", fontWeight: 600, fontSize: 38, color: "white", letterSpacing: 1 }}>{N(`${c.n}-kanal`)} · {c.n}/3</div>
        </div>
        {/* sheet card */}
        {f >= T ? (
          <div style={{ position: "absolute", left: 90, right: 90, top: 640, transform: `translateY(${(1 - rev) * 700}px)`, opacity: Math.min(1, rev * 2) }}>
            <div style={{ ...glass(56, 0.16), padding: "56px 50px 46px", display: "flex", flexDirection: "column", alignItems: "center" }}>
              <div style={{ width: 250, height: 250, borderRadius: 250 * 0.235, overflow: "hidden", boxShadow: "0 18px 40px rgba(0,0,0,0.35)", border: "1.5px solid rgba(255,255,255,0.5)" }}>
                <Img src={F(`${c.id}_ava.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div style={{ marginTop: 34, fontWeight: 700, fontSize: 54, color: "white", letterSpacing: -1, textAlign: "center", lineHeight: 1.1 }}>{c.name}</div>
              <div style={{ marginTop: 10, fontWeight: 500, fontSize: 34, color: "rgba(255,255,255,0.72)" }}>{c.handle}</div>
              <div style={{ marginTop: 34, width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, fontWeight: 600, fontSize: 34, color: "white" }}>
                  <AppIcon s={64} g={["#8e8e93", "#5a5a60"]}><Glyph k="person" s={40} /></AppIcon>
                  <span>{c.subs} <span style={{ color: "rgba(255,255,255,0.7)", fontWeight: 500 }}>{N("obunachi")}</span></span>
                </div>
                <div style={{ position: "relative", transform: `scale(${pressK(f - tapT)})` }}>
                  <div style={{ fontWeight: 700, fontSize: 32, color: "white", padding: "18px 30px", borderRadius: 40, background: subbed ? "rgba(255,255,255,0.22)" : BLUE, border: subbed ? "1.5px solid rgba(255,255,255,0.45)" : "1.5px solid rgba(255,255,255,0.25)", display: "flex", alignItems: "center", gap: 10, boxShadow: "0 8px 22px rgba(0,0,0,0.22)" }}>
                    {subbed ? <span style={{ display: "flex", transform: `scale(${sub})` }}><Glyph k="check" s={30} /></span> : null}
                    {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
                  </div>
                  <Touch t={f - tapT} x={140} y={40} />
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── features: iOS grouped list in glass ───────────────────────────────────────
const Features: React.FC<{ c: Ch }> = ({ c }) => {
  const f = useCurrentFrame();
  const A = at(c.feat[0]), B = at(c.feat[1]);
  if (f < A || f >= B) return null;
  const inK = spring({ frame: f - A, fps: FPS, config: { damping: 17, stiffness: 140 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ position: "absolute", top: TOP, left: 100, right: 100, fontFamily: SF, opacity: Math.min(1, inK * 1.5) * (1 - out), transform: `translateY(${(1 - inK) * 120 + out * 50}px) scale(${0.95 + 0.05 * inK})`, filter: `blur(${out * 10}px)` }}>
      <div style={{ ...glass(44), overflow: "hidden" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "24px 30px", borderBottom: "1.5px solid rgba(255,255,255,0.22)" }}>
          <div style={{ width: 78, height: 78, borderRadius: 78 * 0.235, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.5)", flexShrink: 0 }}>
            <Img src={F(`${c.id}_ava.png`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: 36, color: "white", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</div>
            <div style={{ fontWeight: 500, fontSize: 26, color: "rgba(255,255,255,0.7)" }}>{c.handle}</div>
          </div>
          <div style={{ fontWeight: 700, fontSize: 28, color: "white", padding: "8px 18px", borderRadius: 22, background: "rgba(255,255,255,0.18)", border: "1px solid rgba(255,255,255,0.35)" }}>{c.n}/3</div>
        </div>
        {c.tags.map(([t, txt, ic, g], i) => {
          const s = at(t);
          const k = f >= s ? spring({ frame: f - s, fps: FPS, config: { damping: 15, stiffness: 170 } }) : 0;
          const ck = f >= s + 8 ? spring({ frame: f - s - 8, fps: FPS, config: { damping: 10, stiffness: 220 } }) : 0;
          return (
            <div key={txt} style={{ display: "flex", alignItems: "center", gap: 24, padding: "20px 30px", borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.16)" : "none", opacity: 0.25 + 0.75 * Math.min(1, k) }}>
              <div style={{ transform: `scale(${0.6 + 0.4 * k})` }}>
                <AppIcon s={72} g={k > 0 ? g : ["#8e8e93", "#636366"]}><Glyph k={ic} s={44} /></AppIcon>
              </div>
              <div style={{ flex: 1, fontWeight: 600, fontSize: 40, color: "white", letterSpacing: -0.5, transform: `translateX(${(1 - k) * 30}px)` }}>{N(txt)}</div>
              <div style={{ width: 46, height: 46, borderRadius: 23, background: "#30d158", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${ck})`, boxShadow: "0 4px 12px rgba(48,209,88,0.4)" }}>
                <Glyph k="check" s={30} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const WORDS: [number, string][] = [
  [3.46, "sizga"], [3.8, "aytib"], [4.04, "o'tadigan"], [4.32, "YouTube"], [4.46, "kanallariga"], [4.96, "obuna"], [5.5, "bo'lishni"], [5.92, "unutmang"],
  [11.5, "Bu yerda"], [12.06, "turli xil"],
  [22.14, "Bu"], [22.6, "ham"], [22.7, "juda"], [23.0, "yaxshi"], [23.18, "kanal"],
  [33.98, "Uchinchisiga"],
  [37.28, "Demak,"],
  [40.82, "Ayniqsa,"],
  [47.9, "Uchala"], [48.48, "kanalning"], [48.92, "agar"], [49.28, "linkini"], [50.28, "olmoqchi bo'lsangiz,"],
];

const Chips = () => {
  const f = useCurrentFrame();
  let cur: [number, string] | null = null;
  let next = Infinity;
  for (let i = 0; i < WORDS.length; i++) {
    const s = at(WORDS[i][0]);
    if (f >= s) {
      cur = WORDS[i];
      next = i + 1 < WORDS.length ? at(WORDS[i + 1][0]) : Infinity;
    }
  }
  if (!cur) return null;
  const s = at(cur[0]);
  const end = Math.min(next, s + 22);
  if (f >= end) return null;
  if (busy(f)) return null;
  const k = spring({ frame: f - s, fps: FPS, config: { damping: 14, stiffness: 240 } });
  return (
    <div style={{ position: "absolute", top: CHIP_TOP, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ ...glass(46, 0.13), padding: "16px 40px", fontFamily: SF, fontWeight: 700, fontSize: 64, color: "white", letterSpacing: -1, transform: `scale(${0.85 + 0.15 * k}) translateY(${(1 - k) * 16}px)`, opacity: Math.min(1, k * 2), textShadow: "0 2px 12px rgba(0,0,0,0.2)" }}>
        {N(cur[1])}
      </div>
    </div>
  );
};
const BUSY: [number, number][] = [INTRO, ...CH.map((c) => c.cut), ...CH.map((c) => c.feat), [34.0, 37.3], [50.9, 99]];
const busy = (f: number) => BUSY.some(([a, b]) => f >= at(a) && f < at(b));

// ── subscribe: iOS notification banner ────────────────────────────────────────
const Subscribe = () => {
  const f = useCurrentFrame();
  const A = at(34.0), B = at(37.3);
  if (f < A || f >= B) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const t = f - A;
  const T1 = 20, T2 = 40;
  const liked = t >= T1 + 2, subbed = t >= T2 + 2;
  const hp = liked ? spring({ frame: t - T1 - 2, fps: FPS, config: { damping: 8, stiffness: 260 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP + 20, left: 90, right: 90, fontFamily: SF, opacity: Math.min(1, inP * 1.5) * (1 - out), transform: `translateY(${(1 - inP) * -60 + out * 40}px) scale(${0.94 + 0.06 * inP})`, filter: `blur(${out * 10}px)` }}>
      <div style={{ ...glass(48), padding: "28px 30px", display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ width: 120, height: 120, borderRadius: 120 * 0.235, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.5)", flexShrink: 0 }}>
          <Img src={F("avatar.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 38, color: "white" }}>{N("Kanalga obuna bo'ling")}</div>
          <div style={{ fontWeight: 500, fontSize: 28, color: "rgba(255,255,255,0.75)", marginTop: 4 }}>{N("Yangi darslarni o'tkazib yubormang")}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 18 }}>
            <div style={{ position: "relative", width: 76, height: 76, borderRadius: 38, background: liked ? "rgba(255,55,95,0.95)" : "rgba(255,255,255,0.2)", border: "1.5px solid rgba(255,255,255,0.45)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pressK(t - T1) * (liked ? 1 + Math.sin(Math.min(1, hp) * Math.PI) * 0.2 : 1)})` }}>
              <Glyph k="heart" s={40} />
              <Touch t={t - T1} x={38} y={38} />
            </div>
            <div style={{ position: "relative", flex: 1, height: 76, borderRadius: 38, background: subbed ? "rgba(255,255,255,0.2)" : BLUE, border: "1.5px solid rgba(255,255,255,0.4)", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontWeight: 700, fontSize: 32, color: "white", transform: `scale(${pressK(t - T2)})` }}>
              {subbed ? <Glyph k="check" s={30} /> : <Glyph k="bell" s={32} />}
              {subbed ? N("Obuna bo'lingan") : N("Obuna bo'lish")}
              <Touch t={t - T2} x={190} y={38} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ── ending: iMessage-style comment, «3» typed and sent ────────────────────────
const Bot = () => {
  const f = useCurrentFrame();
  const A = at(50.9);
  if (f < A) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 15, stiffness: 150 } });
  const t = f - A;
  const TY = 14, TS = 34;
  const typed = t >= TY && t < TS + 2;
  const sent = t >= TS + 2;
  const k3 = t >= TY ? spring({ frame: t - TY, fps: FPS, config: { damping: 10, stiffness: 240 } }) : 0;
  const bub = sent ? spring({ frame: t - TS - 2, fps: FPS, config: { damping: 13, stiffness: 170 } }) : 0;
  const caret = Math.floor(t / 8) % 2 === 0;
  return (
    <div style={{ position: "absolute", top: TOP + 20, left: 90, right: 90, fontFamily: SF, opacity: Math.min(1, inP * 1.5), transform: `translateY(${(1 - inP) * 80}px)` }}>
      <div style={{ height: 150, position: "relative" }}>
        {sent ? (
          <div style={{ position: "absolute", right: 10, bottom: 14, transformOrigin: "100% 100%", transform: `translateY(${(1 - bub) * 90}px) scale(${0.5 + 0.5 * bub})`, opacity: Math.min(1, bub * 2), display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ background: `linear-gradient(180deg, #3d9bff, ${BLUE})`, color: "white", fontWeight: 700, fontSize: 64, padding: "10px 40px", borderRadius: 40, borderBottomRightRadius: 12, boxShadow: "0 10px 26px rgba(10,132,255,0.4)" }}>3</div>
            <div style={{ fontWeight: 500, fontSize: 24, color: "rgba(255,255,255,0.85)", marginTop: 8, textShadow: "0 2px 8px rgba(0,0,0,0.4)" }}>{N("Yuborildi")}</div>
          </div>
        ) : null}
      </div>
      <div style={{ ...glass(50), padding: "16px 18px", display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ width: 72, height: 72, borderRadius: 36, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.5)", flexShrink: 0 }}>
          <Img src={F("avatar.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ flex: 1, height: 76, borderRadius: 38, background: "rgba(255,255,255,0.14)", border: "1px solid rgba(255,255,255,0.3)", display: "flex", alignItems: "center", padding: "0 26px", fontSize: 34, fontWeight: 500, color: "white" }}>
          {typed ? <span style={{ fontWeight: 700, fontSize: 46, display: "inline-block", transform: `scale(${0.5 + 0.5 * k3})` }}>3</span> : <span style={{ opacity: 0.6 }}>{N("Izoh qoldiring…")}</span>}
          <span style={{ width: 3, height: 40, marginLeft: 4, background: BLUE, opacity: caret && !sent ? 1 : 0 }} />
        </div>
        <div style={{ position: "relative", width: 72, height: 72, borderRadius: 36, background: typed || sent ? BLUE : "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${pressK(t - TS)})`, flexShrink: 0 }}>
          <Glyph k="up" s={40} />
          <Touch t={t - TS} x={36} y={36} />
        </div>
      </div>
    </div>
  );
};

// ── footage ───────────────────────────────────────────────────────────────────
const Plate: React.FC = () => {
  const f = useCurrentFrame();
  const z = 1 + 0.035 * (f / KANAL44_DURATION);
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 700px" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Kanal44: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0) 50%, rgba(0,0,0,0.25) 100%)" }} />
    {CH.map((c) => (
      <Features key={c.id} c={c} />
    ))}
    <Subscribe />
    <Bot />
    <Chips />
    <Intro />
    {CH.map((c) => (
      <NumberScene key={c.id} c={c} />
    ))}
  </AbsoluteFill>
);
