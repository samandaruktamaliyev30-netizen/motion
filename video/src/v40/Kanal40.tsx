import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Video } from "@remotion/media";
import { loadFont } from "@remotion/fonts";
import { toNewAlphabet } from "../kiut2/alphabet";

// v40 — re-edit of v39 ("3 ta YouTube kanal", kadrlar/15.mp4) in the style of the Bobodost reference (man's video):
// full-screen cream cut-aways with brown kinetic type, torn-paper transitions, a winding line with brown tags,
// one-word slate caption chips. Opens on «KIMYONI BEPUL ÖRGANING»; a giant 1 / 2 / 3 lands when he says
// "birinchisi / ikkinchisi / uchinchisi", then the channel is revealed.
const MONT = "Montserrat40";
const BEBAS = "Bebas40";
const LAT = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATX = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1E9F, U+2020, U+20A0-20AB, U+2113, U+2C60-2C7F, U+A720-A7FF";
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin.woff2"), weight: "100 900", unicodeRange: LAT });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-latin-ext.woff2"), weight: "100 900", unicodeRange: LATX });
loadFont({ family: MONT, url: staticFile("fonts/montserrat-cyrillic.woff2"), weight: "100 900", unicodeRange: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" });
loadFont({ family: BEBAS, url: staticFile("fonts/bebasneue-latin.woff2"), weight: "400", unicodeRange: LAT });
loadFont({ family: BEBAS, url: staticFile("fonts/bebasneue-latin-ext.woff2"), weight: "400", unicodeRange: LATX });

const F = (p: string) => staticFile(`v39/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const U = (s: string) => N(s).toLocaleUpperCase("tr-TR").replace(/İ/g, "I");
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const CREAM = "#fdebe1";
const BROWN = "#7a4a2e";
const BROWN2 = "#a8714d";
const TSH = "0 6px 14px rgba(90,50,25,0.28)";
const TOP = 1150; // chin ≤ ~1055
const CHIP_TOP = 1215;

// ── cuts ──────────────────────────────────────────────────────────────────────
const END_SRC = 53.55;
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
export const KANAL40_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return KANAL40_DURATION;
};
export const toOut40 = (t: number) => at(t) / FPS;

// ── channels ──────────────────────────────────────────────────────────────────
type Ch = { id: string; n: number; word: string; name: string; handle: string; subs: string; cut: [number, number]; numT: number; nameT: number; feat: [number, number]; tags: [number, string][] };
const CH: Ch[] = [
  { id: "easy", n: 1, word: "BIRINCHI", name: "Химия – Просто", handle: "@ChemistryEasy", subs: "1,05 MLN", cut: [6.3, 11.06], numT: 6.36, nameT: 8.12, feat: [12.7, 19.42], tags: [[13.16, "Kimyoviy tajribalar"], [15.48, "Oddiy tilda"], [18.08, "Qiyin reaksiyalar"]] },
  { id: "step", n: 2, word: "IKKINCHI", name: "Степенин и Дацук", handle: "@stepenin", subs: "151 MING", cut: [19.46, 22.15], numT: 19.5, nameT: 20.78, feat: [23.5, 33.94], tags: [[24.2, "MGU bitiruvchisi"], [29.1, "Testlar va masalalar"], [33.04, "Sodda yechimlar"]] },
  { id: "ums", n: 3, word: "UCHINCHI", name: "Татьяна Граева | Умскул", handle: "@umschegechem", subs: "49,3 MING", cut: [37.9, 40.8], numT: 38.0, nameT: 39.14, feat: [41.4, 47.8], tags: [[41.78, "Organik kimyo"], [45.02, "Qiyin masalalar"], [46.38, "Oddiy tilda"]] },
];
const INTRO: [number, number] = [0, 3.3];
const CUTS: [number, number][] = [INTRO, ...CH.map((c) => c.cut)];

// ── torn paper edge ───────────────────────────────────────────────────────────
const jag = (seed: number, n: number, amp: number) => {
  const pts: number[] = [];
  for (let i = 0; i <= n; i++) pts.push(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453 % 1);
  return pts.map((v) => Math.abs(v) * amp);
};
// cream page that tears open (top half up, bottom half down) during its last 10 frames
const Page: React.FC<{ a: number; b: number; children: React.ReactNode; seed: number }> = ({ a, b, children, seed }) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  if (f < A || f >= B) return null;
  const tear = interpolate(f, [B - 10, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const inK = interpolate(f, [A, A + 6], [0, 1], clamp);
  const J = jag(seed, 24, 60);
  const mid = 960;
  const edge = (dir: 1 | -1) =>
    J.map((d, i) => `${(i / 24) * 100}% ${mid + dir * (d - 30)}px`).join(", ");
  const topClip = `polygon(0 0, 100% 0, ${edge(1).split(", ").reverse().join(", ")})`;
  const botClip = `polygon(${edge(1)}, 100% 100%, 0 100%)`;
  const half = (clip: string, dy: number, rot: number) => (
    <AbsoluteFill style={{ clipPath: clip, transform: `translateY(${dy}px) rotate(${rot}deg)` }}>
      <AbsoluteFill style={{ background: CREAM }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
  if (tear <= 0) return <AbsoluteFill style={{ opacity: inK }}><AbsoluteFill style={{ background: CREAM }}>{children}</AbsoluteFill></AbsoluteFill>;
  return (
    <AbsoluteFill style={{ filter: "drop-shadow(0 0 18px rgba(0,0,0,0.35))" }}>
      {half(topClip, -tear * 1100, -tear * 4)}
      {half(botClip, tear * 1100, tear * 3)}
    </AbsoluteFill>
  );
};

// ── intro: KIMYONI BEPUL ÖRGANING ─────────────────────────────────────────────
const Row: React.FC<{ t: number; y: number; size: number; children: React.ReactNode; col?: string; font?: string; from?: [number, number, number]; flip?: boolean; ls?: number; weight?: number }> = ({ t, y, size, children, col = BROWN, font = BEBAS, from = [0, 120, 0], flip, ls = 0, weight }) => {
  const f = useCurrentFrame();
  const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 14, stiffness: 120 } });
  if (f < at(t)) return null;
  // "flip": arrives mirrored (like the reference) and turns around
  const ry = flip ? interpolate(f - at(t), [6, 20], [180, 0], { ...clamp, easing: EASE }) : 0;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, textAlign: "center", perspective: 1200 }}>
      <div
        style={{
          display: "inline-block", fontFamily: font, fontSize: size, color: col, lineHeight: 0.9, letterSpacing: ls, fontWeight: weight, whiteSpace: "nowrap", textShadow: TSH,
          opacity: Math.min(1, k * 1.6), filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined,
          transform: `translate(${(1 - k) * from[0]}px, ${(1 - k) * from[1]}px) rotate(${(1 - k) * from[2]}deg) rotateY(${ry}deg)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};
const Intro = () => {
  const f = useCurrentFrame();
  const drift = interpolate(f, [0, at(INTRO[1])], [0, 1], clamp);
  return (
    <Page a={INTRO[0]} b={INTRO[1]} seed={1}>
      <AbsoluteFill style={{ transform: `scale(${1.1 - drift * 0.1}) rotate(${-4 + drift * 4}deg)`, transformOrigin: "50% 50%" }}>
        <Row t={0.0} y={520} size={96} col={BROWN2} from={[0, -120, 0]} ls={8}>{U("3 ta kanal bilan")}</Row>
        <Row t={0.2} y={620} size={270} from={[-600, 0, -12]}>{U("KIMYONI")}</Row>
        <Row t={0.7} y={850} size={400} flip from={[0, 0, 0]}>{U("BEPUL")}</Row>
        <Row t={1.1} y={1200} size={270} from={[600, 0, 10]}>{U("ÖRGANING")}</Row>
        <Row t={1.6} y={1470} size={54} col={BROWN2} font={MONT} weight={800} ls={4} from={[0, 80, 0]}>{U("qimmat kurslarsiz")}</Row>
      </AbsoluteFill>
    </Page>
  );
};

// ── number + channel reveal cut-away ──────────────────────────────────────────
const NumberScene: React.FC<{ c: Ch }> = ({ c }) => {
  const f = useCurrentFrame();
  const S = at(c.cut[0]);
  const T = at(c.nameT);
  const num = spring({ frame: f - at(c.numT), fps: FPS, config: { damping: 12, stiffness: 110 } });
  const rev = spring({ frame: f - T, fps: FPS, config: { damping: 14, stiffness: 130 } });
  const back = f >= T ? rev : 0;
  const drift = (f - S) / 30;
  return (
    <Page a={c.cut[0]} b={c.cut[1]} seed={c.n + 3}>
      {/* giant number */}
      <div
        style={{
          position: "absolute", left: 0, right: 0, top: 260, textAlign: "center", fontFamily: BEBAS, fontSize: 1150, lineHeight: 0.8, color: BROWN, textShadow: "0 18px 40px rgba(90,50,25,0.3)",
          opacity: Math.min(1, num * 1.4) * (1 - back * 0.86),
          transform: `translateY(${(1 - num) * 500 - back * 120}px) scale(${(0.7 + 0.3 * num) * (1 - back * 0.25)}) rotate(${(1 - num) * -12 + drift * 0.8}deg)`,
        }}
      >
        {c.n}
      </div>
      <div style={{ position: "absolute", left: 70, top: 340, fontFamily: BEBAS, fontSize: 120, color: BROWN2, letterSpacing: 8, transformOrigin: "0 0", transform: `rotate(90deg) translateY(-110px) translateX(${(1 - num) * 300}px)`, opacity: num * (1 - back) }}>
        {c.word} {U("KANAL")}
      </div>
      {/* channel reveal */}
      {f >= T ? (
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: MONT, color: BROWN }}>
          <div style={{ position: "relative", width: 420, height: 420, transform: `scale(${rev}) rotate(${(1 - rev) * -20}deg)` }}>
            <div style={{ position: "absolute", inset: -16, borderRadius: "50%", border: `5px solid ${BROWN}`, clipPath: `inset(0 ${(1 - rev) * 100}% 0 0)` }} />
            <Img src={F(`${c.id}_ava.png`)} style={{ width: 420, height: 420, borderRadius: 210, boxShadow: "0 30px 60px rgba(90,50,25,0.35)" }} />
            <div style={{ position: "absolute", right: -20, bottom: -10, width: 130, height: 130, borderRadius: 65, background: BROWN, color: CREAM, fontFamily: BEBAS, fontSize: 110, display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 10 }}>{c.n}</div>
          </div>
          <div style={{ marginTop: 56, fontSize: 70, fontWeight: 900, letterSpacing: -1, textAlign: "center", lineHeight: 1.05, padding: "0 60px", opacity: rev, transform: `translateY(${(1 - rev) * 60}px)` }}>{c.name}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 22, opacity: interpolate(f - T, [8, 16], [0, 1], clamp) }}>
            <span style={{ fontSize: 40, fontWeight: 700, color: BROWN2 }}>{c.handle}</span>
            <span style={{ background: BROWN, color: CREAM, fontFamily: BEBAS, fontSize: 52, padding: "8px 22px 2px", borderRadius: 12, letterSpacing: 2 }}>{c.subs} {U("obunachi")}</span>
          </div>
        </div>
      ) : null}
    </Page>
  );
};

// ── speaker-side feature strip: cream band, winding line, brown tags ──────────
const Features: React.FC<{ c: Ch }> = ({ c }) => {
  const f = useCurrentFrame();
  const A = at(c.feat[0]), B = at(c.feat[1]);
  if (f < A || f >= B) return null;
  const inK = spring({ frame: f - A, fps: FPS, config: { damping: 16, stiffness: 140 } });
  const out = interpolate(f, [B - 8, B], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const W = 1080, H = 560;
  const path = "M 40 150 C 420 110, 760 200, 620 290 S 140 330, 260 430 S 900 520, 1060 470";
  const draw = interpolate(f, [A, at(c.tags[2][0]) + 10], [0, 1], { ...clamp, easing: EASE });
  const spots: [number, number][] = [[110, 170], [440, 300], [150, 440]];
  return (
    <div style={{ position: "absolute", top: TOP, left: 0, width: W, height: H, opacity: 1 - out, transform: `translateY(${(1 - inK) * 120 + out * 60}px)` }}>
      <div style={{ position: "absolute", inset: "0 40px", borderRadius: 40, background: "rgba(253,235,225,0.94)", boxShadow: "0 24px 60px rgba(0,0,0,0.35)" }} />
      <div style={{ position: "absolute", left: 80, top: 34, display: "flex", alignItems: "center", gap: 16, fontFamily: MONT }}>
        <Img src={F(`${c.id}_ava.png`)} style={{ width: 70, height: 70, borderRadius: 35, border: `3px solid ${BROWN}` }} />
        <div>
          <div style={{ fontFamily: BEBAS, fontSize: 30, color: BROWN2, letterSpacing: 3 }}>{c.word} {U("KANAL")} · {c.n}/3</div>
          <div style={{ fontSize: 34, fontWeight: 900, color: BROWN, whiteSpace: "nowrap" }}>{c.name}</div>
        </div>
      </div>
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d={path} fill="none" stroke={BROWN2} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} opacity={0.75} />
      </svg>
      {c.tags.map(([t, txt], i) => {
        const k = spring({ frame: f - at(t), fps: FPS, config: { damping: 11, stiffness: 190 } });
        if (f < at(t)) return null;
        const [x, y] = spots[i];
        return (
          <div key={txt} style={{ position: "absolute", left: x, top: y, transform: `translate(0, -50%) scale(${0.6 + 0.4 * k}) rotate(${(1 - k) * -8}deg)`, opacity: Math.min(1, k * 1.5) }}>
            <div style={{ background: BROWN, color: CREAM, fontFamily: BEBAS, fontSize: 56, letterSpacing: 2, padding: "10px 26px 4px", borderRadius: 14, boxShadow: "0 10px 24px rgba(90,50,25,0.35)", whiteSpace: "nowrap" }}>{U(txt)}</div>
          </div>
        );
      })}
    </div>
  );
};

// ── one-word slate caption chips (reference style) ────────────────────────────
// [source time, word] — corrected transcript, one entry per spoken word/phrase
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
  const k = spring({ frame: f - s, fps: FPS, config: { damping: 12, stiffness: 260 } });
  return (
    <div style={{ position: "absolute", top: CHIP_TOP, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(52,74,96,0.88)", border: "3px solid rgba(220,232,242,0.9)", boxShadow: "0 8px 20px rgba(0,0,0,0.35)", padding: "10px 34px 4px", fontFamily: BEBAS, fontSize: 70, color: "white", letterSpacing: 2, transform: `scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k * 2) }}>
        {U(cur[1])}
      </div>
    </div>
  );
};
// frames where another graphic owns the bottom (captions hidden)
const BUSY: [number, number][] = [INTRO, ...CH.map((c) => c.cut), ...CH.map((c) => c.feat), [34.0, 37.3], [50.9, 99]];
const busy = (f: number) => BUSY.some(([a, b]) => f >= at(a) && f < at(b));

// ── subscribe widget (Referns) ────────────────────────────────────────────────
const Plane: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
    <defs>
      <linearGradient id="pg40" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#c13584" />
        <stop offset="1" stopColor="#7b3fe4" />
      </linearGradient>
    </defs>
    <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" stroke="url(#pg40)" strokeWidth={1.8} strokeLinejoin="round" />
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
const Subscribe = () => {
  const f = useCurrentFrame();
  const A = at(34.0), B = at(37.3);
  if (f < A || f >= B) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const out = interpolate(f, [B - 8, B], [0, 1], clamp);
  const t = f - A;
  const PX = [-110, 0, 140], TAP = [18, 34, 50];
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
    <div style={{ position: "absolute", top: TOP + 20, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${0.6 + 0.4 * inP})`, opacity: Math.min(1, inP * 1.6) * (1 - out), transformOrigin: "50% 100%", fontFamily: MONT }}>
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

// ── ending: comment «3» → bot replies with the three links (cream/brown) ──────
const PlayIcon: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s * 1.4} height={s} viewBox="0 0 28 20">
    <rect x="0" y="0" width="28" height="20" rx="5.5" fill="#ff3b47" />
    <path d="M11 5.5v9l8-4.5z" fill="white" />
  </svg>
);
const Bot = () => {
  const f = useCurrentFrame();
  const A = at(50.9);
  if (f < A) return null;
  const inP = spring({ frame: f - A, fps: FPS, config: { damping: 14, stiffness: 150 } });
  const t = f - A;
  const typed = t >= 10;
  const sent = t >= 16;
  const dm = t >= 24 ? spring({ frame: t - 24, fps: FPS, config: { damping: 14, stiffness: 170 } }) : 0;
  return (
    <div style={{ position: "absolute", top: TOP - 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", fontFamily: MONT, opacity: Math.min(1, inP * 1.5), transform: `translateY(${(1 - inP) * 80}px)` }}>
      <div style={{ width: 880, display: "flex", alignItems: "center", gap: 18, background: CREAM, borderRadius: 30, padding: "14px 18px", boxShadow: "0 20px 50px rgba(0,0,0,0.4)", color: BROWN }}>
        <Img src={F("avatar.png")} style={{ width: 60, height: 60, borderRadius: 30 }} />
        <div style={{ flex: 1, fontSize: 30, fontWeight: 700, opacity: typed ? 1 : 0.6 }}>
          {typed ? <span style={{ fontFamily: BEBAS, fontSize: 58 }}>3</span> : N("Izoh qoldiring…")}
        </div>
        <div style={{ background: BROWN, color: CREAM, borderRadius: 20, padding: "12px 22px", fontSize: 26, fontWeight: 800 }}>{sent ? N("Yuborildi ✓") : N("Yuborish")}</div>
      </div>
      {dm > 0 ? (
        <div style={{ width: 880, marginTop: 16, background: "white", color: "#1d1410", borderRadius: 30, padding: "18px 24px 12px", boxShadow: "0 24px 60px rgba(0,0,0,0.45)", transformOrigin: "10% 0%", transform: `scale(${0.8 + 0.2 * dm})`, opacity: Math.min(1, dm * 1.4) }}>
          <div style={{ fontFamily: BEBAS, fontSize: 34, color: BROWN2, letterSpacing: 3 }}>{U("chatbot · hozir")}</div>
          <div style={{ fontSize: 30, fontWeight: 800, margin: "2px 0 8px" }}>{N("Mana, uchala kanal:")}</div>
          {CH.map((c, i) => {
            const k = spring({ frame: t - 30 - i * 5, fps: FPS, config: { damping: 13, stiffness: 200 } });
            return (
              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 16, padding: "9px 0", borderTop: "1px solid #efe2d9", opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 40}px)` }}>
                <div style={{ fontFamily: BEBAS, fontSize: 48, color: BROWN, width: 30 }}>{c.n}</div>
                <Img src={F(`${c.id}_ava.png`)} style={{ width: 56, height: 56, borderRadius: 28 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 26, fontWeight: 800, whiteSpace: "nowrap" }}>{c.name}</div>
                  <div style={{ fontSize: 24, fontWeight: 600, color: "#2f7cf6", whiteSpace: "nowrap" }}>youtube.com/{c.handle}</div>
                </div>
                <PlayIcon s={28} />
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};
// ── footage + light leak after every cut-away ─────────────────────────────────
const Plate: React.FC = () => {
  const f = useCurrentFrame();
  let z = 1 + 0.04 * (f / KANAL40_DURATION);
  for (const [, b] of CUTS) {
    const P = at(b);
    if (f >= P - 10) z += interpolate(f - P, [-10, 0, 10], [0.12, 0.06, 0], { ...clamp, easing: EASE });
  }
  return (
    <AbsoluteFill style={{ transform: `scale(${z})`, transformOrigin: "540px 700px", filter: "contrast(1.05) saturate(1.02)" }}>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
const Leak = () => {
  const f = useCurrentFrame();
  let o = 0;
  for (const [, b] of CUTS) o = Math.max(o, interpolate(f - at(b), [-4, 0, 14], [0, 0.85, 0], clamp));
  if (o <= 0) return null;
  return <AbsoluteFill style={{ opacity: o, background: "radial-gradient(ellipse at 0% 0%, rgba(255,90,30,0.95) 0%, rgba(200,20,20,0.6) 35%, rgba(0,0,0,0) 70%)", mixBlendMode: "screen" }} />;
};

export const Kanal40: React.FC = () => (
  <AbsoluteFill style={{ background: "black" }}>
    <Plate />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.3) 100%)" }} />
    {CH.map((c) => (
      <Features key={c.id} c={c} />
    ))}
    <Subscribe />
    <Bot />
    <Chips />
    <Leak />
    <Intro />
    {CH.map((c) => (
      <NumberScene key={c.id} c={c} />
    ))}
  </AbsoluteFill>
);
