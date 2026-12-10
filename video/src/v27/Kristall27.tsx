import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER, Phrase } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { CleanCaptions } from "../v23/SkyCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

// v27 — "Kristallogidrat masalasi: qaychi (Pirson) usuli" (kadrlar/3.mp4).
// • Hook: only his "qaychi, qaychiga o'xshayapti…" moment, black & white, no text on it (user: no text at the start).
// • Pauses cut. Each board solution sits in ONE white card, already complete (user: show everything written
//   on the board, not bit by bit). While he points at a part of the board, the same part in the card gets
//   underlined/highlighted — the card "points" where he points.
// • Captions (clean white) only where no card is shown. Music: Pharrell "Freedom" instrumental, low.
const F = (p: string) => staticFile(`v27/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NAVY = "#1b3358";
const SKY = "#5aa9e6";
const MUTED = "#7d8ea8";
const CARD_TOP = 1110; // lowered (user); chin ≤ ~965 throughout
const CARD_SCALE = 0.8;
const CAP_TOP = 1060;

// ── timeline ──────────────────────────────────────────────────────────────────
const HOOK_SRC = 46.58;
const HOOK = 61; // frames (hook.mp4 = 46.58–48.62 s, B&W)
const END_SRC = 99.2;
const SIL: [number, number][] = [
  [3.547, 3.928], [6.052, 6.445], [10.726, 11.189], [17.99, 18.499], [26.809, 27.242], [32.161, 32.567],
  [35.625, 36.027], [42.023, 42.374], [59.612, 60.058], [61.798, 62.497], [65.244, 65.626], [70.241, 70.729],
  [74.879, 75.316], [77.572, 77.964], [97.851, 98.296],
];
const KEEP: [number, number][] = (() => {
  const k: [number, number][] = [];
  let a = 0;
  for (const [s, e] of SIL) {
    k.push([a, s + 0.1]);
    a = e - 0.1;
  }
  k.push([a, END_SRC]);
  return k;
})();
const CLIPS: { a: number; b: number; out: number; len: number }[] = (() => {
  let out = HOOK;
  return KEEP.map(([a, b]) => {
    const len = Math.round((b - a) * FPS);
    const c = { a, b, out, len };
    out += len;
    return c;
  });
})();
export const KRISTALL27_DURATION = CLIPS[CLIPS.length - 1].out + CLIPS[CLIPS.length - 1].len;
const at = (t: number) => {
  for (const c of CLIPS) {
    if (t < c.a) return c.out;
    if (t <= c.b) return c.out + Math.round((t - c.a) * FPS);
  }
  return KRISTALL27_DURATION;
};

// ── helpers ───────────────────────────────────────────────────────────────────
// 0→1 while [a,b] (src seconds) is the part he is pointing at
const useOn = (a: number, b: number) => {
  const f = useCurrentFrame();
  const A = at(a), B = at(b);
  return {
    on: interpolate(f, [A, A + 5, B - 3, B + 4], [0, 1, 1, 0], clamp),
    drawn: interpolate(f, [A, A + 10], [0, 1], { ...clamp, easing: EASE }),
  };
};
// highlight + underline that draws in when he points at it; a faint underline stays afterwards
const Mark: React.FC<{ w: [number, number]; children: React.ReactNode; style?: React.CSSProperties }> = ({ w, children, style }) => {
  const { on, drawn } = useOn(w[0], w[1]);
  return (
    <span
      style={{
        position: "relative", display: "inline-flex", alignItems: "center", borderRadius: 12, padding: "2px 8px",
        background: `rgba(90,169,230,${0.18 * on})`, transform: `scale(${1 + 0.04 * on})`, ...style,
      }}
    >
      {children}
      <span
        style={{
          position: "absolute", left: 6, right: 6, bottom: -3, height: 5, borderRadius: 3, background: SKY,
          transform: `scaleX(${drawn})`, transformOrigin: "0 50%", opacity: drawn > 0 ? 0.3 + 0.7 * on : 0,
        }}
      />
    </span>
  );
};
const Frac: React.FC<{ n: React.ReactNode; d: React.ReactNode }> = ({ n, d }) => (
  <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "middle", margin: "0 6px", lineHeight: 1.1 }}>
    <span style={{ padding: "0 6px 4px" }}>{n}</span>
    <span style={{ borderTop: `3px solid ${NAVY}`, padding: "4px 6px 0", alignSelf: "stretch", textAlign: "center" }}>{d}</span>
  </span>
);

const Card: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const a = at(from), b = at(to);
  if (f < a - 1 || f > b) return null;
  const inP = spring({ frame: f - a, fps: FPS, config: { damping: 15, stiffness: 140 } });
  const out = interpolate(f, [b - 8, b], [0, 1], { ...clamp, easing: EASE });
  return (
    <div
      style={{
        position: "absolute", left: 40, right: 40, top: CARD_TOP, padding: "26px 32px 30px", background: "rgba(255,255,255,0.96)", borderRadius: 40,
        boxShadow: "0 24px 60px rgba(10,25,50,0.35)", transformOrigin: "50% 0%", opacity: Math.min(inP, 1 - out),
        transform: `translateY(${(1 - inP) * 110 + out * 40}px) scale(${(0.94 + 0.06 * inP - 0.04 * out) * CARD_SCALE}) rotate(${(1 - inP) * -2}deg)`,
        fontFamily: INTER, color: NAVY,
      }}
    >
      {children}
    </div>
  );
};

const Head: React.FC<{ badge: string; right?: string }> = ({ badge, right }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
    <div style={{ background: NAVY, color: "white", fontFamily: BEBAS, fontSize: 44, letterSpacing: 2, padding: "6px 22px 2px", borderRadius: 16 }}>{badge}</div>
    {right && <div style={{ fontWeight: 700, fontSize: 27, color: MUTED, letterSpacing: 0.5 }}>{right}</div>}
  </div>
);

const ROW: React.CSSProperties = { fontSize: 40, fontWeight: 700, lineHeight: 1.2, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 4, marginTop: 12 };
const Divider = () => <div style={{ height: 3, background: "#e3eaf3", borderRadius: 2, margin: "16px 0 4px" }} />;

// ── card 1: the problem + I usul (left half of the board) ─────────────────────
const Method1 = () => (
  <Card from={8.96} to={32.2}>
    <Head badge={N("MASALA · I USUL")} right={N("FORMULA BO'YICHA")} />
    <div style={{ ...ROW, fontSize: 46, justifyContent: "space-between", marginTop: 4 }}>
      <Mark w={[8.96, 14.74]} style={{ fontWeight: 800 }}>CuSO₄·nH₂O</Mark>
      <Mark w={[14.78, 19.54]}>ω(O) = 57,6%</Mark>
      <Mark w={[19.58, 20.64]}>n = ?</Mark>
    </div>
    <Divider />
    <div style={{ ...ROW, justifyContent: "space-between" }}>
      <Mark w={[20.66, 23.62]}>
        ω(O) = <Frac n="m(O)" d="M(kristallogidrat)" /> · 100%
      </Mark>
      <Mark w={[23.64, 26.82]} style={{ fontSize: 36 }}>M = 160 + 18n</Mark>
    </div>
    <div style={ROW}>
      <Mark w={[26.84, 29.14]}>
        ω(O) = <Frac n="16·4 + 16n" d="160 + 18n" /> · 100 = 57,6
      </Mark>
    </div>
    <div style={ROW}>
      <Mark w={[29.16, 30.4]}>
        <Frac n="64 + 16n" d="160 + 18n" /> = 0,576
      </Mark>
    </div>
    <div style={{ ...ROW, justifyContent: "space-between" }}>
      <Mark w={[30.4, 31.2]}>0,576·(160 + 18n) = 64 + 16n</Mark>
      <Mark w={[31.2, 32.2]} style={{ fontSize: 50, fontWeight: 800 }}>n = 5</Mark>
    </div>
  </Card>
);

const EasyQ = () => {
  const f = useCurrentFrame();
  const a = at(32.22), b = at(34.7);
  if (f < a || f > b) return null;
  const p = spring({ frame: f - a, fps: FPS, config: { damping: 10, stiffness: 160 } });
  const o = interpolate(f, [b - 6, b], [1, 0], clamp);
  const yes = spring({ frame: f - at(33.56), fps: FPS, config: { damping: 9, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", top: CARD_TOP, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      <div style={{ background: "white", borderRadius: 30, padding: "16px 40px 8px", transform: `scale(${p * 0.85}) rotate(-2deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: BEBAS, fontSize: 92, color: NAVY, lineHeight: 1 }}>{N("OSON YO'LI BORMI?")} 🤔</div>
      </div>
      <div style={{ marginTop: 16, background: SKY, color: "white", fontFamily: BEBAS, fontSize: 76, padding: "10px 46px 2px", borderRadius: 26, transform: `scale(${yes * 0.85}) rotate(2deg)` }}>
        BOR!
      </div>
    </div>
  );
};

const Pirson = () => {
  const f = useCurrentFrame();
  const a = at(42.06), b = at(48.6);
  if (f < a || f > b) return null;
  const p = spring({ frame: f - a, fps: FPS, config: { damping: 12, stiffness: 150 } });
  const q = spring({ frame: f - at(46.16), fps: FPS, config: { damping: 9, stiffness: 190 } });
  const o = interpolate(f, [b - 6, b], [1, 0], clamp);
  const snip = Math.sin(Math.max(0, f - at(46.16)) * 0.5) * 14 * Math.max(0, 1 - (f - at(46.16)) / 40);
  return (
    <div style={{ position: "absolute", top: CARD_TOP, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      <div style={{ background: "white", borderRadius: 30, padding: "18px 40px 10px", transform: `scale(${p * 0.85}) rotate(-1.5deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.3)", textAlign: "center" }}>
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: MUTED }}>{N("bu usulning nomi")}</div>
        <div style={{ fontFamily: BEBAS, fontSize: 100, color: NAVY, lineHeight: 1 }}>PIRSON USULI</div>
      </div>
      <div style={{ marginTop: 10, fontFamily: INTER, fontWeight: 800, fontSize: 32, color: "white", opacity: q, textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        {N("yoki xalq tilida —")}
      </div>
      <div style={{ marginTop: 6, background: NAVY, color: "white", fontFamily: BEBAS, fontSize: 92, padding: "10px 44px 2px", borderRadius: 26, transform: `scale(${q * 0.85}) rotate(2deg)`, display: "flex", alignItems: "center", gap: 18 }}>
        {N("QAYCHI USULI")} <span style={{ display: "inline-block", transform: `rotate(${snip}deg)` }}>✂️</span>
      </div>
    </div>
  );
};

// Pearson "scissors" diagram — complete from the start; parts light up as he points at them
const Cross = () => {
  const W = 470, H = 290;
  const L = { x: 58, t: 42, b: 248 }, C = { x: 235, y: 145 }, R = { x: 330, t: 42, b: 248 };
  const nTop = useOn(57.68, 59.86), cen = useOn(59.9, 70.25), g1 = useOn(70.3, 74.72), g2 = useOn(74.74, 78.54), both = useOn(78.56, 82.12);
  const lineCol = (o: number) => (o > 0.02 ? SKY : "#c3d3e6");
  const l1 = Math.max(g1.on, both.on), l2 = Math.max(g2.on, both.on);
  const node = (x: number, y: number, txt: string, o: number, size = 40, anchor: "middle" | "start" = "middle") => (
    <g>
      <rect x={anchor === "middle" ? x - txt.length * size * 0.33 - 10 : x - 10} y={y - size * 0.7} width={txt.length * size * 0.62 + 20} height={size * 1.4} rx={12} fill={SKY} opacity={0.2 * o} />
      <text x={x} y={y} textAnchor={anchor} dominantBaseline="central" fontFamily={INTER} fontWeight={800} fontSize={size} fill={NAVY}>
        {txt}
      </text>
    </g>
  );
  return (
    <svg width={W} height={H} style={{ display: "block", overflow: "visible" }}>
      <line x1={L.x + 50} y1={L.b - 14} x2={C.x - 48} y2={C.y + 8} stroke={lineCol(l1)} strokeWidth={3 + 3 * l1} strokeLinecap="round" />
      <line x1={C.x + 48} y1={C.y - 8} x2={R.x - 8} y2={R.t + 12} stroke={lineCol(l1)} strokeWidth={3 + 3 * l1} strokeLinecap="round" />
      <line x1={L.x + 34} y1={L.t + 14} x2={C.x - 48} y2={C.y - 8} stroke={lineCol(l2)} strokeWidth={3 + 3 * l2} strokeLinecap="round" />
      <line x1={C.x + 48} y1={C.y + 8} x2={R.x - 8} y2={R.b - 12} stroke={lineCol(l2)} strokeWidth={3 + 3 * l2} strokeLinecap="round" />
      <circle cx={C.x} cy={C.y} r={46} fill={`rgba(90,169,230,${0.1 + 0.2 * cen.on})`} stroke={SKY} strokeWidth={3 + 2 * cen.on} />
      {node(L.x, L.t, "40", Math.max(nTop.on, g2.on), 40)}
      {node(L.x, L.b, "88,88", Math.max(nTop.on, g1.on), 40)}
      {node(C.x, C.y, "57,6", cen.on, 40)}
      {node(R.x, R.t, "31,28 tuz", Math.max(g1.on, both.on), 36, "start")}
      {node(R.x, R.b, "17,6 suv", Math.max(g2.on, both.on), 36, "start")}
    </svg>
  );
};

// ── card 2: II usul (right half of the board) ─────────────────────────────────
const Method2 = () => (
  <Card from={48.64} to={93.95}>
    <Head badge="II USUL" right={N("QAYCHI (PIRSON) USULI")} />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
      {[
        { w: [48.64, 53.5] as [number, number], tag: N("I qism — tuz"), f: "CuSO₄", n: "64", d: "160", r: "40%" },
        { w: [53.54, 57.64] as [number, number], tag: N("II qism — suv"), f: "H₂O", n: "16", d: "18", r: "88,89%" },
      ].map((x) => (
        <div key={x.tag} style={{ background: "#f4f7fb", borderRadius: 22, padding: "10px 14px" }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: MUTED }}>
            {x.tag} · <span style={{ color: NAVY }}>{x.f}</span>
          </div>
          <div style={{ ...ROW, fontSize: 34, marginTop: 4 }}>
            <Mark w={x.w}>
              ω(O) = <Frac n={x.n} d={x.d} />·100 = <b style={{ fontWeight: 800 }}>{x.r}</b>
            </Mark>
          </div>
        </div>
      ))}
    </div>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 16 }}>
      <Cross />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 6, fontSize: 32, fontWeight: 700 }}>
        <div style={{ fontSize: 24, color: MUTED, marginLeft: 8 }}>{N("Proporsiya:")}</div>
        <Mark w={[82.14, 86.04]}>31,28 g tuz — 17,6 g suv</Mark>
        <Mark w={[86.06, 89.54]}>160 g tuz — x</Mark>
        <Mark w={[89.56, 91.14]}>x = 90 g suv</Mark>
        <Mark w={[91.16, 92.94]}>90 : 18 = 5</Mark>
        <Mark w={[92.96, 93.95]} style={{ fontSize: 44, fontWeight: 800, marginTop: 4 }}>
          CuSO₄·5H₂O
        </Mark>
      </div>
    </div>
  </Card>
);

const CTA = () => {
  const f = useCurrentFrame();
  const done = spring({ frame: f - at(97.95), fps: FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <Card from={94.12} to={200}>
      <div style={{ fontWeight: 700, fontSize: 32, color: MUTED, textAlign: "center" }}>
        {N("Shunday masalalarni oson yo'l bilan ishlashni xohlasangiz")}
      </div>
      <div style={{ fontFamily: BEBAS, fontSize: 96, lineHeight: 1, textAlign: "center", marginTop: 10 }}>
        {N("IZOHGA")} <span style={{ color: SKY }}>«5»</span> {N("YOZING")} 👇
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 20 }}>
        <div
          style={{
            fontWeight: 800, fontSize: 36, padding: "16px 40px", borderRadius: 40, background: done > 0.5 ? "#eef2f7" : NAVY, color: done > 0.5 ? NAVY : "white",
            transform: `scale(${1 + Math.sin(Math.min(done, 1) * Math.PI) * 0.08})`,
          }}
        >
          {done > 0.5 ? N("✓ Obuna bo'ldingiz") : N("Obuna bo'ling")}
        </div>
      </div>
    </Card>
  );
};

// ── captions (src times) ──────────────────────────────────────────────────────
const RAW: [number, number, string][] = [
  [3.58, 5.0, "Agar sizga kislorodning"],
  [5.0, 5.9, "massa ulushi berilgan,"],
  [6.02, 7.5, "quyidagicha kristallogidrat berilgan bo'lsa,"],
  [7.5, 8.9, "nima qilgan bo'lardik?"],
  [34.76, 37.18, "Demak, yana o'sha kristallogidrat,"],
  [37.26, 39.5, "ya'ni 57,6% kislorod tutgan"],
  [39.5, 41.98, "kristallogidratdagi n miqdorini aniqlaymiz."],
];
const PHRASES: Phrase[] = RAW.map(([a, b, text]) => ({ from: at(a), to: at(b), text }));

export const Kristall27: React.FC = () => {
  const f = useCurrentFrame();
  const flash = interpolate(f, [HOOK - 2, HOOK, HOOK + 8], [0, 0.85, 0], clamp);
  const musicVol = (fr: number) => 0.42 * interpolate(fr, [0, 10, KRISTALL27_DURATION - 40, KRISTALL27_DURATION], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={HOOK}>
        <Video src={F("hook.mp4")} muted />
      </Sequence>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Video src={F("plate.mp4")} muted trimBefore={Math.round(c.a * FPS)} />
        </Sequence>
      ))}
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 48%, rgba(0,0,0,0.38) 100%)" }} />

      <Method1 />
      <EasyQ />
      <Pirson />
      <Method2 />
      <CTA />
      <CleanCaptions phrases={PHRASES} top={CAP_TOP} size={50} />
      <AbsoluteFill style={{ background: "white", opacity: flash }} />

      <Sequence durationInFrames={HOOK}>
        <Audio src={F("voice.wav")} trimBefore={Math.round(HOOK_SRC * FPS)} />
      </Sequence>
      {CLIPS.map((c, i) => (
        <Sequence key={i} from={c.out} durationInFrames={c.len}>
          <Audio src={F("voice.wav")} trimBefore={Math.round(c.a * FPS)} />
        </Sequence>
      ))}
      <Audio name="Music: Freedom (instrumental, low)" src={F("music.wav")} volume={musicVol} />
    </AbsoluteFill>
  );
};
