import React from "react";
import { AbsoluteFill, Easing, interpolate, spring, staticFile, useCurrentFrame } from "remotion";
import { Audio, Video } from "@remotion/media";
import { INTER } from "../shared/StyleCaptions";
import { BEBAS } from "../med/ui";

// v26 — "Kimyo test" (kadrlar/2.mp4). Footage is kept whole (no cuts).
// The board shows the test problems only partly, so each problem is written out below the chin
// as a clean white card: number badge, the question, and the four options popping in as he reads them.
// The option he is reading right now is highlighted. No captions (the card replaces them), no answers
// (he sends viewers to the comments for the answers).
const F = (p: string) => staticFile(`v26/${p}`);
const FPS = 30;
export const KIMYO26_DURATION = 1756; // 58.53 s
const s = (t: number) => Math.round(t * FPS);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const EASE = Easing.bezier(0.2, 0.8, 0.2, 1);
const NAVY = "#1b3358";
const SKY = "#5aa9e6";
const CARD_TOP = 1030; // chin ≤ ~990 throughout
const CARD_SCALE = 0.78; // user: card filled the screen — smaller, leaves room for Instagram UI

type Problem = {
  from: number; to: number;
  q: React.ReactNode;
  opts: string[];
  at: number[]; // when each option is read (s)
  end: number; // when reading of the last option ends (s)
};

// tiny markup: ^{..} superscript, _{..} subscript
const M: React.FC<{ t: string }> = ({ t }) => {
  const out: React.ReactNode[] = [];
  const re = /([\^_])\{([^}]*)\}/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index));
    out.push(
      <span key={k++} style={{ fontSize: "0.62em", position: "relative", top: m[1] === "^" ? "-0.62em" : "0.28em", marginLeft: 1 }}>
        {m[2]}
      </span>,
    );
    last = re.lastIndex;
  }
  if (last < t.length) out.push(t.slice(last));
  return <>{out}</>;
};

const P: Problem[] = [
  {
    from: 0, to: 21.5,
    q: (
      <>
        Normal şaroitdagi gazning molyar hajmi
        <div style={{ fontSize: 58, fontWeight: 800, marginTop: 10, letterSpacing: -0.5 }}>
          <M t="V_{m} = 22,4" />{" "}
          <span style={{ display: "inline-block", minWidth: 120, borderBottom: `5px dotted ${SKY}`, color: SKY, textAlign: "center" }}>?</span>
        </div>
        <div style={{ marginTop: 8 }}>Qanday birlikda körsatiladi?</div>
      </>
    ),
    opts: ["l/mol^{−1}", "l·mol", "mol/l", "l·mol^{−1}"],
    at: [9.18, 11.9, 14.14, 16.16], end: 19.75,
  },
  {
    from: 21.6, to: 30.55,
    q: (
      <>
        Qaysi javobda <b style={{ fontWeight: 800 }}>suvning</b> <M t="(H_{2}O)" /> molekulyar massasi töğri körsatilgan?
      </>
    ),
    opts: ["18", "18 gr/mol", "18 gr·mol^{−1}", "18 m.a.b."],
    at: [26.3, 26.75, 27.2, 27.65], end: 29.6,
  },
  {
    from: 30.65, to: 51.65,
    q: (
      <>
        <b style={{ fontWeight: 800 }}>Avogadro sonining</b> töğri ifodasini körsating.
      </>
    ),
    opts: ["6,02·10^{23}/mol^{−1}", "6,02·10^{23}·mol", "6,02·10^{23} gr/mol", "6,02·10^{23}·mol^{−1}"],
    at: [34.06, 38.62, 41.84, 45.72], end: 51.7,
  },
];
const END_FROM = 51.75;

const Badge: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
    <div style={{ background: NAVY, color: "white", fontFamily: BEBAS, fontSize: 44, letterSpacing: 2, padding: "6px 22px 2px", borderRadius: 16 }}>
      {n}-SAVOL
    </div>
    <div style={{ display: "flex", gap: 10, alignItems: "center", fontFamily: INTER, fontWeight: 700, fontSize: 26, color: "#7d8ea8" }}>
      KIMYO · TEST
      {[1, 2, 3].map((i) => (
        <div key={i} style={{ width: i === n ? 34 : 14, height: 14, borderRadius: 7, background: i <= n ? SKY : "#d5dfec" }} />
      ))}
    </div>
  </div>
);

const Option: React.FC<{ letter: string; text: string; f: number; at: number; until: number }> = ({ letter, text, f, at, until }) => {
  const a = s(at);
  const p = spring({ frame: f - a, fps: FPS, config: { damping: 14, stiffness: 170 } });
  const active = interpolate(f, [a, a + 6, s(until) - 4, s(until) + 4], [0, 1, 1, 0], clamp);
  if (f < a) {
    return <div style={{ height: 104, borderRadius: 24, border: "3px dashed #dfe7f1" }} />;
  }
  return (
    <div
      style={{
        height: 104, borderRadius: 24, display: "flex", alignItems: "center", gap: 16, padding: "0 18px",
        background: active > 0.01 ? `rgba(230,243,255,${0.6 + 0.4 * active})` : "#f3f6fa",
        border: `3px solid ${active > 0.01 ? SKY : "#e1e8f1"}`,
        transform: `translateY(${(1 - p) * 30}px) scale(${(0.9 + 0.1 * p) * (1 + 0.03 * active)})`,
        opacity: p,
        boxShadow: active > 0.01 ? `0 10px 26px rgba(90,169,230,${0.35 * active})` : "none",
      }}
    >
      <div
        style={{
          width: 62, height: 62, borderRadius: 31, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
          background: active > 0.5 ? SKY : NAVY, color: "white", fontFamily: BEBAS, fontSize: 42, paddingTop: 4,
        }}
      >
        {letter}
      </div>
      <div style={{ fontFamily: INTER, fontWeight: 700, fontSize: 38, color: NAVY, whiteSpace: "nowrap", letterSpacing: -0.5 }}>
        <M t={text} />
      </div>
    </div>
  );
};

const cardMotion = (f: number, from: number, to: number) => {
  const a = s(from), b = s(to);
  const inP = from === 0 ? 1 : spring({ frame: f - a, fps: FPS, config: { damping: 15, stiffness: 140 } });
  const out = interpolate(f, [b - 8, b], [0, 1], { ...clamp, easing: EASE });
  return {
    opacity: Math.min(inP, 1 - out),
    transform: `translateY(${(1 - inP) * 120 + out * 40}px) scale(${0.94 + 0.06 * inP - 0.04 * out}) rotate(${(1 - inP) * -2}deg)`,
  };
};

const Card: React.FC<{ style: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div
    style={{
      position: "absolute", left: 40, right: 40, top: CARD_TOP, padding: "30px 34px 34px",
      background: "rgba(255,255,255,0.95)", borderRadius: 40,
      boxShadow: "0 24px 60px rgba(10,25,50,0.35), inset 0 0 0 2px rgba(255,255,255,0.9)",
      transformOrigin: "50% 0%", ...style,
      transform: `${style.transform ?? ""} scale(${CARD_SCALE})`,
    }}
  >
    {children}
  </div>
);

const ProblemCard: React.FC<{ n: number; p: Problem; f: number }> = ({ n, p, f }) => {
  if (f < s(p.from) - 1 || f > s(p.to)) return null;
  const qIn = p.from === 0 ? 1 : interpolate(f, [s(p.from) + 4, s(p.from) + 16], [0, 1], clamp);
  return (
    <Card style={cardMotion(f, p.from, p.to)}>
      <Badge n={n} />
      <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 40, lineHeight: 1.28, color: NAVY, opacity: qIn, marginBottom: 24 }}>
        {p.q}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {p.opts.map((o, i) => (
          <Option key={i} letter={"ABCD"[i]} text={o} f={f} at={p.at[i]} until={i < 3 ? p.at[i + 1] : p.end} />
        ))}
      </div>
    </Card>
  );
};

const EndCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < s(END_FROM)) return null;
  const m = cardMotion(f, END_FROM, 999);
  const sub = s(57.0);
  const done = spring({ frame: f - sub, fps: FPS, config: { damping: 12, stiffness: 180 } });
  return (
    <Card style={m}>
      <div style={{ fontFamily: BEBAS, fontSize: 84, lineHeight: 0.95, color: NAVY, textAlign: "center", letterSpacing: 1 }}>
        JAVOBINGIZ QANDAY?
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 20, margin: "24px 0 22px" }}>
        {[1, 2, 3].map((n, i) => {
          const p = spring({ frame: f - s(END_FROM) - 8 - i * 5, fps: FPS, config: { damping: 12, stiffness: 160 } });
          return (
            <div
              key={n}
              style={{
                display: "flex", alignItems: "center", gap: 12, padding: "12px 24px", borderRadius: 22, background: "#f3f6fa",
                border: "3px solid #e1e8f1", transform: `scale(${p})`, fontFamily: INTER, fontWeight: 800, fontSize: 40, color: NAVY,
              }}
            >
              {n}
              <span style={{ color: "#9aaac0" }}>→</span>
              <span style={{ color: SKY }}>?</span>
            </div>
          );
        })}
      </div>
      <div style={{ fontFamily: INTER, fontWeight: 600, fontSize: 38, color: NAVY, textAlign: "center" }}>
        Töğri javoblar — <b style={{ fontWeight: 800 }}>izohlarda</b> 👇
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 24 }}>
        <div
          style={{
            fontFamily: INTER, fontWeight: 800, fontSize: 36, padding: "16px 40px", borderRadius: 40,
            background: done > 0.5 ? "#eef2f7" : NAVY, color: done > 0.5 ? NAVY : "white",
            transform: `scale(${1 + Math.sin(Math.min(done, 1) * Math.PI) * 0.08})`,
          }}
        >
          {done > 0.5 ? "✓ Obuna böldingiz" : "Obuna böling"}
        </div>
      </div>
    </Card>
  );
};

export const Kimyo26: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Video src={F("plate.mp4")} muted />
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0) 50%, rgba(0,0,0,0.38) 100%)" }} />
      {P.map((p, i) => (
        <ProblemCard key={i} n={i + 1} p={p} f={f} />
      ))}
      <EndCard f={f} />
      <Audio src={F("voice.wav")} />
      <Audio
        name="Music: LoVibe (low)"
        src={staticFile("v24/music.wav")}
        volume={(f) => 0.5 * interpolate(f, [0, 15, KIMYO26_DURATION - 40, KIMYO26_DURATION], [0, 1, 1, 0], clamp)}
      />
    </AbsoluteFill>
  );
};
