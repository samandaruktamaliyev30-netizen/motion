import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER, Phrase } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";
import { CleanCaptions } from "../v23/SkyCaptions";
import { toNewAlphabet } from "../kiut2/alphabet";

// v27 — "Kristallogidrat masalasi: qaychi (Pirson) usuli" (kadrlar/3.mp4).
// • Hook: his "qaychi usuli" line from the middle, in black & white, with a white title card; then a white
//   flash into the video from the start, in colour.
// • Pauses cut. Both board solutions are rewritten below the chin as clean white cards that build up
//   step by step in time with his explanation (I usul — formula; II usul — qaychi diagram + proportion).
// • Captions (clean white) only where no card is shown. Music: Pharrell "Freedom" instrumental, low.
const F = (p: string) => staticFile(`v27/${p}`);
const FPS = 30;
const N = toNewAlphabet;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NAVY = "#1b3358";
const SKY = "#5aa9e6";
const MUTED = "#7d8ea8";
const CARD_TOP = 1010; // chin ≤ ~965 throughout
const CARD_SCALE = 0.8;
const CAP_TOP = 1060;

// ── timeline ──────────────────────────────────────────────────────────────────
const HOOK_SRC = 45.9;
const HOOK = 82; // frames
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
const useAppear = (t: number, stiff = 170) => {
  const f = useCurrentFrame();
  return spring({ frame: f - at(t), fps: FPS, config: { damping: 14, stiffness: stiff } });
};
const Rev: React.FC<{ t: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number }> = ({ t, children, style, dy = 24 }) => {
  const p = useAppear(t);
  return <div style={{ opacity: p, transform: `translateY(${(1 - p) * dy}px) scale(${0.94 + 0.06 * p})`, ...style }}>{children}</div>;
};
const Frac: React.FC<{ n: React.ReactNode; d: React.ReactNode }> = ({ n, d }) => (
  <span style={{ display: "inline-flex", flexDirection: "column", alignItems: "center", verticalAlign: "middle", margin: "0 6px", lineHeight: 1.1 }}>
    <span style={{ padding: "0 6px 4px" }}>{n}</span>
    <span style={{ borderTop: `3px solid ${NAVY}`, padding: "4px 6px 0", alignSelf: "stretch", textAlign: "center" }}>{d}</span>
  </span>
);
const Hi: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const p = useAppear(t, 220);
  return (
    <span
      style={{
        display: "inline-block", background: `rgba(90,169,230,${0.16 * p})`, color: NAVY, borderRadius: 12, padding: "0 10px",
        boxShadow: `inset 0 -4px 0 rgba(90,169,230,${p})`, transform: `scale(${0.7 + 0.3 * p})`, opacity: p,
      }}
    >
      {children}
    </span>
  );
};

const cardMotion = (f: number, from: number, to: number) => {
  const a = at(from), b = at(to);
  const inP = spring({ frame: f - a, fps: FPS, config: { damping: 15, stiffness: 140 } });
  const out = interpolate(f, [b - 8, b], [0, 1], { ...clamp, easing: EASE });
  return { visible: f >= a - 1 && f <= b, opacity: Math.min(inP, 1 - out), dy: (1 - inP) * 110 + out * 40, sc: 0.94 + 0.06 * inP - 0.04 * out, rot: (1 - inP) * -2 };
};

const Card: React.FC<{ from: number; to: number; children: React.ReactNode; tilt?: number; pad?: string }> = ({ from, to, children, tilt = 0, pad = "30px 36px 34px" }) => {
  const f = useCurrentFrame();
  const m = cardMotion(f, from, to);
  if (!m.visible) return null;
  return (
    <div
      style={{
        position: "absolute", left: 40, right: 40, top: CARD_TOP, padding: pad, background: "rgba(255,255,255,0.96)", borderRadius: 40,
        boxShadow: "0 24px 60px rgba(10,25,50,0.35)", transformOrigin: "50% 0%", opacity: m.opacity,
        transform: `translateY(${m.dy}px) scale(${m.sc * CARD_SCALE}) rotate(${m.rot + tilt}deg)`,
        fontFamily: INTER, color: NAVY,
      }}
    >
      {children}
    </div>
  );
};

const Head: React.FC<{ badge: string; right?: string }> = ({ badge, right }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
    <div style={{ background: NAVY, color: "white", fontFamily: BEBAS, fontSize: 46, letterSpacing: 2, padding: "6px 22px 2px", borderRadius: 16 }}>{badge}</div>
    {right && <div style={{ fontWeight: 700, fontSize: 28, color: MUTED, letterSpacing: 0.5 }}>{right}</div>}
  </div>
);

// stage fade inside one card
const Stage: React.FC<{ from: number; to: number; children: React.ReactNode }> = ({ from, to, children }) => {
  const f = useCurrentFrame();
  const a = at(from), b = at(to);
  if (f < a - 1 || f > b) return null;
  const o = Math.min(interpolate(f, [a, a + 8], [0, 1], clamp), interpolate(f, [b - 6, b], [1, 0], clamp));
  return <div style={{ opacity: o }}>{children}</div>;
};

const LINE: React.CSSProperties = { fontSize: 44, fontWeight: 700, lineHeight: 1.2, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 6, marginTop: 14 };

// ── cards ─────────────────────────────────────────────────────────────────────
const TitleCard = () => (
  <Card from={0} to={3.5} tilt={-1.5}>
    <div style={{ fontWeight: 700, fontSize: 32, color: MUTED, textAlign: "center" }}>{N("Ko'pchilikni qiynaydigan mavzu")}</div>
    <div style={{ fontFamily: BEBAS, fontSize: 104, lineHeight: 0.95, textAlign: "center", marginTop: 8 }}>KRISTALLOGIDRATLAR</div>
    <Rev t={1.6} style={{ display: "flex", justifyContent: "center", marginTop: 12 }}>
      <div style={{ background: SKY, color: "white", fontWeight: 800, fontSize: 34, padding: "8px 26px", borderRadius: 30 }}>
        {N("masalani ishlashning oson yo'li")}
      </div>
    </Rev>
  </Card>
);

const ProblemCard = () => (
  <Card from={8.96} to={20.62}>
    <Head badge="MASALA" right="KIMYO" />
    <div style={{ fontSize: 34, fontWeight: 600, color: MUTED }}>{N("Mis sulfatning kristallogidrati:")}</div>
    <div style={{ fontSize: 86, fontWeight: 800, letterSpacing: -1, margin: "4px 0 6px" }}>CuSO₄·nH₂O</div>
    <Rev t={14.9} style={{ fontSize: 42, fontWeight: 700 }}>
      Kislorod: <Hi t={15.6}>ω(O) = 57,6%</Hi>
    </Rev>
    <Rev t={19.58} style={{ fontSize: 42, fontWeight: 700, marginTop: 12 }}>
      {N("Suv mol miqdorini toping:")} <Hi t={19.9}>n = ?</Hi>
    </Rev>
  </Card>
);

const Method1 = () => (
  <Card from={20.66} to={32.2}>
    <Head badge="I USUL" right={N("FORMULA BO'YICHA")} />
    <Rev t={20.7} style={LINE}>
      ω(O) = <Frac n="m(O)" d="M(kristallogidrat)" /> · 100%
    </Rev>
    <Rev t={23.64} style={{ ...LINE, fontSize: 40, color: MUTED }}>
      M(CuSO₄·nH₂O) = 160 + 18n
    </Rev>
    <Rev t={26.84} style={LINE}>
      <Frac n="64 + 16n" d="160 + 18n" /> = 0,576
    </Rev>
    <Rev t={29.16} style={LINE}>0,576·(160 + 18n) = 64 + 16n</Rev>
    <Rev t={31.1} style={{ ...LINE, fontSize: 58 }}>
      <Hi t={31.2}>n = 5</Hi>
    </Rev>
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
    <div style={{ position: "absolute", top: CARD_TOP + 20, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      <div style={{ background: "white", borderRadius: 30, padding: "16px 40px 8px", transform: `scale(${p}) rotate(-2deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: BEBAS, fontSize: 92, color: NAVY, lineHeight: 1 }}>{N("OSON YO'LI BORMI?")} 🤔</div>
      </div>
      <div style={{ marginTop: 22, background: SKY, color: "white", fontFamily: BEBAS, fontSize: 80, padding: "10px 46px 2px", borderRadius: 26, transform: `scale(${yes}) rotate(2deg)` }}>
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
    <div style={{ position: "absolute", top: CARD_TOP + 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      <div style={{ background: "white", borderRadius: 30, padding: "18px 40px 10px", transform: `scale(${p * 0.9}) rotate(-1.5deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.3)", textAlign: "center" }}>
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: MUTED }}>{N("bu usulning nomi")}</div>
        <div style={{ fontFamily: BEBAS, fontSize: 100, color: NAVY, lineHeight: 1 }}>PIRSON USULI</div>
      </div>
      <div style={{ marginTop: 18, fontFamily: INTER, fontWeight: 800, fontSize: 34, color: "white", opacity: q, textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        {N("yoki xalq tilida —")}
      </div>
      <div style={{ marginTop: 10, background: NAVY, color: "white", fontFamily: BEBAS, fontSize: 96, padding: "10px 44px 2px", borderRadius: 26, transform: `scale(${q * 0.9}) rotate(2deg)`, display: "flex", alignItems: "center", gap: 18 }}>
        {N("QAYCHI USULI")} <span style={{ display: "inline-block", transform: `rotate(${snip}deg)` }}>✂️</span>
      </div>
    </div>
  );
};

// Pearson "scissors" diagram
const Cross = () => {
  const f = useCurrentFrame();
  const grow = (t: number) => interpolate(f, [at(t), at(t) + 14], [0, 1], { ...clamp, easing: EASE });
  const W = 920, H = 330;
  const L = { x: 120, t: 60, b: 270 }, C = { x: 450, y: 165 }, R = { x: 700, t: 60, b: 270 };
  const seg = (x1: number, y1: number, x2: number, y2: number, g: number, col = SKY) => (
    <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * g} y2={y1 + (y2 - y1) * g} stroke={col} strokeWidth={6} strokeLinecap="round" opacity={g > 0 ? 1 : 0} />
  );
  const g1 = grow(70.3), g2 = grow(74.74), gC = grow(59.9);
  const node = (t: number, x: number, y: number, txt: string, big = false, anchor: "middle" | "start" = "middle") => {
    const p = spring({ frame: f - at(t), fps: FPS, config: { damping: 12, stiffness: 190 } });
    return (
      <g transform={`translate(${x} ${y}) scale(${p})`} opacity={p}>
        <text x={0} y={0} textAnchor={anchor} dominantBaseline="central" fontFamily={INTER} fontWeight={800} fontSize={big ? 60 : 50} fill={NAVY}>
          {txt}
        </text>
      </g>
    );
  };
  return (
    <svg width={W} height={H} style={{ display: "block", margin: "6px auto 0", overflow: "visible" }}>
      {/* 88,88 → 57,6 → tuz (top right) */}
      {seg(L.x + 80, L.b - 18, C.x - 70, C.y + 10, g1)}
      {seg(C.x + 70, C.y - 10, R.x - 40, R.t + 14, g1)}
      {/* 40 → 57,6 → suv (bottom right) */}
      {seg(L.x + 60, L.t + 18, C.x - 70, C.y - 10, g2)}
      {seg(C.x + 70, C.y + 10, R.x - 40, R.b - 14, g2)}
      <circle cx={C.x} cy={C.y} r={66 * gC} fill="rgba(90,169,230,0.15)" stroke={SKY} strokeWidth={4} />
      {node(57.7, L.x, L.t, "40")}
      {node(58.4, L.x, L.b, "88,88")}
      {node(59.9, C.x, C.y, "57,6", true)}
      {node(72.86, R.x - 20, R.t, "31,28 tuz", false, "start")}
      {node(76.0, R.x - 20, R.b, "17,6 suv", false, "start")}
    </svg>
  );
};

const Method2 = () => {
  const f = useCurrentFrame();
  const mix = spring({ frame: f - at(63.34), fps: FPS, config: { damping: 14, stiffness: 160 } }) * interpolate(f, [at(66.3), at(66.3) + 8], [1, 0], clamp);
  return (
    <Card from={48.64} to={93.95}>
      <Head badge="II USUL" right={N("QAYCHI (PIRSON) USULI")} />
      <Stage from={48.64} to={57.66}>
        <Rev t={48.7} style={{ fontSize: 34, fontWeight: 700, color: MUTED }}>{N("1-qism — toza tuz")}</Rev>
        <Rev t={49.4} style={LINE}>
          CuSO₄: ω(O) = <Frac n="64" d="160" /> · 100 = <Hi t={52.4}>40%</Hi>
        </Rev>
        <Rev t={53.54} style={{ fontSize: 34, fontWeight: 700, color: MUTED, marginTop: 26 }}>{N("2-qism — suv")}</Rev>
        <Rev t={54.2} style={LINE}>
          H₂O: ω(O) = <Frac n="16" d="18" /> · 100 = <Hi t={56.4}>88,89%</Hi>
        </Rev>
      </Stage>
      <Stage from={57.68} to={82.1}>
        <div style={{ fontSize: 32, fontWeight: 700, color: MUTED, textAlign: "center" }}>
          {N("o'rtada — kerakli ulush, chetda — ayirmalar")}
        </div>
        <Cross />
        <div style={{ height: 70, display: "flex", justifyContent: "center", alignItems: "center", marginTop: 8 }}>
          {f < at(66.3) + 8 ? (
            <div style={{ opacity: mix, transform: `scale(${0.8 + 0.2 * mix})`, background: "#f3f6fa", borderRadius: 22, padding: "10px 26px", fontSize: 34, fontWeight: 700 }}>
              {N("issiq suv 🔥 + sovuq suv ❄️ = iliq suv")}
            </div>
          ) : (
            <div style={{ display: "flex", gap: 26, fontSize: 34, fontWeight: 700, color: MUTED }}>
              <Rev t={70.3}>88,88 − 57,6 = 31,28</Rev>
              <Rev t={74.74}>57,6 − 40 = 17,6</Rev>
            </div>
          )}
        </div>
      </Stage>
      <Stage from={82.14} to={93.95}>
        <div style={{ fontSize: 34, fontWeight: 700, color: MUTED }}>{N("Proporsiya:")}</div>
        <Rev t={82.3} style={{ ...LINE, fontSize: 48, display: "grid", gridTemplateColumns: "1fr 90px 1fr", textAlign: "center" }}>
          <span>31,28 g tuz</span><span style={{ color: SKY }}>—</span><span>17,6 g suv</span>
        </Rev>
        <Rev t={86.1} style={{ ...LINE, fontSize: 48, display: "grid", gridTemplateColumns: "1fr 90px 1fr", textAlign: "center" }}>
          <span>
            <Hi t={88.6}>160</Hi> g tuz
          </span>
          <span style={{ color: SKY }}>—</span>
          <span>x g suv</span>
        </Rev>
        <Rev t={90.6} style={{ ...LINE, fontSize: 48 }}>
          x = <Hi t={90.76}>90 g</Hi>
          <span style={{ marginLeft: 26 }}>
            90 : 18 = <Hi t={92.0}>5</Hi>
          </span>
        </Rev>
        <Rev t={92.1} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 22 }}>
          <div style={{ fontSize: 66, fontWeight: 800, letterSpacing: -1 }}>CuSO₄·5H₂O</div>
          <Rev t={92.96}>
            <div style={{ background: SKY, color: "white", fontWeight: 800, fontSize: 30, padding: "10px 22px", borderRadius: 24 }}>
              ✓ {N("javob bir xil")}
            </div>
          </Rev>
        </Rev>
      </Stage>
    </Card>
  );
};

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

const HookCard = () => {
  const f = useCurrentFrame();
  const p = spring({ frame: f - 3, fps: FPS, config: { damping: 12, stiffness: 150 } });
  const q = spring({ frame: f - 14, fps: FPS, config: { damping: 10, stiffness: 190 } });
  const o = interpolate(f, [HOOK - 5, HOOK], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", top: CARD_TOP + 10, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", opacity: o }}>
      <div style={{ background: "white", borderRadius: 30, padding: "16px 44px 8px", transform: `scale(${p * 0.9}) rotate(-2deg)`, boxShadow: "0 20px 50px rgba(0,0,0,0.4)", textAlign: "center" }}>
        <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 30, color: MUTED }}>{N("Kristallogidrat masalasi")}</div>
        <div style={{ fontFamily: BEBAS, fontSize: 116, color: NAVY, lineHeight: 1 }}>{N("QAYCHI USULI")} ✂️</div>
      </div>
      <div style={{ marginTop: 18, background: SKY, color: "white", fontFamily: INTER, fontWeight: 800, fontSize: 36, padding: "10px 30px", borderRadius: 30, transform: `scale(${q * 0.9}) rotate(1.5deg)` }}>
        {N("1 daqiqada tushunasiz")}
      </div>
    </div>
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

      <Sequence durationInFrames={HOOK}>
        <HookCard />
      </Sequence>
      <TitleCard />
      <ProblemCard />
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
